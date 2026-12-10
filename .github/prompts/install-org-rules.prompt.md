---
description: Install the matching Spring Boot and React org rules in this repository and open one pull request
---
# Install the org rules in this repository

This is a reusable code sample. Before using it, replace `YOUR-ORG/YOUR-RULES-REPO` with the repository containing your rules pack. Run this prompt with the Copilot cloud agent on the target repository, or with any agent that can use `git` and `gh` in a clone of it. Install only what this repository uses: the stacks it contains, one version folder per resolved release line, the shared files of those stacks, and the matching review skill. Then open one pull request.

The rules source is `https://github.com/YOUR-ORG/YOUR-RULES-REPO` (branch `main`). The agent needs read access to it; if the clone fails, stop and report that access is missing.

## 1. Get the rules source

Run `SRC="$(mktemp -d)/org-rules-src" && git clone --depth 1 https://github.com/YOUR-ORG/YOUR-RULES-REPO "$SRC"` outside the target repository, and record `git -C "$SRC" rev-parse HEAD` as the source commit. Read from `$SRC`:

- `.github/copilot-instructions.md` (the one-line entry)
- `.github/instructions/org-rules/supremacy.instructions.md`
- `.github/instructions/org-rules/<stack>/common/`
- `.github/instructions/org-rules/<stack>/<version>/` with its `manifest.json`
- `.github/skills/java-spring-review/` and `.github/skills/react-review/`
- `scripts/guardrails-sync.mjs`, which records checksums (it is not copied into the target)

## 2. Resolve versions

Follow `.github/instructions/org-rules/<stack>/common/<stack>-discovery.instructions.md` from the source for each stack the repository uses:

- **Spring Boot**: a `pom.xml`, `build.gradle` or `build.gradle.kts` that references `spring-boot-starter-parent`, `spring-boot-dependencies` or the `org.springframework.boot` plugin.
- **React**: a `package.json` with a `react` dependency. Take the exact version from the lockfile; a range in `package.json` does not count.

Resolve the exact effective version of each module or package. Keep modules separate, never guess, and skip a stack with no evidence. Module paths are repository-relative (`.` for the root) and must not nest inside one another.

## 3. Select folders

For each resolved version, pick the source version folder whose `manifest.json` `line` matches: the version equals the line or starts with `<line>.` (for example `3.3.5` matches line `3.3`, `18.2.0` matches line `18`). When the resolved patch is newer than the folder name, note that patch-sensitive facts are unverified.

A pre-release, snapshot, canary or a version with no matching line has no folder. Install nothing version-specific for that module, report it, and recommend adding a folder.

## 4. Install

Write into the target repository:

1. `.github/instructions/org-rules/supremacy.instructions.md`: copy from the source, overwriting.
2. `.github/instructions/org-rules/<stack>/common/`: copy the whole folder, overwriting.
3. `.github/instructions/org-rules/<stack>/<folder>/`: copy each selected folder, overwriting. Delete any other version folder under `org-rules/<stack>/` that no module uses.
4. `.github/skills/<skill>/SKILL.md`: copy `java-spring-review` for Spring Boot and `react-review` for React, overwriting.
5. `.github/copilot-instructions.md`: create it from the source entry when absent. When it exists and lacks that line, add the line at the top and keep the rest.
6. `.github/instructions/org-rules/<stack>/installed.json`:

   ```json
   {
     "stack": "spring-boot",
     "source": "<source commit>",
     "modules": { "<module path>": { "folder": "<folder>", "resolved": "<exact version>" } }
   }
   ```

**Module scoping.** When every module is `.`, leave `applyTo` unchanged. Otherwise, in each copied version folder's `*.instructions.md`, prefix every comma-separated `applyTo` glob with each module path that uses that folder (`**/*.java` becomes `services/orders/**/*.java,services/billing/**/*.java`). Do the same in `common/` with every module of that stack, except the `*-discovery.instructions.md` files, which keep their original globs.

After scoping, run `node "$SRC/scripts/guardrails-sync.mjs" --record --entry "$SRC/.github/copilot-instructions.md"` from the target repository root. This records the installed files' SHA-256 checksums in `.github/instructions/org-rules/managed-files.lock.json`, which the central sync workflow checks before it proposes updates. If Node or the checksum step fails, stop and report why instead of opening a partial installation PR.

Leave `.github/instructions/team-rules/` and every other file alone.

## 5. Record context

Create or update `.github/spring-boot-context.md` and `.github/react-context.md` for the stacks present, in the discovery file's format, including the installed folder and its manifest `verified` date.

## 6. Open the pull request

Check `git diff --stat` and confirm that only `.github/` files changed, and only for stacks the repository uses. Commit using the target repository's configured identity on a new branch `org-rules/install`, push it, and open one pull request. Do not merge it.

The description lists each module with its resolved version and installed folder, the source commit, the commands actually run with their outcomes, and any version with no folder. It also recommends that a code owner protect `.github/copilot-instructions.md`, `.github/instructions/org-rules/` and `.github/skills/` in CODEOWNERS. Don't add that entry yourself.

Do not upgrade dependencies, change application code, edit repository settings, push to the default branch or force-push. Mark nothing as verified that you did not check.
