---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml"
---
# Explicit upgrades and version conflicts

Use this workflow only when an upgrade is requested or a version conflict affects the current task. Detection of an older release alone does not authorize an upgrade.

1. Record the current effective version and the explicitly selected target for each affected module. Resolve current related dependency versions and toolchain requirements.
2. Open official release notes and migration guides spanning the actual source and target releases. For a large jump, follow the published intermediate steps and document required prerequisites.
3. Check supported Java and build tools; Framework, Security, Data, persistence, serialization and test changes; plugin goals; starters and modules; imports; removed properties; packaging and deployment behavior.
4. Assess existing custom overrides and corporate/platform compatibility, including Spring Cloud when present. Remove or change an override only with evidence and task scope.
5. Add or retain characterization tests for externally visible behavior. Separate mechanical migration from intentional product behavior changes.
6. Make the smallest coherent upgrade, validate compile and relevant unit/integration/startup tests, and inspect effective dependency alignment.
7. Refresh `.github/spring-boot-context.md` with the target's actual evidence, documentation and open gaps. Identify rollback considerations for schema/configuration changes if they are part of the task.

Check current official support information when support status matters; record its date and source. Do not claim a version is supported from memory or silently move an unsupported app to latest. Explain the risk and request a target decision when it falls outside the task.
