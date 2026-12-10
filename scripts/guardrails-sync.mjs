#!/usr/bin/env node
// Plans and writes guardrails installs and updates for a checked-out target repository.
// It only reads target files; it never runs the target's build tools or scripts.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const rules = '.github/instructions/org-rules';
const entry = '.github/copilot-instructions.md';
const supremacy = `${rules}/supremacy.instructions.md`;
const lockPath = `${rules}/managed-files.lock.json`;
const skills = {
  'spring-boot': '.github/skills/java-spring-review/SKILL.md',
  react: '.github/skills/react-review/SKILL.md',
};
const stacks = Object.keys(skills);
const shaPattern = /^[a-f0-9]{40}$/;
const exactVersion = /^\d+\.\d+\.\d+$/;
const modulePattern = /^[\w.-]+(?:\/[\w.-]+)*$/;
const applyTo = /^applyTo: "([^"\r\n]+)"$/m;
const maxEvidenceBytes = 32 * 1024 * 1024;

function git(cwd, args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 120_000 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`git ${args[0]} failed: ${result.stderr.trim()}`);
  return result.stdout;
}

export class LocalSource {
  constructor(dir) {
    this.dir = dir;
  }

  resolve(ref) {
    const sha = git(this.dir, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]).trim();
    if (!shaPattern.test(sha)) throw new Error(`Cannot resolve ${ref} in the rules source`);
    return sha;
  }

  isUpgrade(previous, sha) {
    if (!shaPattern.test(previous)) return false;
    return spawnSync('git', ['merge-base', '--is-ancestor', previous, sha], { cwd: this.dir }).status === 0;
  }

  files(sha) {
    const tree = git(this.dir, ['ls-tree', '-rz', sha, '--', entry, rules, ...Object.values(skills)]);
    return new Map(tree.split('\0').filter(Boolean).map(row => {
      const tab = row.indexOf('\t');
      const path = row.slice(tab + 1);
      if (!row.startsWith('100644 blob ') || !/^[\w./-]+$/.test(path) || path.split('/').includes('..')) {
        throw new Error(`Unexpected type or path in source tree: ${path}`);
      }
      return [path, git(this.dir, ['show', `${sha}:${path}`])];
    }));
  }
}

function checkedPath(root, path) {
  let local = root;
  for (const part of path.split('/')) {
    local = join(local, part);
    if (lstatSync(local, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw new Error(`Managed path is a symlink: ${path}`);
    }
  }
  return local;
}

function readLocal(root, path) {
  const local = checkedPath(root, path);
  const stat = lstatSync(local, { throwIfNoEntry: false });
  if (!stat) return undefined;
  if (!stat.isFile()) throw new Error(`Managed path is not a file: ${path}`);
  return readFileSync(local, 'utf8');
}

function localFiles(root, path) {
  const local = checkedPath(root, path);
  const stat = lstatSync(local, { throwIfNoEntry: false });
  if (!stat) return [];
  if (!stat.isDirectory()) return [[path, readLocal(root, path)]];
  return readdirSync(local).flatMap(name => localFiles(root, `${path}/${name}`));
}

function validModule(module) {
  return module === '.' || (modulePattern.test(module) && !module.split('/').some(part => part === '.' || part === '..'));
}

function installation(root, stack) {
  const path = `${rules}/${stack}/installed.json`;
  const text = readLocal(root, path);
  if (text === undefined) {
    if (lstatSync(checkedPath(root, `${rules}/${stack}`), { throwIfNoEntry: false })) {
      throw new Error(`Missing install metadata: ${path}`);
    }
    return undefined;
  }
  const { source, modules, stack: recordedStack } = JSON.parse(text);
  if (recordedStack !== stack || typeof source !== 'string' || !shaPattern.test(source)
      || !modules || typeof modules !== 'object' || Array.isArray(modules)) {
    throw new Error(`Invalid install metadata: ${path}`);
  }
  const entries = Object.entries(modules);
  if (!entries.length || (Object.hasOwn(modules, '.') && entries.length !== 1)) {
    throw new Error(`Invalid module list: ${path}`);
  }
  for (const [module, version] of entries) {
    if (!validModule(module)) throw new Error(`Unsupported module path: ${module}`);
    if (![version?.resolved, version?.folder].every(value => typeof value === 'string' && exactVersion.test(value))) {
      throw new Error(`Invalid framework version or rule folder for ${module} in ${path}`);
    }
  }
  return { path, stack, source, modules };
}

export function folderFor(files, stack, version) {
  const prefix = `${rules}/${stack}/`;
  const folders = [];
  for (const [path, content] of files) {
    if (!path.startsWith(prefix)) continue;
    const [folder, filename, extra] = path.slice(prefix.length).split('/');
    if (!exactVersion.test(folder) || filename !== 'manifest.json' || extra) continue;
    const { line } = JSON.parse(content);
    if (version === line || version.startsWith(`${line}.`)) folders.push(folder);
  }
  return folders.length === 1 ? folders[0] : undefined;
}

function requireFile(files, name) {
  if (!files.has(name)) throw new Error(`Source is missing ${name}`);
  return files.get(name);
}

function pack(files, stack, modules) {
  const groups = new Map([['common', Object.keys(modules)]]);
  for (const [module, { folder }] of Object.entries(modules)) {
    if (!groups.has(folder)) groups.set(folder, []);
    groups.get(folder).push(module);
  }
  const result = new Map([[supremacy, requireFile(files, supremacy)], [skills[stack], requireFile(files, skills[stack])]]);
  for (const [folder, paths] of groups) {
    const prefix = `${rules}/${stack}/${folder}/`;
    const selected = [...files].filter(([name]) => name.startsWith(prefix));
    if (!selected.length) throw new Error(`Source is missing ${prefix}`);
    for (const [name, content] of selected) {
      if (paths.includes('.') || !name.endsWith('.instructions.md') || name.endsWith('-discovery.instructions.md')) {
        result.set(name, content);
        continue;
      }
      if (!applyTo.test(content)) throw new Error(`Cannot scope applyTo in ${name}`);
      result.set(name, content.replace(applyTo, (_, value) => {
        const globs = paths.flatMap(module => value.split(',').map(glob => `${module}/${glob.trim()}`));
        return `applyTo: "${globs.sort().join(',')}"`;
      }));
    }
  }
  return result;
}

function equivalent(path, a, b) {
  if (a === b) return true;
  if (a === undefined || b === undefined) return false;
  if (path.endsWith('/installed.json')) {
    const { source: _a, ...left } = JSON.parse(a);
    const { source: _b, ...right } = JSON.parse(b);
    return JSON.stringify(left) === JSON.stringify(right);
  }
  if (!path.endsWith('.instructions.md')) return false;
  const normalize = value => value.replace(applyTo, (_, globs) =>
    `applyTo: "${globs.split(',').map(glob => glob.trim()).sort().join(',')}"`);
  return normalize(a) === normalize(b);
}

function installed(root) {
  return stacks.map(stack => installation(root, stack)).filter(Boolean);
}

function snapshot(root, installs) {
  const files = new Map(installs.flatMap(({ stack }) => localFiles(root, `${rules}/${stack}`)));
  for (const path of [supremacy, ...installs.map(({ stack }) => skills[stack])]) {
    const content = readLocal(root, path);
    if (content !== undefined) files.set(path, content);
  }
  return files;
}

function fingerprint(content) {
  return createHash('sha256').update(content).digest('hex');
}

function hashes(files) {
  return Object.fromEntries([...files.keys()].sort().map(path => [path, fingerprint(files.get(path))]));
}

function lock(entryLine, files) {
  return `${JSON.stringify({ version: 1, entryLine, files: hashes(files) }, null, 2)}\n`;
}

function hasEntry(root, line) {
  return readLocal(root, entry)?.split(/\r?\n/).includes(line);
}

export function record(root, entryLine) {
  const installs = installed(root);
  if (!installs.length || !entryLine || entryLine.includes('\n') || !hasEntry(root, entryLine)) {
    throw new Error('Cannot record guardrails: install metadata or the shared entry point is missing');
  }
  const files = snapshot(root, installs);
  for (const path of [supremacy, ...installs.map(({ stack }) => skills[stack])]) {
    if (!files.has(path)) throw new Error(`Cannot record guardrails: missing ${path}`);
  }
  writeFileSync(checkedPath(root, lockPath), lock(entryLine, files));
}

// ---------------------------------------------------------------------------
// Static version detection. Each stack returns resolved candidates plus the
// modules whose version is uncovered or could not be resolved from files.

class Evidence {
  constructor(root) {
    this.root = root;
    this.paths = git(root, ['ls-files', '-z']).split('\0').filter(path =>
      path && !path.split('/').includes('node_modules'));
    this.tracked = new Set(this.paths);
    this.cache = new Map();
  }

  read(path) {
    if (!this.tracked.has(path)) return undefined;
    if (!this.cache.has(path)) {
      let content;
      try {
        const local = checkedPath(this.root, path);
        const stat = lstatSync(local);
        if (stat.isFile() && stat.size <= maxEvidenceBytes) content = readFileSync(local, 'utf8');
      } catch {
        content = undefined;
      }
      this.cache.set(path, content);
    }
    return this.cache.get(path);
  }

  named(...names) {
    return this.paths.filter(path => names.includes(posix.basename(path)));
  }

  exists(module) {
    return module === '.' || this.paths.some(path => path.startsWith(`${module}/`));
  }
}

function moduleOf(path) {
  const dir = posix.dirname(path);
  return dir === '' ? '.' : dir;
}

function within(parent, child) {
  return parent === '.' || child === parent || child.startsWith(`${parent}/`);
}

function ancestors(module) {
  const dirs = [];
  for (let dir = module; ; dir = moduleOf(dir)) {
    dirs.push(dir);
    if (dir === '.') return dirs;
  }
}

function inDir(dir, name) {
  return dir === '.' ? name : `${dir}/${name}`;
}

function stripXmlComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, '');
}

function xmlValue(block, tag) {
  return block.match(new RegExp(`<${tag}>\\s*([^<]*?)\\s*</${tag}>`))?.[1];
}

function pomInfo(text) {
  const xml = stripXmlComments(text);
  const parentBlock = xml.match(/<parent>([\s\S]*?)<\/parent>/)?.[1];
  const properties = {};
  const propertyBlock = xml.match(/<properties>([\s\S]*?)<\/properties>/)?.[1] ?? '';
  for (const [, name, value] of propertyBlock.matchAll(/<([\w.-]+)>\s*([^<]*?)\s*<\/\1>/g)) properties[name] = value;
  let declared;
  if (parentBlock && xmlValue(parentBlock, 'groupId') === 'org.springframework.boot'
      && xmlValue(parentBlock, 'artifactId') === 'spring-boot-starter-parent') {
    declared = xmlValue(parentBlock, 'version');
  }
  for (const [, dependency] of xml.matchAll(/<dependency>([\s\S]*?)<\/dependency>/g)) {
    if (declared) break;
    if (xmlValue(dependency, 'groupId') === 'org.springframework.boot'
        && xmlValue(dependency, 'artifactId') === 'spring-boot-dependencies'
        && xmlValue(dependency, 'scope') === 'import') {
      declared = xmlValue(dependency, 'version');
    }
  }
  const relativePath = /<relativePath\s*\/>/.test(parentBlock ?? '') ? '' : xmlValue(parentBlock ?? '', 'relativePath');
  return {
    parent: parentBlock && { relativePath },
    properties,
    declared,
    mentionsBoot: xml.includes('org.springframework.boot'),
  };
}

function mavenCandidates(evidence) {
  const parsed = new Map();
  const info = path => {
    if (!parsed.has(path)) {
      const text = evidence.read(path);
      parsed.set(path, text === undefined ? undefined : pomInfo(text));
    }
    return parsed.get(path);
  };
  const parentPath = (path, pom) => {
    if (!pom.parent || pom.parent.relativePath === '') return undefined;
    let relative = pom.parent.relativePath ?? '../pom.xml';
    if (!relative.endsWith('.xml')) relative = posix.join(relative, 'pom.xml');
    const target = posix.normalize(posix.join(posix.dirname(path), relative));
    return target.startsWith('..') ? undefined : target;
  };
  const chain = path => {
    const result = [];
    for (let current = path; current && result.length < 10 && info(current); current = parentPath(current, info(current))) {
      if (result.includes(current)) break;
      result.push(current);
    }
    return result;
  };
  const property = (poms, name) => {
    for (const pom of poms) {
      const value = info(pom).properties[name];
      if (value !== undefined) return value;
    }
    return undefined;
  };
  const resolveValue = (poms, value) => {
    let current = value;
    for (let depth = 0; depth < 5 && current?.includes('${'); depth++) {
      current = current.replace(/\$\{([\w.-]+)\}/g, (_, name) => property(poms, name) ?? `\${${name}}`);
    }
    return current;
  };
  const candidates = [];
  const unresolved = [];
  for (const path of evidence.named('pom.xml')) {
    const poms = chain(path);
    if (!poms.length) continue;
    const declaring = poms.find(pom => info(pom).declared);
    if (declaring) {
      const value = resolveValue(poms.slice(poms.indexOf(declaring)), info(declaring).declared);
      candidates.push({ module: moduleOf(path), value, file: path });
    } else if (info(path).mentionsBoot) {
      unresolved.push({ module: moduleOf(path), file: path, why: 'the Boot version is managed outside the repository' });
    }
  }
  return { candidates, unresolved };
}

const bootPlugin = /\bid\s*\(?\s*["']org\.springframework\.boot["'](?:\s*\))?(?:\s+version\s*\(?\s*("[^"]*"|'[^']*'|[\w.]+)(?:\s*\))?)?(\s+apply\s*\(?\s*false)?/g;
const bootGradlePlugin = /org\.springframework\.boot:spring-boot-gradle-plugin:([^"'\s)]+)/;
const bootBom = /org\.springframework\.boot:spring-boot-dependencies:([^"'\s)]+)/;
const legacyApply = /apply\s*\(?\s*plugin\s*[:=]\s*["']org\.springframework\.boot["']/;

function catalogBootPlugins(evidence) {
  const aliases = new Map();
  for (const path of evidence.paths.filter(path => path.endsWith('.versions.toml'))) {
    const text = evidence.read(path) ?? '';
    const versions = {};
    const section = name => text.match(new RegExp(`^\\[${name}\\]\\s*$([\\s\\S]*?)(?=^\\[|(?![\\s\\S]))`, 'm'))?.[1] ?? '';
    for (const [, key, value] of section('versions').matchAll(/^\s*([\w.-]+)\s*=\s*"([^"]+)"/gm)) versions[key] = value;
    for (const [, key, body] of section('plugins').matchAll(/^\s*([\w.-]+)\s*=\s*(.+)$/gm)) {
      let version;
      if (body.includes('"org.springframework.boot:')) version = body.match(/"org\.springframework\.boot:([^"]+)"/)[1];
      else if (body.includes('"org.springframework.boot"')) {
        version = body.match(/version\s*=\s*"([^"]+)"/)?.[1] ?? versions[body.match(/version\.ref\s*=\s*"([^"]+)"/)?.[1]];
      } else continue;
      aliases.set(key.replace(/[-_]/g, '.'), version);
    }
  }
  return aliases;
}

function gradleCandidates(evidence) {
  const aliases = catalogBootPlugins(evidence);
  const property = (dir, name) => {
    const text = evidence.read(inDir(dir, 'gradle.properties')) ?? '';
    return text.match(new RegExp(`^\\s*${name.replace(/\./g, '\\.')}\\s*[=:]\\s*(\\S+)\\s*$`, 'm'))?.[1];
  };
  const scripts = dir => ['build.gradle', 'build.gradle.kts', 'settings.gradle', 'settings.gradle.kts']
    .map(name => evidence.read(inDir(dir, name)) ?? '').join('\n');
  const lookup = (module, name) => {
    for (const dir of ancestors(module)) {
      const value = property(dir, name);
      if (value !== undefined) return value;
    }
    for (const dir of ancestors(module)) {
      const match = scripts(dir).match(new RegExp(`(?:\\b${name}\\s*=|extra\\[\\s*"${name}"\\s*\\]\\s*=|set\\(\\s*"${name}"\\s*,)\\s*["']([^"']+)["']`));
      if (match) return match[1];
    }
    return undefined;
  };
  const value = (module, raw) => {
    if (raw === undefined) return undefined;
    if (/^["']/.test(raw)) {
      return raw.slice(1, -1).replace(/\$\{?([\w.]+)\}?/g, (_, name) => lookup(module, name) ?? `\${${name}}`);
    }
    return lookup(module, raw);
  };
  const declarations = dir => {
    const found = [];
    for (const name of ['settings.gradle', 'settings.gradle.kts', 'build.gradle', 'build.gradle.kts']) {
      const text = evidence.read(inDir(dir, name));
      if (!text) continue;
      for (const match of text.matchAll(bootPlugin)) if (match[1]) found.push(value(dir, match[1]));
      const classpath = text.match(bootGradlePlugin)?.[1];
      if (classpath) found.push(value(dir, `"${classpath}"`));
      for (const [, alias] of text.matchAll(/alias\s*\(\s*libs\.plugins\.([\w.]+)\s*\)/g)) {
        if (aliases.has(alias)) found.push(aliases.get(alias));
      }
    }
    return found;
  };
  const candidates = [];
  const unresolved = [];
  for (const path of evidence.named('build.gradle', 'build.gradle.kts')) {
    const module = moduleOf(path);
    if (['buildSrc', 'build-logic'].some(dir => within(dir, module))) continue;
    const text = evidence.read(path) ?? '';
    const plugins = [...text.matchAll(bootPlugin)];
    const applied = plugins.filter(match => !match[2]);
    const aliasApplied = [...text.matchAll(/alias\s*\(\s*libs\.plugins\.([\w.]+)\s*\)(\s+apply\s*\(?\s*false)?/g)]
      .filter(([, alias, off]) => aliases.has(alias) && !off);
    const bom = text.match(bootBom)?.[1];
    let raw;
    if (applied.some(match => match[1])) raw = value(module, applied.find(match => match[1])[1]);
    else if (aliasApplied.length) raw = aliases.get(aliasApplied[0][1]);
    else if (bom) raw = value(module, `"${bom}"`);
    else if (applied.length || legacyApply.test(text)) {
      raw = ancestors(module).map(dir => declarations(dir).find(Boolean)).find(Boolean);
    } else {
      if (/org\.springframework\.boot:spring-boot-starter/.test(text)) {
        unresolved.push({ module, file: path, why: 'Boot starters are used without a resolvable Boot plugin or BOM' });
      }
      continue;
    }
    if (raw === undefined) unresolved.push({ module, file: path, why: 'the Boot plugin version is not declared in a readable file' });
    else candidates.push({ module, value: raw, file: path });
  }
  return { candidates, unresolved };
}

function detectSpringBoot(evidence) {
  const maven = mavenCandidates(evidence);
  const gradle = gradleCandidates(evidence);
  return { candidates: [...maven.candidates, ...gradle.candidates], unresolved: [...maven.unresolved, ...gradle.unresolved] };
}

function reactRange(manifest) {
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
    const range = manifest?.[field]?.react;
    if (typeof range === 'string') return range;
  }
  return undefined;
}

function leadingVersion(value) {
  return value?.match(/^(\d+\.\d+\.\d+(?:-[\w.-]+)?)(?:$|[(_])/)?.[1];
}

function npmVersion(lock, relative) {
  const data = JSON.parse(lock);
  const packages = data.packages ?? {};
  return packages[`${relative ? `${relative}/` : ''}node_modules/react`]?.version
    ?? packages['node_modules/react']?.version
    ?? data.dependencies?.react?.version;
}

function yarnVersion(lock, range) {
  const versions = new Set();
  let matched;
  for (const block of lock.split(/\r?\n\s*\r?\n/)) {
    const header = block.split(/\r?\n/).find(line => line && !line.startsWith('#') && !/^\s/.test(line));
    if (!header) continue;
    const specs = header.replace(/:$/, '').split(',').map(spec => spec.trim().replace(/^"|"$/g, ''));
    const reactSpecs = specs.filter(spec => spec.startsWith('react@'));
    if (!reactSpecs.length) continue;
    const version = block.match(/^\s+version:?\s+"?([^"\s]+)"?\s*$/m)?.[1];
    if (!version) continue;
    versions.add(version);
    if (reactSpecs.some(spec => spec === `react@${range}` || spec === `react@npm:${range}`)) matched = version;
  }
  return matched ?? (versions.size === 1 ? [...versions][0] : undefined);
}

function pnpmVersion(lock, relative) {
  const lines = lock.split(/\r?\n/);
  const indent = line => line.match(/^ */)[0].length;
  let scope = lines;
  const importers = lines.findIndex(line => line === 'importers:');
  if (importers >= 0) {
    const key = relative || '.';
    let start = -1;
    for (let index = importers + 1; index < lines.length; index++) {
      if (lines[index] && indent(lines[index]) === 0) break;
      if (indent(lines[index]) === 2 && lines[index].trim().replace(/:$/, '').replace(/^['"]|['"]$/g, '') === key) {
        start = index;
        break;
      }
    }
    if (start < 0) return undefined;
    let end = start + 1;
    while (end < lines.length && (lines[end] === '' || indent(lines[end]) > 2)) end++;
    scope = lines.slice(start + 1, end);
  } else {
    const end = lines.findIndex(line => line === 'packages:' || line === 'snapshots:');
    if (end >= 0) scope = lines.slice(0, end);
  }
  for (let index = 0; index < scope.length; index++) {
    const match = scope[index].match(/^(\s+)react:\s*(.*)$/);
    if (!match) continue;
    if (match[2]) return leadingVersion(match[2].replace(/^['"]|['"]$/g, ''));
    for (let next = index + 1; next < scope.length && indent(scope[next]) > match[1].length; next++) {
      const version = scope[next].match(/^\s+version:\s*['"]?([^'"\s]+)/)?.[1];
      if (version) return leadingVersion(version);
    }
  }
  const versions = new Set([...lock.matchAll(/^\s+['"]?\/?react[@/](\d+\.\d+\.\d+[^'":(\s_]*)/gm)].map(([, version]) => version));
  return versions.size === 1 ? [...versions][0] : undefined;
}

function bunVersion(lock) {
  const versions = new Set([...lock.matchAll(/"react":\s*\[\s*"react@([^"]+)"/g)].map(([, version]) => version));
  return versions.size === 1 ? [...versions][0] : undefined;
}

const lockfiles = [
  ['package-lock.json', (text, relative) => npmVersion(text, relative)],
  ['npm-shrinkwrap.json', (text, relative) => npmVersion(text, relative)],
  ['pnpm-lock.yaml', (text, relative) => pnpmVersion(text, relative)],
  ['yarn.lock', (text, _relative, range) => yarnVersion(text, range)],
  ['bun.lock', text => bunVersion(text)],
];

function detectReact(evidence) {
  const candidates = [];
  const unresolved = [];
  for (const path of evidence.named('package.json')) {
    let manifest;
    try {
      manifest = JSON.parse(evidence.read(path) ?? 'null');
    } catch {
      continue;
    }
    const range = reactRange(manifest);
    if (range === undefined) continue;
    const module = moduleOf(path);
    let result;
    for (const dir of ancestors(module)) {
      const found = lockfiles.find(([name]) => evidence.tracked.has(inDir(dir, name)));
      if (found) {
        const [name, parse] = found;
        const relative = module === dir ? '' : dir === '.' ? module : module.slice(dir.length + 1);
        try {
          result = { value: parse(evidence.read(inDir(dir, name)) ?? '', relative, range), file: inDir(dir, name) };
        } catch {
          result = { file: inDir(dir, name) };
        }
        break;
      }
      if (evidence.tracked.has(inDir(dir, 'bun.lockb'))) {
        result = { file: inDir(dir, 'bun.lockb'), why: 'bun.lockb is binary; commit a text bun.lock or add a versions override' };
        break;
      }
    }
    if (!result) unresolved.push({ module, file: path, why: `no committed lockfile resolves the range ${range}` });
    else if (!result.value) unresolved.push({ module, file: result.file, why: result.why ?? 'react is not resolved in the lockfile' });
    else candidates.push({ module, value: result.value, file: result.file });
  }
  return { candidates, unresolved };
}

const detectors = { 'spring-boot': detectSpringBoot, react: detectReact };

function arrange(stack, wanted) {
  const kept = [];
  const reasons = [];
  const sorted = [...wanted].sort((a, b) => (a.module === '.' ? -1 : b.module === '.' ? 1
    : a.module.split('/').length - b.module.split('/').length || a.module.localeCompare(b.module)));
  for (const item of sorted) {
    const outer = kept.find(other => within(other.module, item.module));
    if (!outer) kept.push(item);
    else if (outer.folder !== item.folder) {
      reasons.push(`${stack}: \`${outer.module}\` uses rules ${outer.folder} but \`${item.module}\` inside it needs ${item.folder}; add a versions override`);
    }
  }
  return { kept, reasons };
}

export function detect(root, sourceFiles, { overrides = {}, recorded = {} } = {}) {
  const evidence = new Evidence(root);
  const result = {};
  for (const stack of stacks) {
    const notes = [];
    const reasons = [];
    let wanted = [];
    const override = overrides?.[stack];
    if (override) {
      for (const [module, resolved] of Object.entries(override)) {
        const folder = exactVersion.test(resolved) && validModule(module) ? folderFor(sourceFiles, stack, resolved) : undefined;
        if (folder) wanted.push({ module, resolved, folder, origin: 'override' });
        else reasons.push(`${stack}: the override \`${module}\` = ${resolved} has no matching rule folder`);
      }
    } else {
      const { candidates, unresolved } = detectors[stack](evidence);
      const uncovered = new Set();
      for (const { module, value, file } of candidates) {
        const folder = exactVersion.test(value ?? '') ? folderFor(sourceFiles, stack, value) : undefined;
        if (folder) wanted.push({ module, resolved: value, folder, origin: 'detected' });
        else {
          uncovered.add(module);
          notes.push(`${stack} \`${module}\`: ${value ?? 'an unreadable version'} from \`${file}\` is a pre-release or has no curated rules folder; Copilot falls back to official documentation there`);
        }
      }
      for (const { module, file, why } of unresolved) {
        if (!wanted.some(item => item.module === module)) notes.push(`${stack} \`${module}\` (\`${file}\`): ${why}`);
      }
      const detected = [...wanted];
      for (const [module, version] of Object.entries(recorded[stack] ?? {})) {
        const overlaps = other => within(module, other) || within(other, module);
        if ([...uncovered].some(overlaps) || detected.some(item => overlaps(item.module))) continue;
        if (!evidence.exists(module)) {
          notes.push(`${stack} \`${module}\`: the module no longer exists; removed its rules`);
          continue;
        }
        const folder = folderFor(sourceFiles, stack, version.resolved);
        if (folder) {
          wanted.push({ module, resolved: version.resolved, folder, origin: 'recorded' });
          notes.push(`${stack} \`${module}\`: kept the recorded ${version.resolved} because the build files did not resolve a version`);
        } else reasons.push(`${stack} \`${module}\`: no rule folder for the recorded ${version.resolved}`);
      }
    }
    const { kept, reasons: conflicts } = arrange(stack, wanted);
    result[stack] = { modules: kept, notes, reasons: [...reasons, ...conflicts] };
  }
  return result;
}

// ---------------------------------------------------------------------------
// Planning and writing.

function readLock(root) {
  const text = readLocal(root, lockPath);
  if (!text) return undefined;
  const pinned = JSON.parse(text);
  if (pinned.version !== 1 || typeof pinned.entryLine !== 'string' || !pinned.entryLine
      || pinned.entryLine.includes('\n') || !pinned.files || Array.isArray(pinned.files)
      || typeof pinned.files !== 'object'
      || !Object.values(pinned.files).every(value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value))) {
    throw new Error(`Invalid checksum lock: ${lockPath}`);
  }
  return { text, pinned };
}

export function sync(root, source, { ref, overrides } = {}) {
  const sha = source.resolve(ref);
  const sourceFiles = source.files(sha);
  const entryLine = requireFile(sourceFiles, entry).trim();
  const installs = installed(root);
  const report = {
    release: ref,
    source: sha,
    installed: Object.fromEntries(installs.map(({ stack, source: commit }) => [stack, commit])),
    modules: {},
    notes: [],
  };
  const blocked = reasons => ({ ...report, status: 'blocked', reasons });

  let before = new Map();
  let previousLock;
  if (installs.length) {
    const current = readLock(root);
    if (!current) return blocked(['The checksum lock is missing; record one for the installed files (see "Older installs" in the README) and merge it.']);
    previousLock = current.text;
    before = snapshot(root, installs);
    const actual = hashes(before);
    const drift = [...new Set([...Object.keys(current.pinned.files), ...Object.keys(actual)])]
      .filter(path => current.pinned.files[path] !== actual[path]);
    if (!hasEntry(root, current.pinned.entryLine)) drift.push(entry);
    if (drift.length) return { ...blocked(['Managed files changed locally; a maintainer must reconcile them.']), local_drift: drift.sort() };
    const rollbacks = installs.filter(({ source: previous }) => previous !== sha && !source.isUpgrade(previous, sha))
      .map(({ stack, source: previous }) => `${stack}: ${ref} does not descend from the installed source ${previous}`);
    if (rollbacks.length) return blocked(rollbacks);
    if (current.pinned.entryLine !== entryLine) {
      return blocked([`${entry}: the shared entry line changed in ${ref}; update it manually`]);
    }
  }

  const recorded = Object.fromEntries(installs.map(({ stack, modules }) => [stack, modules]));
  const detected = detect(root, sourceFiles, { overrides: overrides ?? {}, recorded });
  const reasons = [];
  const managed = new Map();
  for (const stack of stacks) {
    const { modules, notes, reasons: stackReasons } = detected[stack];
    report.notes.push(...notes);
    reasons.push(...stackReasons);
    if (!modules.length) {
      if (recorded[stack] && !stackReasons.length) {
        reasons.push(`${stack}: no covered version remains; review the installed rules manually`);
      }
      continue;
    }
    modules.sort((a, b) => a.module.localeCompare(b.module));
    report.modules[stack] = Object.fromEntries(modules.map(({ module, resolved, folder, origin }) =>
      [module, { folder, resolved, origin }]));
    const recordedModules = Object.fromEntries(modules.map(({ module, resolved, folder }) => [module, { folder, resolved }]));
    for (const [file, content] of pack(sourceFiles, stack, recordedModules)) managed.set(file, content);
    managed.set(`${rules}/${stack}/installed.json`,
      `${JSON.stringify({ stack, source: sha, modules: recordedModules }, null, 2)}\n`);
  }
  if (reasons.length) return blocked(reasons);
  if (!managed.size) return { ...report, status: 'not-applicable' };

  const conflicts = [];
  for (const [file, content] of managed) {
    if (before.has(file)) continue;
    const existing = readLocal(root, file);
    if (existing !== undefined && existing !== content) conflicts.push(file);
  }
  if (conflicts.length) {
    return { ...blocked(['Unmanaged files already exist at managed paths; a maintainer must reconcile them.']), local_drift: conflicts.sort() };
  }

  const changed = [...new Set([...before.keys(), ...managed.keys()])]
    .filter(path => !equivalent(path, before.get(path), managed.get(path))).sort();
  const writes = new Map();
  const entryText = readLocal(root, entry);
  if (!hasEntry(root, entryLine)) {
    writes.set(entry, `${entryLine}\n${entryText === undefined ? '' : `\n${entryText}`}`);
    changed.unshift(entry);
  }
  if (!changed.length) return { ...report, status: 'current' };

  for (const [file, content] of managed) {
    const kept = equivalent(file, before.get(file), content) && !file.endsWith('/installed.json') ? before.get(file) : content;
    managed.set(file, kept);
    if (before.get(file) !== kept) writes.set(file, kept);
  }
  const nextLock = lock(entryLine, managed);
  if (nextLock !== previousLock) writes.set(lockPath, nextLock);
  const deletes = [...before.keys()].filter(path => !managed.has(path)).sort();
  const plan = fingerprint(JSON.stringify([...writes].sort(([a], [b]) => a.localeCompare(b)).concat([deletes])));
  return {
    ...report,
    status: installs.length ? 'update' : 'install',
    plan,
    changed_files: changed,
    writes,
    deletes,
  };
}

export function apply(root, { writes, deletes }) {
  for (const path of deletes) rmSync(checkedPath(root, path), { force: true });
  for (const [path, content] of writes) {
    const local = checkedPath(root, path);
    mkdirSync(dirname(local), { recursive: true });
    writeFileSync(local, content);
  }
}

export function markdown(report) {
  const lines = [];
  const title = {
    install: `Install the org guardrails from ${report.release}`,
    update: `Update the org guardrails to ${report.release}`,
  }[report.status];
  if (title) {
    lines.push(`${title} (\`${report.source}\`). Generated by the guardrails sync workflow; review it like any other change.`, '');
  } else {
    lines.push(`Guardrails sync status: **${report.status}** against ${report.release} (\`${report.source}\`).`, '');
  }
  const rows = Object.entries(report.modules).flatMap(([stack, modules]) =>
    Object.entries(modules).map(([module, { resolved, folder, origin }]) =>
      `| ${stack} | \`${module}\` | ${resolved} | ${folder} | ${origin} |`));
  if (rows.length) {
    lines.push('| Stack | Module | Version | Rules folder | Source of version |', '|---|---|---|---|---|', ...rows, '');
  }
  if (report.changed_files?.length) {
    lines.push('<details><summary>Changed files</summary>', '', ...report.changed_files.map(file => `- \`${file}\``), '', '</details>', '');
  }
  for (const [heading, items] of [['Blocked', report.reasons], ['Locally changed files', report.local_drift], ['Notes', report.notes]]) {
    if (items?.length) lines.push(`**${heading}**`, '', ...items.map(item => `- ${item}`), '');
  }
  if (title) {
    lines.push('A version marked `recorded` came from the previous install because the sync could not resolve it from the build files. Add a `versions` override in the rules repository when a module needs a different version.', '');
    lines.push(`<!-- guardrails-plan: ${report.plan} -->`);
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

async function main() {
  const { values } = parseArgs({ options: {
    repo: { type: 'string', default: process.cwd() },
    record: { type: 'boolean' },
    entry: { type: 'string' },
    target: { type: 'string' },
    source: { type: 'string' },
    ref: { type: 'string' },
    versions: { type: 'string' },
    write: { type: 'boolean' },
    report: { type: 'string' },
    body: { type: 'string' },
  } });
  if (values.record) {
    if (!values.entry) throw new Error('Recording requires --entry SOURCE_FILE');
    record(resolve(values.repo), readFileSync(values.entry, 'utf8').trim());
    return;
  }
  if (!values.target || !values.source || !values.ref) {
    throw new Error('Syncing requires --target DIR --source DIR --ref TAG');
  }
  const overrides = values.versions ? JSON.parse(values.versions) : undefined;
  if (overrides !== undefined && overrides !== null && (typeof overrides !== 'object' || Array.isArray(overrides))) {
    throw new Error('--versions must be a JSON object');
  }
  const target = resolve(values.target);
  const result = sync(target, new LocalSource(resolve(values.source)), { ref: values.ref, overrides: overrides ?? undefined });
  const { writes, deletes, ...report } = result;
  if (values.write && writes) apply(target, result);
  if (values.report) writeFileSync(values.report, `${JSON.stringify(report, null, 2)}\n`);
  if (values.body) writeFileSync(values.body, markdown(report));
  console.log(JSON.stringify(report, null, 2));
}

if (process.argv[1] && lstatSync(process.argv[1], { throwIfNoEntry: false })
    && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch(error => {
    console.error(`guardrails sync failed: ${error.message}`);
    process.exitCode = 1;
  });
}
