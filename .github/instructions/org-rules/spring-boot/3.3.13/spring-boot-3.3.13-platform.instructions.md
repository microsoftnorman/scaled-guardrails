---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.3.13 line (3.3.x): platform

Apply only to modules whose resolved Spring Boot version is 3.3.0 through 3.3.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.3.13.
Primary sources: [system requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html), [managed dependency versions](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html), [3.3 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.3-Release-Notes).

## Baseline

| Item | Requirement | Source |
|---|---|---|
| Java | Minimum 17. Compatible up to and including 23. | [requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html) |
| Spring Framework | 6.1.x. Boot 3.3.13 requires 6.1.21 or above and manages 6.1.21. | [requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html), [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Spring Security | 6.3.x (6.3.10 managed by 3.3.13) | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Spring Data | Spring Data Commons 3.3.13 | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Hibernate | ORM 6.5.3.Final (`org.hibernate.orm`), Validator 8.0.2.Final | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Jackson | 2.17.3 | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Embedded servers | Tomcat 10.1 (Boot docs state 10.1.25 or later; 10.1.42 managed), Jetty 12.0 (12.0.22 managed), Undertow 2.3 (2.3.18.Final managed). All implement Servlet 6.0. | [requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html), [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Namespace | `jakarta.*` only. Managed APIs: Servlet 6.0.0, Persistence 3.1.0, Validation 3.0.2, Annotation 2.1.1, Transaction 2.0.1. WAR files run on any Servlet 5.0+ container. | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html), [requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html) |
| Maven | 3.6.3 or later | [requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html) |
| Gradle | 7.x (7.5 or later) and 8.x | [requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html) |
| Kotlin | 1.9.25 | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| GraalVM | Community 22.3 or later. Native Build Tools 0.10.6. | [requirements](https://docs.spring.io/spring-boot/3.3/system-requirements.html) |
| Micrometer | Core 1.13.15, Tracing 1.3.13 | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Data migration tools | Flyway 10.10.0, Liquibase 4.27.0 | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Test libraries | JUnit Jupiter 5.10.5, Mockito 5.11.0, AssertJ 3.25.3, Testcontainers 1.19.8 | [appendix](https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html) |
| Compiler flags | The `spring-boot-starter-parent` default `java.version` is 17. The parent and the Gradle plugin compile with `-parameters`; Framework 6.1 needs parameter names at runtime. | [parent build](https://raw.githubusercontent.com/spring-projects/spring-boot/v3.3.13/spring-boot-project/spring-boot-starters/spring-boot-starter-parent/build.gradle), [Gradle plugin](https://docs.spring.io/spring-boot/3.3/gradle-plugin/reacting.html) |

## Support status

Source: [spring.io/projects/spring-boot](https://spring.io/projects/spring-boot) and its [page data](https://spring.io/page-data/projects/spring-boot/page-data.json), opened 2026-12-10. The 3.3.x line was first released in 2024-05. Open-source support ended 2025-06. Commercial support ended 2026-06. Both periods are over, and 3.3.13 is the newest patch in the 3.3 reference. Third-party libraries are upgraded only at patch level inside a minor ([Supported Versions](https://github.com/spring-projects/spring-boot/wiki/Supported-Versions)). Keep an upgrade to a supported line in a separate task from routine fixes.

## Version checks

Confirm the module is on this line before applying any other 3.3 file:

1. Maven: read `<parent>` (`spring-boot-starter-parent`) or the imported `spring-boot-dependencies` BOM in `pom.xml`, including inherited corporate parents and `${spring-boot.version}` properties. The resolved value must start with `3.3.`.
2. Gradle: read the `org.springframework.boot` plugin version in `plugins {}`, `pluginManagement`, `*.versions.toml` and convention plugins. Confirm the dependency-management plugin or platform applies the same release (`./gradlew dependencyInsight --dependency spring-boot`).
3. Confirm the resolved `spring-core` is 6.1.x and `spring-security-web` is 6.3.x.
4. Confirm the Java toolchain is 17 through 23 and the wrapper meets the Maven or Gradle minimum above.
5. Stop and report a conflict when the plugin and the BOM disagree or the dependency tree holds mixed Boot artifact versions.

## Patch-level caveat

The Java maximum, minimums and managed versions above come from the 3.3.13 pages. An earlier 3.3.x patch manages older patch releases of the same libraries and can document a lower Java maximum. Read the resolved dependency tree before relying on a patch-specific feature or fix.
