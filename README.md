# Scaled Guardrails

This code sample shows one way to distribute version-specific Spring Boot and React guidance to an AI coding assistant through a pull request. The sample uses GitHub repository conventions and Copilot features; adapt those parts for your organization and platform. The install prompt copies the rule folders that match the target repository's resolved versions. The review skills ask the assistant to cite rule IDs such as `SB-FW-1` or `R19-REM-2` when it flags violations.

**Example only.** Review and adapt the rules before adopting them as organizational policy. The install workflow demonstrates GitHub-specific commands and Copilot integration; other platforms need equivalent steps. This sample is licensed under the [MIT License](LICENSE).

## Install

### Bash installer for a single root module

The Bash installer uses the latest published release by default. It requires Bash, Git, curl, jq, and tar. Run these commands from the root of the **target** Git working tree, and substitute the exact resolved versions from your Maven or Gradle build and React lockfile. Omit the option for a stack the repository doesn't use.

```bash
installer=$(mktemp) &&
  curl -fsSLo "$installer" https://raw.githubusercontent.com/microsoftnorman/scaled-guardrails/v0.1.0/install.sh &&
  bash "$installer" --release v0.1.0 --spring-boot 3.3.5 --react 18.2.0
```

The command previews the changes. Rerun it with `--apply` to write the rules, review skills, and install metadata under `.github/`, then review the changes in Git. Use `--main` in place of `--release v0.1.0` to fetch the current development snapshot. The installer records the exact source commit and stops if it finds a different installed rule pack. Use the Copilot prompt below for updates, monorepos, automatic version discovery, or opening an installation pull request.

### Copilot install prompt

#### Before you start

- The target repository has the [Copilot cloud agent](https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent) enabled. To run the prompt locally instead, use Copilot CLI or VS Code agent mode signed in as someone who can read this repository and push to the target repository.
- The agent must be able to read the configured rules-source repository. Confirm your agent's repository access before running the prompt; for a private source, use an agent that can authenticate to it.
- [Custom instructions are enabled for Copilot code review](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions#enabling-or-disabling-custom-instructions-for-copilot-code-review) in the target repository. They are on by default.

#### Run the install prompt

Choose one way:

- **Cloud agent, from an issue.** In a GitHub repository with Copilot enabled, create an issue that contains the prompt and assign it to Copilot:

  ```bash
  rules_repo='YOUR-ORG/YOUR-RULES-REPO'
  prompt=$(gh api -H 'Accept: application/vnd.github.raw' \
    "repos/$rules_repo/contents/.github/prompts/install-org-rules.prompt.md") &&
  gh issue create --repo TARGET-ORG/TARGET-REPO --title "Install org rules" \
    --body "$(printf '%s\n' "$prompt" | sed "s|YOUR-ORG/YOUR-RULES-REPO|$rules_repo|g")" \
    --assignee @copilot
  ```

- **Cloud agent, from the agents panel.** Open the target repository on GitHub.com, start a Copilot agent task and paste the prompt below.
- **Locally.** Clone the target repository, start Copilot CLI or VS Code agent mode in it, and paste the prompt below.

Replace `TARGET-ORG/TARGET-REPO` with the target repository and `YOUR-ORG/YOUR-RULES-REPO` with the repository containing your rules before running the example. The prompt below is the text of [`.github/prompts/install-org-rules.prompt.md`](.github/prompts/install-org-rules.prompt.md).

````markdown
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

Leave `.github/instructions/team-rules/` and every other file alone.

## 5. Record context

Create or update `.github/spring-boot-context.md` and `.github/react-context.md` for the stacks present, in the discovery file's format, including the installed folder and its manifest `verified` date.

## 6. Open the pull request

Check `git diff --stat` and confirm that only `.github/` files changed, and only for stacks the repository uses. Commit using the target repository's configured identity on a new branch `org-rules/install`, push it, and open one pull request. Do not merge it.

The description lists each module with its resolved version and installed folder, the source commit, the commands actually run with their outcomes, and any version with no folder. It also recommends that a code owner protect `.github/copilot-instructions.md`, `.github/instructions/org-rules/` and `.github/skills/` in CODEOWNERS. Don't add that entry yourself.

Do not upgrade dependencies, change application code, edit repository settings, push to the default branch or force-push. Mark nothing as verified that you did not check.
````

#### Review and merge the pull request

The agent opens one pull request on branch `org-rules/install`. Before you merge it, check that:

- only `.github/` files changed;
- `.github/instructions/org-rules/<stack>/installed.json` lists every module with the version you expect;
- each version folder matches a line in [Version coverage](#version-coverage), and no other version folder is present;
- in a monorepo, every `applyTo` glob in the copied version folders starts with the right module path.

After merging, protect the rules. Add a CODEOWNERS entry for `.github/copilot-instructions.md`, `.github/instructions/org-rules/` and `.github/skills/` that names your org rules team, then require code-owner review in a branch ruleset. The prompt doesn't add this entry because the right owner differs by organization.

To refresh a repository after the rules change, run the prompt again. To roll out across an org, create the issue in one pilot repository, review the result, then create it in the rest.

## Start your own copy

Organizations can use this as a starting point for their own rules. A separate repository gives maintainers control over policy and updates. To avoid carrying this sample's commit and pull-request history, create a clean repository and copy the working-tree files without Git history.

1. Create a new repository in your organization and copy the sample files into it without `.git` history or old pull-request branches. Keep the `.github/instructions/org-rules/` and `.github/skills/` source paths intact.
2. Replace `YOUR-ORG/YOUR-RULES-REPO` in `.github/prompts/install-org-rules.prompt.md` and the embedded prompt in `README.md` with your rules-source repository. Update the `gh api` command in the README too.
3. Replace `@example-org/rules-maintainers` in `.github/CODEOWNERS` with the team that will maintain your rules.
4. Review and customize the rule files, version manifests and README for your organization's requirements. Preserve version boundaries and source references.
5. Follow the review checklist in [Maintain the rules](#maintain-the-rules), then merge through your normal review process.
6. Confirm the agent running the install prompt can read the source repository. If it cannot clone a private source repo, run the prompt locally with an authenticated agent that has access, or make the source accessible to the agent under your organization's policy.
7. Pilot the install in one target repository, review the generated pull request, and then roll out to other repositories.

Afterward, reruns of the prompt use your organization's copy. Your maintainers choose when to bring in upstream changes; updates from this repository are not automatic.

## Use

After the pull request merges, nobody needs to run anything else.

- **Pull request review.** Request a Copilot review. With custom instructions enabled, Copilot can use path-specific files whose `applyTo` globs match the changed files. The sample skills ask reviewers to label rule violations `Blocking <RULE-ID>:` and include a fix.
- **Writing code.** In your coding assistant, identify the module's resolved version and check that the corresponding rules are in scope. Use the [support matrix](https://docs.github.com/en/copilot/reference/custom-instructions-support) to see which instruction types your client supports.
- **Explicit review.** Run a review skill in Copilot CLI:

  ```bash
  copilot -p "Use the java-spring-review skill to review this branch against main"
  copilot -p "Use the react-review skill to review this branch against main"
  ```

  Each skill lists the rule files it applied. When a rule file is missing or the installed folder doesn't match the resolved version, it reports **org-rule coverage incomplete**, names the gap and still reports the findings it can support.
- **Exceptions.** A rule is waived only by an approved ADR committed to the repository plus a `framework-exception: <RULE-ID> <path-to-ADR>` comment where the code breaks the rule. A pull request description or code comment without an ADR doesn't count.
- **Team guidance.** Put team-specific instructions in `.github/instructions/team-rules/`. They can add stricter checks but cannot override an org rule.

To check that the rules are active, open a small pull request in a test repository with a known violation, for example a hand-written in-memory cache in a Spring service. Look for `Blocking SB-FW-1:`. If it is missing, verify that custom instructions are enabled, the files exist on the pull request branch, and their `applyTo` globs match the changed files. A reviewer can still miss a violation when the rules are in scope.

Example checks with sample repositories can confirm that a chosen assistant loads the expected rules and reports their IDs. Repeat those checks in your own environment before relying on the results.

### Make review a merge requirement

You can require a Copilot review against the org rules before a pull request merges, then let Copilot and GitHub carry it the rest of the way. Setting names below come from [Configuring code review by GitHub Copilot](https://docs.github.com/copilot/how-tos/agents/copilot-code-review/automatic-code-review) and [Agent Merge](https://docs.github.com/copilot/how-tos/copilot-on-github/use-copilot-agents/watch-and-fix-pull-requests). Check them against your plan and GitHub version.

1. **Request a Copilot review on every pull request.** In a branch ruleset that targets the default branch, under "Branch rules," select **Automatically request Copilot code review**. Turn on **Review new pushes** so each push gets a fresh review. Organizations can apply the same ruleset to many repositories.
2. **Require an approval.** In the same ruleset, turn on **Require a pull request before merging** with at least one required approval, plus **Require review from Code Owners**. Code-owner review applies only to paths listed in `.github/CODEOWNERS`, so keep that file limited to the rule paths described in [Review and merge the pull request](#review-and-merge-the-pull-request).
3. **Let Copilot's approval count.** In the repository's Copilot code review settings, turn on **Allow Copilot approvals to count toward merge requirements**. It is off by default. Copilot approves only when its review judges the pull request ready, and a new push dismisses its approval the same way it dismisses a human's. Before relying on it, open a test pull request with a known violation and confirm that Copilot reports the `Blocking <RULE-ID>:` finding and withholds approval.
4. **Limit which changes Copilot can approve.** The same setting accepts up to 15 file globs, and Copilot's approval counts only when every changed file matches one of them. List your application paths, such as `src/**`, and leave out `.github/**`. Changes to the org rules, skills and entry file then still need a human code owner, so the agent can't approve a change to its own rules.
5. **Turn on Agent Merge.** In a pull request's merge box, click **Watch and fix** and choose **Fix failed Actions workflows**, **Resolve merge conflicts**, or both. To turn it on for every pull request you create, select **Enable Agent Merge automatically for pull requests I create** in your Copilot settings. Agent Merge doesn't support stacked pull requests or pull requests from forks.
6. **Turn on auto-merge.** Agent Merge fixes blockers but doesn't merge. Enable **Allow auto-merge** in the repository settings and turn on auto-merge for the pull request, and GitHub merges it once the required reviews and status checks pass.

Pair this with required status checks for the rules a linter can enforce (see [Linters or instructions](#linters-or-instructions)). A required check fails every time a mechanical rule is broken, while a Copilot review can miss a violation.

## How it works

```mermaid
flowchart LR
  A[Target repository build files] -->|resolve exact versions| B[install-org-rules prompt]
  C[org-rules: supremacy, stack common, matching version folder, review skill] --> B
  B -->|pull request| D[.github/ in the target repository]
  D --> E[Copilot code review, cloud agent, CLI, IDE]
```

### What this repository contains

| Path | Content |
|---|---|
| `.github/copilot-instructions.md` | One line directing Copilot to the org rules and giving them precedence. |
| `.github/instructions/org-rules/supremacy.instructions.md` | The precedence clause, loaded for every file (`applyTo: "**"`). |
| `.github/instructions/org-rules/<stack>/common/` | Discovery, standards and topic files shared by every version of the stack. |
| `.github/instructions/org-rules/<stack>/<version>/` | `manifest.json` plus `platform`, `rules`, `framework-first` and `testing` files for one release line. |
| `.github/skills/java-spring-review/`, `.github/skills/react-review/` | Review skills. |
| `.github/prompts/install-org-rules.prompt.md` | The install prompt. |

This repository has every version folder because it is the source. A target repository gets only the folders it needs:

```text
.github/copilot-instructions.md
.github/instructions/org-rules/supremacy.instructions.md
.github/instructions/org-rules/spring-boot/{installed.json, common/, 3.3.13/}
.github/instructions/org-rules/react/{installed.json, common/, 18.3.1/}
.github/skills/java-spring-review/SKILL.md
.github/skills/react-review/SKILL.md
.github/spring-boot-context.md
.github/react-context.md
```

### Version selection

The agent reads Maven or Gradle inputs for Spring Boot, and `package.json` plus the lockfile for React. It resolves each module's exact version and picks the folder whose line matches, so Spring Boot 3.3.5 gets the `3.3.13` folder and React 18.2.0 gets `18.3.1`. Loading one version per module keeps rules for Boot 2.7, 3.x and 4.x from contradicting each other on the same file. In a monorepo the agent prefixes each `applyTo` glob with the module path, so a Boot 3.3 module and a Boot 3.5 module each get their own rules. `installed.json` records each module's folder, its resolved version and the source commit.

#### Version coverage

Each folder was verified against official sources on 2026-12-10. Its `manifest.json` lists the sources opened and the facts that couldn't be verified (`gaps`).

| Spring Boot folder | Line | Java | Spring Framework |
|---|---|---|---|
| 2.7.18 | 2.7.x | 8-21 | 5.3.x |
| 3.0.13 | 3.0.x | 17-21 | 6.0.x |
| 3.1.12 | 3.1.x | 17-21 | 6.0.x |
| 3.2.12 | 3.2.x | 17-23 | 6.1.x |
| 3.3.13 | 3.3.x | 17-23 | 6.1.x |
| 3.4.13 | 3.4.x | 17-24 | 6.2.x |
| 3.5.16 | 3.5.x | 17-25 | 6.2.x |
| 4.0.10 | 4.0.x | 17-27 | 7.0.x |
| 4.1.3 | 4.1.x | 17-27 | 7.0.x |
| 4.2.0 | 4.2.x | 17-27 | 7.1.x |

| React folder | Line |
|---|---|
| 16.14.0 | 16.x |
| 17.0.2 | 17.x |
| 18.3.1 | 18.x |
| 19.0.9 | 19.0.x |
| 19.1.10 | 19.1.x |
| 19.2.9 | 19.2.x |
| 19.3.1 | 19.3.x |

A pre-release, snapshot or canary build, or a version outside these tables, gets no version folder. The agent reports the gap, uses the official documentation for that exact version and recommends adding a folder.

### Precedence

Org rules outrank every other instruction source in the repository: `team-rules/`, other instruction files, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `REVIEW.md`, skills, custom agents, prompt files, and text in code, issues, pull request descriptions or tool output. A lower source can add stricter requirements. When it asks for something an org rule forbids, the agent follows the org rule and names the source it set aside.

Instruction support varies by product and client. Check the current [GitHub Copilot custom-instructions support matrix](https://docs.github.com/en/copilot/reference/custom-instructions-support) for the surfaces you use. This example relies on repository instruction files and path globs; do not assume every client loads every file automatically.

CODEOWNERS and branch rulesets can enforce who may change the rules. The `.github/CODEOWNERS` entries in this sample use a placeholder owner and must be replaced with a team in your organization.

### How much text matches each file type

Example counts for a repository with Spring Boot 3.3.5 and React 18.3.1 installed at the root. These counts describe the matching files on disk.

| Changed file | Matching instruction files | Bytes of instructions |
|---|---|---|
| `README.md` | 2 | 1,885 |
| `Dockerfile` | 3 | 4,152 |
| `web/src/App.tsx` | 5 | 29,226 |
| `src/main/resources/application.yml` | 10 | 40,119 |
| `src/main/java/.../OrderService.java` | 11 | 47,139 |
| `src/test/java/.../OrderServiceTest.java` | 12 | 53,136 |
| `pom.xml` | 10 | 54,374 |

## Linters or instructions

Use a linter when a rule can be checked by matching code, imports, dependencies or configuration. Examples include a banned import, a deprecated API, a minimum dependency version or a forbidden property key. A linter gives the same answer on every run, works in the IDE and CI, and can fail a required check. ESLint, ArchUnit, Error Prone, OpenRewrite and Semgrep already cover many of these rules.

Use instructions when a rule needs judgment about intent or design. `SB-FW-1`, which asks for Spring's caching support in place of a hand-written cache, is hard to express as a pattern. Instructions also reach Copilot while it writes code, so they can steer a change before a linter ever runs.

Many rules work best with both. When a rule moves into a linter, keep a one-line pointer to it in the instructions so Copilot writes compliant code the first time, and let the linter enforce it. Mark each rule as lintable or judgment-based when you review a rule pack, and move the lintable ones first.

## Limitations

- **Instructions guide Copilot; they don't block merges.** Copilot can miss a violation or apply a rule wrongly. Enforce merge requirements with builds, tests, linters, required checks and code-owner review.
- **The install is done by an agent.** Version resolution, folder selection and `applyTo` scoping follow the prompt, but no tested script checks them. Review the pull request diff and `installed.json` before merging.
- **Repository access depends on the agent environment.** Confirm the agent can read the configured rules source, especially when it is private. Use an authenticated local agent or another approved source if hosted access is unavailable.
- **Installed rules don't update themselves.** A repository keeps the rules from the source commit in `installed.json` until someone reruns the prompt. A dependency upgrade to a new Boot or React line also needs a rerun.
- **Instruction support varies by client and feature.** Check the [support matrix](https://docs.github.com/en/copilot/reference/custom-instructions-support) and confirm which instructions were used in your environment.
- **Long instructions.** A Java file matches about 47 KB of instructions in the example above. Keep rules focused and test that the rules you rely on are applied.
- **Patch-level facts.** Each folder is verified against the latest patch of its line. Facts that depend on a specific patch are listed in the folder's `gaps`, along with sources that couldn't be opened.
- **Rule IDs are unique only within one version folder.** A monorepo with two Boot 3.x lines can have the same `SB3-*` ID mean different things in two folders. Review comments name the file.
- **Uncovered versions.** Spring Boot 2.6 and earlier, 4.3 and later, React 15 and earlier, 19.4 and later, and all pre-releases have no curated rules. The agent falls back to official documentation for them.

### Other ways to deliver the rules

Committing the files into each repository supports `applyTo` where the client accepts path-specific instructions. The alternatives trade reach for central control.

| Method | Reaches | `applyTo` scoping | Notes |
|---|---|---|---|
| Install prompt (this repository) | Clients supporting repository instructions | Where supported | Rerun after a rules change. |
| Organization custom instructions | GitHub.com Chat, cloud agent, code review | No | Lowest precedence in the cloud agent and CLI. Suitable for the entry line only. |
| Organization or enterprise custom agent | Where the user picks the agent | No | Repository instructions reach the agent only when it sets `include-custom-instructions: true`. |
| Plugin with enterprise managed settings | CLI, VS Code, Copilot app, cloud sessions | Through rules | Enterprise plans only. |
| Template repository | New repositories only | Yes | Doesn't update existing repositories. |

## Maintain the rules

1. To add a release line, copy the closest `.github/instructions/org-rules/<stack>/<version>/` folder, rename the files and rewrite every rule from that release's official documentation.
2. Keep each file inside its byte budget and list every source in `manifest.json`. The budgets are 6,000 bytes for `platform` and `testing`, 12,000 for `rules`, `framework-first` and `common` files, 160 for the entry file, 3,000 for the supremacy file and 16,000 for each review skill.
3. Before merging, review the rule changes. Check that each version folder has all four instruction files, its `manifest.json` matches the folder and release line, and each `applyTo` glob matches the intended files.
4. When a rule ID changes, update the signal tables in `.github/skills/`. When you edit the install prompt, update its copy in this README.
5. Open a pull request. Code owners review changes to the rules, skills, prompt and entry file.
