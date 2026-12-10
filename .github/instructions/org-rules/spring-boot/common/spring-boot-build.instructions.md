---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/gradle.lockfile,**/gradle-wrapper.properties,**/maven-wrapper.properties,.mvn/**,**/buildSrc/**,**/build-logic/**"
---
# Build and dependency alignment

Run the discovery workflow before selecting versions or coordinates. Read the matching Boot plugin guide and system requirements. Follow the actual Maven/Gradle wrapper, Java toolchain and CI profile selection. Preserve existing formatting, plugins and repository configuration.

- Use the project's Boot dependency management for managed artifacts. Confirm an artifact is managed before removing or omitting its version.
- In Maven, distinguish parent inheritance from importing a BOM. Importing the BOM supplies dependency management; it does not supply all parent plugin defaults or executions.
- In Gradle, verify whether dependency management comes from the dependency-management plugin or native platforms. Check configuration inheritance and selected versions. Do not add a second mechanism as a shortcut.
- Resolve plugin aliases, properties and convention plugins before editing a declaration. Prefer the existing single source of version truth.
- Verify starter/module coordinates for the detected release. Preserve required test starters and annotation processors. Never assume coordinates or package names stay identical across major releases.
- Avoid individual Spring Framework, Spring Security, Jackson, Hibernate, Netty or logging overrides unless the task needs one. Explain intentional exceptions, consult the supported compatibility guidance, and test the resulting graph.
- Preserve corporate parents, enforced platforms, locks and verification metadata. Resolve conflicts explicitly; avoid global exclusions and force rules that hide incompatible dependency graphs.
- Check compiler release, Kotlin plugin compatibility, annotation processing and build-tool requirements against official versioned documentation. Preserve reflection-related compiler flags the framework needs.
- Keep libraries usable as libraries. Apply executable packaging/repackaging only where the module's role requires it.
- Never add artifact repositories, disable dependency verification, skip tests, change wrappers or upgrade Boot merely to make a local build pass.
- Use repository CI commands and the smallest affected reactor/project scope. Inspect compile, dependency-resolution and packaging results relevant to the change. Report external resolution failures separately from code failures.

After changes, refresh the context's version evidence and resolution-input hashes. If the task is an upgrade, also read the upgrade instructions.
