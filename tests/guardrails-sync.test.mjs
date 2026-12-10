import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { LocalSource, apply, detect, markdown, record, sync } from '../scripts/guardrails-sync.mjs';

const rules = '.github/instructions/org-rules';
const entry = '.github/copilot-instructions.md';
const lockPath = `${rules}/managed-files.lock.json`;
const entryLine = 'Follow the org rules.';

function git(cwd, ...args) {
  return execFileSync('git', ['-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args],
    { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function write(root, files) {
  for (const [path, content] of Object.entries(files)) {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
}

function repo(t, files) {
  const root = mkdtempSync(join(tmpdir(), 'guardrails-sync-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'config', 'user.email', 'test@example.com');
  git(root, 'config', 'user.name', 'Test');
  write(root, files);
  commit(root);
  return root;
}

function commit(root, tag) {
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '--allow-empty', '-m', 'change');
  if (tag) git(root, 'tag', tag);
}

const rule = (glob, body) => `---\napplyTo: "${glob}"\n---\n${body}\n`;

function sourceRepo(t) {
  const root = repo(t, {
    [entry]: `${entryLine}\n`,
    [`${rules}/supremacy.instructions.md`]: rule('**', 'Org rules win.'),
    [`${rules}/react/common/react-discovery.instructions.md`]: rule('**/package.json', 'Find React.'),
    [`${rules}/react/common/react-standards.instructions.md`]: rule('**/*.tsx', 'React standards.'),
    [`${rules}/react/18.3.1/manifest.json`]: '{"line":"18"}\n',
    [`${rules}/react/18.3.1/react-18.instructions.md`]: rule('**/*.tsx', 'React 18.'),
    [`${rules}/react/19.1.10/manifest.json`]: '{"line":"19.1"}\n',
    [`${rules}/react/19.1.10/react-19.instructions.md`]: rule('**/*.tsx', 'React 19.1.'),
    [`${rules}/spring-boot/common/spring-boot-discovery.instructions.md`]: rule('**/pom.xml', 'Find Boot.'),
    [`${rules}/spring-boot/3.3.13/manifest.json`]: '{"line":"3.3"}\n',
    [`${rules}/spring-boot/3.3.13/boot.instructions.md`]: rule('**/*.java', 'Boot 3.3.'),
    [`${rules}/spring-boot/3.5.16/manifest.json`]: '{"line":"3.5"}\n',
    [`${rules}/spring-boot/3.5.16/boot.instructions.md`]: rule('**/*.java', 'Boot 3.5.'),
    '.github/skills/react-review/SKILL.md': 'React review.\n',
    '.github/skills/java-spring-review/SKILL.md': 'Spring review.\n',
    'README.md': 'Not shipped.\n',
  });
  git(root, 'tag', 'v1');
  return { root, source: new LocalSource(root) };
}

const pom = (parent, extra = '') => `<project>
  ${parent}
  <properties><boot.version>3.3.5</boot.version></properties>
  ${extra}
</project>\n`;
const bootParent = '<parent><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-parent</artifactId><version>${boot.version}</version><relativePath/></parent>';
const reactPackage = range => JSON.stringify({ dependencies: { react: range } });

function detected(result) {
  return Object.fromEntries(Object.entries(result).map(([stack, { modules }]) =>
    [stack, Object.fromEntries(modules.map(({ module, resolved, folder }) => [module, `${resolved}@${folder}`]))]));
}

test('detects Maven, Gradle and React versions from committed build files only', t => {
  const { source } = sourceRepo(t);
  const files = source.files(source.resolve('v1'));
  const target = repo(t, {
    'services/orders/pom.xml': pom(bootParent),
    'services/orders/child/pom.xml': '<project><parent><groupId>com.example</groupId><artifactId>orders</artifactId></parent></project>\n',
    'services/billing/build.gradle.kts': 'plugins { alias(libs.plugins.spring.boot) }\n',
    'gradle/libs.versions.toml': '[versions]\nspring-boot = "3.5.3"\n\n[plugins]\nspring-boot = { id = "org.springframework.boot", version.ref = "spring-boot" }\n',
    'services/ledger/build.gradle': "plugins { id 'org.springframework.boot' version \"${bootVersion}\" }\n",
    'services/ledger/gradle.properties': 'bootVersion=3.3.1\n',
    'services/legacy/pom.xml': '<project><parent><groupId>com.example</groupId><artifactId>corp-parent</artifactId><version>1</version></parent><dependencies><dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-web</artifactId></dependency></dependencies></project>\n',
    'apps/web/package.json': reactPackage('^18.2.0'),
    'apps/admin/package.json': reactPackage('~19.1.0'),
    'package-lock.json': JSON.stringify({ lockfileVersion: 3, packages: {
      'node_modules/react': { version: '18.3.1' },
      'apps/admin/node_modules/react': { version: '19.1.2' },
    } }),
    'apps/yarn/package.json': reactPackage('^18.2.0'),
    'apps/yarn/yarn.lock': '"react@npm:^18.2.0":\n  version: 18.2.0\n',
    'apps/pnpm/package.json': reactPackage('^19.1.0'),
    'apps/pnpm/pnpm-lock.yaml': "lockfileVersion: '9.0'\n\nimporters:\n\n  .:\n    dependencies:\n      react:\n        specifier: ^19.1.0\n        version: 19.1.1\n\npackages:\n\n  react@19.1.1:\n    resolution: {}\n",
    'apps/canary/package.json': reactPackage('19.2.0-canary-1'),
    'apps/canary/package-lock.json': JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/react': { version: '19.2.0-canary-1' } } }),
    'apps/bun/package.json': reactPackage('^18.0.0'),
    'apps/bun/bun.lockb': 'binary',
  });
  write(target, { 'apps/untracked/package.json': reactPackage('^18.0.0') });

  const result = detect(target, files);
  assert.deepEqual(detected(result), {
    'spring-boot': {
      'services/billing': '3.5.3@3.5.16',
      'services/ledger': '3.3.1@3.3.13',
      'services/orders': '3.3.5@3.3.13',
    },
    react: {
      'apps/admin': '19.1.2@19.1.10',
      'apps/pnpm': '19.1.1@19.1.10',
      'apps/web': '18.3.1@18.3.1',
      'apps/yarn': '18.2.0@18.3.1',
    },
  });
  const notes = [...result['spring-boot'].notes, ...result.react.notes].join('\n');
  assert.match(notes, /services\/legacy.*managed outside the repository/);
  assert.match(notes, /apps\/canary.*19\.2\.0-canary-1.*pre-release/);
  assert.match(notes, /apps\/bun.*bun\.lockb/);
  assert.doesNotMatch(notes, /untracked/);
});

test('installs, records checksums, reports current, then updates to a newer release', t => {
  const { root: sourceRoot, source } = sourceRepo(t);
  const target = repo(t, {
    [entry]: 'Team guidance.\n',
    'pom.xml': pom(bootParent),
    '.github/instructions/team-rules/team.instructions.md': 'Team rule.\n',
  });

  const install = sync(target, source, { ref: 'v1' });
  assert.equal(install.status, 'install');
  assert.deepEqual(install.modules, { 'spring-boot': { '.': { folder: '3.3.13', resolved: '3.3.5', origin: 'detected' } } });
  assert.ok(!install.changed_files.some(path => path.includes('react')));
  apply(target, install);
  assert.equal(readFileSync(join(target, entry), 'utf8'), `${entryLine}\n\nTeam guidance.\n`);
  assert.equal(readFileSync(join(target, `${rules}/spring-boot/3.3.13/boot.instructions.md`), 'utf8'), rule('**/*.java', 'Boot 3.3.'));
  assert.ok(JSON.parse(readFileSync(join(target, lockPath), 'utf8')).files[`${rules}/spring-boot/installed.json`]);
  assert.match(markdown(install), /\| spring-boot \| `\.` \| 3\.3\.5 \| 3\.3\.13 \| detected \|/);
  commit(target);

  assert.equal(sync(target, source, { ref: 'v1' }).status, 'current');
  commit(sourceRoot, 'v1.0.1');
  assert.equal(sync(target, source, { ref: 'v1.0.1' }).status, 'current');

  write(sourceRoot, { [`${rules}/spring-boot/3.3.13/boot.instructions.md`]: rule('**/*.java', 'Boot 3.3, revised.') });
  commit(sourceRoot, 'v2');
  write(target, { 'pom.xml': pom(bootParent.replace('${boot.version}', '3.5.0')) });
  commit(target);
  const update = sync(target, source, { ref: 'v2' });
  assert.equal(update.status, 'update');
  assert.deepEqual(update.deletes, [`${rules}/spring-boot/3.3.13/boot.instructions.md`, `${rules}/spring-boot/3.3.13/manifest.json`]);
  apply(target, update);
  commit(target);
  assert.equal(sync(target, source, { ref: 'v2' }).status, 'current');
  assert.equal(readFileSync(join(target, '.github/instructions/team-rules/team.instructions.md'), 'utf8'), 'Team rule.\n');
});

test('blocks local edits, rollbacks and conflicting nested modules', t => {
  const { root: sourceRoot, source } = sourceRepo(t);
  write(sourceRoot, { 'README.md': 'Second release.\n' });
  commit(sourceRoot, 'v2');
  const target = repo(t, { 'package.json': reactPackage('^18.2.0'), 'package-lock.json': JSON.stringify({ lockfileVersion: 1, dependencies: { react: { version: '18.3.1' } } }) });
  apply(target, sync(target, source, { ref: 'v2' }));
  commit(target);

  const rollback = sync(target, source, { ref: 'v1' });
  assert.equal(rollback.status, 'blocked');
  assert.match(rollback.reasons.join(), /does not descend/);

  const edited = `${rules}/react/18.3.1/react-18.instructions.md`;
  write(target, { [edited]: 'Changed locally.\n' });
  const drift = sync(target, source, { ref: 'v2' });
  assert.equal(drift.status, 'blocked');
  assert.deepEqual(drift.local_drift, [edited]);
  git(target, 'checkout', '--', edited);

  write(target, { 'apps/next/package.json': reactPackage('^19.1.0'), 'apps/next/package-lock.json': JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/react': { version: '19.1.0' } } }) });
  commit(target);
  const nested = sync(target, source, { ref: 'v2' });
  assert.equal(nested.status, 'blocked');
  assert.match(nested.reasons.join(), /apps\/next.*inside it needs 19\.1\.10/);

  const overridden = sync(target, source, { ref: 'v2', overrides: { react: { 'src': '18.3.1', 'apps/next': '19.1.0' } } });
  assert.equal(overridden.status, 'update');
  assert.deepEqual(Object.keys(overridden.modules.react), ['apps/next', 'src']);
  assert.match(overridden.writes.get(`${rules}/react/common/react-standards.instructions.md`), /applyTo: "apps\/next\/\*\*\/\*\.tsx,src\/\*\*\/\*\.tsx"/);
  assert.equal(overridden.writes.get(`${rules}/react/common/react-discovery.instructions.md`), undefined);
});

test('keeps a recorded version when the build files stop resolving it', t => {
  const { source } = sourceRepo(t);
  const target = repo(t, { 'web/package.json': reactPackage('^18.2.0'), 'web/package-lock.json': JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/react': { version: '18.3.1' } } }) });
  apply(target, sync(target, source, { ref: 'v1' }));
  git(target, 'rm', '-q', 'web/package-lock.json');
  commit(target);
  const result = sync(target, source, { ref: 'v1' });
  assert.equal(result.status, 'current');
  assert.match(result.notes.join('\n'), /kept the recorded 18\.3\.1/);
});

test('refuses to overwrite unmanaged files and records installs made by the installer', t => {
  const { source } = sourceRepo(t);
  const target = repo(t, {
    'package.json': reactPackage('^18.2.0'),
    'package-lock.json': JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/react': { version: '18.3.1' } } }),
    '.github/skills/react-review/SKILL.md': 'Team-owned skill.\n',
  });
  const conflict = sync(target, source, { ref: 'v1' });
  assert.equal(conflict.status, 'blocked');
  assert.deepEqual(conflict.local_drift, ['.github/skills/react-review/SKILL.md']);

  rmSync(join(target, '.github/skills/react-review/SKILL.md'));
  const install = sync(target, source, { ref: 'v1' });
  install.writes.delete(lockPath);
  apply(target, install);
  assert.equal(sync(target, source, { ref: 'v1' }).status, 'blocked');
  record(target, entryLine);
  assert.equal(sync(target, source, { ref: 'v1' }).status, 'current');
});
