# Scaled Guardrails

Copilot can give outdated or conflicting advice when it doesn't know which Spring Boot or React version a project uses. Scaled Guardrails installs version-matched instructions and review skills into a repository, so Copilot can use the right guidance and cite rule IDs such as `SB-FW-1` or `R19-REM-2` in code reviews.

**Choose an install method:** to roll the rules out to many repositories and keep them current, list the repositories in this repo and let the [sync workflow](#keep-downstream-repositories-in-sync) open the pull requests. To try the rules in one repository, use the Bash installer for a single root module when you know the exact framework versions, or the Copilot install prompt for a monorepo or automatic version discovery.

**Example only.** Review and adapt the rules before adopting them as organizational policy. The install workflow demonstrates GitHub-specific commands and Copilot integration; other platforms need equivalent steps. This sample is licensed under the [MIT License](LICENSE).

## Quick start

### Bash installer for a single root module

The Bash installer requires Bash, Git, curl, jq, tar, and Node.js 22 or later. Run these commands from the root of the **target** Git repository. Replace the sample versions with the exact Spring Boot and React versions used by your project; omit the option for a framework it doesn't use.

```bash
installer=$(mktemp) &&
  curl -fsSLo "$installer" https://raw.githubusercontent.com/microsoftnorman/scaled-guardrails/main/install.sh &&
  bash "$installer" --main --spring-boot 3.3.5 --react 18.2.0
```

The command previews the files it will add or update. Add `--apply` to install them, then review the changes in Git. The installer records the source commit and stops if a different rule pack is already installed.

`--main` uses the current development branch. For a pinned installation, use `--release` with a tag that includes `scripts/guardrails-sync.mjs` (`v0.1.0` predates it). To find the exact version, check the Spring Boot parent or dependency-management version in `pom.xml` or the Spring Boot plugin and dependency versions in Gradle. For React, check the resolved version in `package-lock.json`, `yarn.lock`, or `pnpm-lock.yaml`; the range in `package.json` alone isn't enough.

For a monorepo, updates to an existing installation, or when you'd like an agent to discover versions and open a pull request, use the [Copilot install prompt](.github/prompts/install-org-rules.prompt.md). Run it with the Copilot cloud agent, Copilot CLI, or VS Code agent mode in the target repository. The agent needs access to this public rules source and permission to create a branch and pull request. Review its diff and `installed.json` before merging.

### What gets installed

Each install method adds the shared entry point, common instructions, matching version folders, an install manifest, a checksum lock, and the corresponding review skills under `.github/`. Nothing else is added to the target repository, so it needs no workflow, secret or plugin of its own. In a monorepo, the Copilot prompt and the sync workflow scope each module's instruction globs separately. All three methods leave your application code unchanged.

- **Instructions** are Markdown guidance Copilot can use while working on matching files. The `applyTo` pattern on an instruction file controls which paths it applies to.
- **Review skills** are reusable review workflows. They tell Copilot how to check changes and report findings with rule IDs.
- **`installed.json`** records the resolved framework version, matching rule folder, and source commit.
- **`managed-files.lock.json`** records a SHA-256 checksum for each installed rule and review skill, after any module-specific scoping. The release tag versions the pack, and the checksums let the sync workflow spot local edits before it proposes an update.

After an agent-created installation pull request, confirm that only `.github/` files changed, check that `installed.json` names the expected versions and folders, and verify any module-specific `applyTo` patterns before merging.

## Use the installed rules

The [Copilot cloud agent and Copilot code review support path-specific instructions](https://docs.github.com/copilot/reference/custom-instructions-support) and [repository agent skills](https://docs.github.com/copilot/how-tos/use-copilot-agents/coding-agent/create-skills). Copilot uses the `applyTo` patterns to match instructions to files and selects skills when relevant to the task. These files live in the target repository and require no plugin installation.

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

### Keep downstream repositories in sync

The **Guardrails sync** workflow in this repository installs and updates the rules in every repository listed in [`.github/guardrails-targets.json`](.github/guardrails-targets.json). It runs when you publish a release, every Monday, and whenever you start it by hand. For each target it checks out the default branch, reads the committed build files to find each module's Spring Boot and React version, and compares the managed files with the latest release. When something needs to change, it opens or refreshes a single pull request from the `guardrails/sync` branch. The weekly run also catches framework upgrades, so a repository that moves from Boot 3.3 to 3.4 gets a pull request that swaps the version folder.

The workflow only writes the rule files, skills, entry line, `installed.json` files and checksum lock under `.github/`. It never merges, never runs code from the target repository, and adds no workflow or secret to it. Because the files are committed in each target, Copilot code review and the cloud agent read them like any other repository instructions.

#### Set it up once

1. [Register a GitHub App](https://docs.github.com/apps/creating-github-apps/registering-a-github-app/registering-a-github-app) in the organization that owns the target repositories. Turn off **Webhook → Active**. Under **Repository permissions**, set **Contents** and **Pull requests** to **Read and write**. Generate a private key and note the App's client ID.
2. Install the App on the target repositories. Choose **Only select repositories** if you want to grant access one repository at a time.
3. Store the client ID and private key in this repository:

   Run these from a clone of this repository, with your client ID and the path to the downloaded key:

   ```bash
   gh variable set GUARDRAILS_APP_CLIENT_ID --body "YOUR_APP_CLIENT_ID"
   gh secret set GUARDRAILS_APP_PRIVATE_KEY < path/to/private-key.pem
   ```

4. List the target repositories in `.github/guardrails-targets.json` and merge the change:

   ```json
   {
     "targets": [
       { "repository": "your-org/orders-service" },
       { "repository": "your-org/storefront", "versions": { "spring-boot": { "api": "3.4.2" } } }
     ]
   }
   ```

   `versions` is optional. Use it when a module's version is set outside the repository, for example in a corporate parent POM, or when detection can't read it. An override replaces detection for that stack, so list every module of that stack. Module paths are relative to the repository root, and `.` means the root.
5. Preview the first run, then read the job summary for each target:

   ```bash
   gh workflow run guardrails-sync.yml -f dry-run=true
   gh run watch
   ```

   When the summary looks right, run it again without `-f dry-run=true`, or publish a release. Add `-f repository=your-org/orders-service` to sync one target.

#### What the pull request shows

The pull request body lists each module with its resolved version, the rules folder it gets, and where the version came from: `detected` from build files, `override` from the targets file, or `recorded` from the last install. A collapsed list shows the changed files, and a notes section explains anything the workflow skipped, such as a canary React build or a version it couldn't read. Review it like any other change. Code owners in the target repository review the `.github/` files as usual.

The workflow detects versions from committed files only. For Spring Boot it reads the `spring-boot-starter-parent` or an imported `spring-boot-dependencies` BOM in Maven, including parent POMs and properties inside the repository. In Gradle it reads the `org.springframework.boot` plugin, including versions from `gradle.properties` and version catalogs. For React it reads the resolved version from `package-lock.json`, `npm-shrinkwrap.json`, `yarn.lock`, `pnpm-lock.yaml` or `bun.lock`. When a later run can't read a version it found before, it keeps the recorded version and says so in the notes.

#### When a target is blocked

A blocked target gets a warning in the run summary and no pull request. The summary explains why. The common causes are:

- **Someone edited a managed file in the target.** The checksums in `managed-files.lock.json` no longer match. Move team-specific guidance into `.github/instructions/team-rules/` and restore the managed file, or change the rule here and release it.
- **The target has no checksum lock.** See [Older installs](#older-installs).
- **The release is older than the installed commit.** A repository installed with `--main` stays blocked until you publish a release that includes that commit.
- **Two nested modules need different folders for the same stack.** Add a `versions` override for that repository.
- **A file already exists at a managed path with different content.** Reconcile it by hand, then run the workflow again.

If you close a sync pull request without merging it, the workflow won't propose the same change again. A new release or a framework upgrade in the target produces a new pull request. If anyone pushes their own commits to `guardrails/sync`, the workflow leaves that pull request alone.

#### Older installs

Installs made before the checksum lock existed, including the `v0.1.0` installer, have no `managed-files.lock.json`. If the installed files are unchanged, run this from the target repository's root, then commit the new lock file:

```bash
src=$(mktemp -d) &&
  git clone --quiet --depth 1 https://github.com/microsoftnorman/scaled-guardrails "$src" &&
  node "$src/scripts/guardrails-sync.mjs" --record --entry "$src/.github/copilot-instructions.md"
```

#### Protect the workflow

The App's private key can write to every repository the App is installed on. Limit who can change `.github/workflows/guardrails-sync.yml`, `.github/guardrails-targets.json` and `scripts/` in this repository with `CODEOWNERS` and **Require review from Code Owners**, and install the App only on the repositories you list. The workflow makes unsigned commits, so a target that requires signed commits will reject the push.

### Make review a merge requirement

You can require a Copilot review against the org rules before a pull request merges, then let Copilot and GitHub carry it the rest of the way. Setting names below come from [Configuring code review by GitHub Copilot](https://docs.github.com/copilot/how-tos/agents/copilot-code-review/automatic-code-review) and [Agent Merge](https://docs.github.com/copilot/how-tos/copilot-on-github/use-copilot-agents/watch-and-fix-pull-requests). Check them against your plan and GitHub version.

1. **Request a Copilot review on every pull request.** In a branch ruleset that targets the default branch, under "Branch rules," select **Automatically request Copilot code review**. Turn on **Review new pushes** so each push gets a fresh review. Organizations can apply the same ruleset to many repositories.
2. **Require an approval.** In the same ruleset, turn on **Require a pull request before merging** with at least one required approval, plus **Require review from Code Owners**. Code-owner review applies only to paths listed in `.github/CODEOWNERS`. Keep the entries for rule files limited to those paths, and replace the sample owners with your maintainers as described under [Precedence](#precedence).
3. **Let Copilot's approval count.** In the repository's Copilot code review settings, turn on **Allow Copilot approvals to count toward merge requirements**. It is off by default. Copilot approves only when its review judges the pull request ready, and a new push dismisses its approval the same way it dismisses a human's. Before relying on it, open a test pull request with a known violation and confirm that Copilot reports the `Blocking <RULE-ID>:` finding and withholds approval.
4. **Limit which changes Copilot can approve.** The same setting accepts up to 15 file globs, and Copilot's approval counts only when every changed file matches one of them. List your application paths, such as `src/**`, and leave out `.github/**`. Changes to the org rules, skills and entry file then still need a human code owner, so the agent can't approve a change to its own rules.
5. **Turn on Agent Merge.** In a pull request's merge box, click **Watch and fix** and choose **Fix failed Actions workflows**, **Resolve merge conflicts**, or both. To turn it on for every pull request you create, select **Enable Agent Merge automatically for pull requests I create** in your Copilot settings. Agent Merge doesn't support stacked pull requests or pull requests from forks.
6. **Turn on auto-merge.** Agent Merge fixes blockers but doesn't merge. Enable **Allow auto-merge** in the repository settings and turn on auto-merge for the pull request, and GitHub merges it once the required reviews and status checks pass.

Pair this with required status checks for the rules a linter can enforce (see [Linters or instructions](#linters-or-instructions)). A required check fails every time a mechanical rule is broken, while a Copilot review can miss a violation.

## How it works

```mermaid
flowchart LR
  A[Target repository build files] -->|select exact versions| B[Bash installer, install prompt or sync workflow]
  C[org-rules: shared files, matching version folder, review skill] --> B
  B -->|preview or pull request| D[.github/ in the target repository]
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
| `.github/workflows/guardrails-sync.yml` | The workflow that installs and updates the rules in target repositories. |
| `.github/guardrails-targets.json` | The repositories the sync workflow keeps current, with optional version overrides. |
| `scripts/guardrails-sync.mjs` | Version detection, file planning and the checksum lock, shared by the workflow, installer and prompt. |
| `tests/` | Tests for the sync script. Run them with `node --test tests/`. |
| `install.sh` | The Bash installer. |

This repository has every version folder because it is the source. A target repository gets only the folders it needs:

```text
.github/copilot-instructions.md
.github/instructions/org-rules/supremacy.instructions.md
.github/instructions/org-rules/managed-files.lock.json
.github/instructions/org-rules/spring-boot/{installed.json, common/, 3.3.13/}
.github/instructions/org-rules/react/{installed.json, common/, 18.3.1/}
.github/skills/java-spring-review/SKILL.md
.github/skills/react-review/SKILL.md
```

The install prompt also writes `.github/spring-boot-context.md` and `.github/react-context.md` to record what it found. The Bash installer and the sync workflow don't create or update those two files.

### Version selection

The agent reads Maven or Gradle inputs for Spring Boot, and `package.json` plus the lockfile for React. It resolves each module's exact version and picks the folder whose line matches, so Spring Boot 3.3.5 gets the `3.3.13` folder and React 18.2.0 gets `18.3.1`. Loading one version per module keeps rules for Boot 2.7, 3.x and 4.x from contradicting each other on the same file. In a monorepo the agent prefixes each `applyTo` glob with the module path, so a Boot 3.3 module and a Boot 3.5 module each get their own rules. `installed.json` records each module's folder, its resolved version and the source commit. The sync workflow makes the same choice from committed build files, without running any code from the target repository.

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

A pre-release, snapshot or canary build, or a version outside these tables, gets no version folder. The agent reports the gap, uses the official documentation for that exact version and recommends adding a folder. The sync workflow lists the gap in its pull request notes.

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
- **The Bash installer has a narrow scope.** It handles one root module, needs exact versions supplied, and previews changes by default. It doesn't discover versions or handle monorepos; use the Copilot prompt or the sync workflow for those cases.
- **The prompt needs repository access.** Confirm the agent can read the configured rules source and create a branch and pull request in the target repository.
- **Updates arrive as pull requests.** A target keeps its installed rules until someone merges the sync pull request. Versions set outside the repository, such as in a corporate parent POM, need a `versions` override in the targets file.
- **Instruction support varies by client and feature.** Check the [support matrix](https://docs.github.com/en/copilot/reference/custom-instructions-support) and confirm which instructions were used in your environment.
- **Long instructions.** A Java file matches about 47 KB of instructions in the example above. Keep rules focused and test that the rules you rely on are applied.
- **Patch-level facts.** Each folder is verified against the latest patch of its line. Facts that depend on a specific patch are listed in the folder's `gaps`, along with sources that couldn't be opened.
- **Rule IDs are unique only within one version folder.** A monorepo with two Boot 3.x lines can have the same `SB3-*` ID mean different things in two folders. Review comments name the file.
- **Uncovered versions.** Spring Boot 2.6 and earlier, 4.3 and later, React 15 and earlier, 19.4 and later, and all pre-releases have no curated rules. The agent falls back to official documentation for them.

### Other ways to deliver the rules

Committing the files into each repository supports `applyTo` where the client accepts path-specific instructions. The alternatives trade reach for central control.

| Method | Reaches | `applyTo` scoping | Notes |
|---|---|---|---|
| Bash installer | Clients supporting repository instructions | Root module only | Supply exact versions; review the preview and rerun with `--apply`. |
| Copilot install prompt | Clients supporting repository instructions | Where supported | Discovers modules and versions; opens a pull request. Rerun after a rules change. |
| Central sync workflow | Clients supporting repository instructions | Yes, per module | Opens install and update pull requests in every listed repository on each release and every week. Needs a GitHub App. |
| Organization custom instructions | GitHub.com Chat, cloud agent, code review | No | Lowest precedence in the cloud agent and CLI. Suitable for the entry line only. |
| Organization or enterprise custom agent | Where the user picks the agent | No | Repository instructions reach the agent only when it sets `include-custom-instructions: true`. |
| Plugin with enterprise managed settings | CLI, VS Code, Copilot app, cloud sessions | Through rules | Enterprise plans only. |
| Template repository | New repositories only | Yes | Doesn't update existing repositories. |

## Start your own copy

Organizations can use this as a starting point for their own rules. A separate repository gives maintainers control over policy and updates. To avoid carrying this sample's commit and pull-request history, create a clean repository and copy the working-tree files without Git history.

1. Create a new repository in your organization and copy the sample files into it without `.git` history or old pull-request branches. Keep the `.github/instructions/org-rules/` and `.github/skills/` source paths intact.
2. Replace `YOUR-ORG/YOUR-RULES-REPO` in `.github/prompts/install-org-rules.prompt.md` with your rules-source repository. If you use the Bash installer, update its repository URL in `install.sh`. Create your own GitHub App for the sync workflow and store its credentials in your copy, as described in [Set it up once](#set-it-up-once).
3. Replace `@example-org/rules-maintainers` in `.github/CODEOWNERS` with the team that will maintain your rules.
4. Review and customize the rule files, version manifests and README for your organization's requirements. Preserve version boundaries and source references.
5. Follow the review checklist in [Maintain the rules](#maintain-the-rules), then merge through your normal review process.
6. Confirm the agent running the install prompt can read the source repository. If it cannot clone a private source repo, run the prompt locally with an authenticated agent that has access, or make the source accessible to the agent under your organization's policy.
7. Pilot with one repository in `.github/guardrails-targets.json`, review the pull request the sync workflow opens, and then add the rest.

Afterward, reruns of the prompt use your organization's copy. Your maintainers choose when to bring in upstream changes; updates from this repository are not automatic.

## Maintain the rules

1. To add a release line, copy the closest `.github/instructions/org-rules/<stack>/<version>/` folder, rename the files and rewrite every rule from that release's official documentation.
2. Keep each file inside its byte budget and list every source in `manifest.json`. The budgets are 6,000 bytes for `platform` and `testing`, 12,000 for `rules`, `framework-first` and `common` files, 160 for the entry file, 3,000 for the supremacy file and 16,000 for each review skill.
3. Before merging, review the rule changes. Check that each version folder has all four instruction files, its `manifest.json` matches the folder and release line, and each `applyTo` glob matches the intended files.
4. When a rule ID changes, update the signal tables in `.github/skills/`. When you change the sync script, run `node --test tests/`.
5. Open a pull request. Code owners review changes to the rules, skills, prompt and entry file.
6. After it merges, publish a release. The sync workflow runs when the release is published and opens update pull requests in every target repository.
