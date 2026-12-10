---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 4.0.10 line (4.0.x): platform

Apply only to modules whose resolved Spring Boot version is 4.0.0 through 4.0.x; ignore it for every other version.
Last verified: 2026-12-10 against 4.0.10.
Primary sources: [system requirements](https://docs.spring.io/spring-boot/4.0/system-requirements.html), [4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide), [managed coordinates](https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html).

## Baseline

| Item | Requirement on 4.0.10 | Source |
|---|---|---|
| Java | 17 minimum; compatible up to and including 27 | [system requirements](https://docs.spring.io/spring-boot/4.0/system-requirements.html) |
| Spring Framework | 7.0.x; 4.0.10 requires 7.0.11 or later (manages 7.0.11) | [system requirements](https://docs.spring.io/spring-boot/4.0/system-requirements.html), [coordinates](https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html) |
| Spring Security / Data | Security 7.0.x (7.0.9); Spring Data 2025.1.x (`spring-data-commons` 4.0.9) | [coordinates](https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html) |
| Hibernate / Validator | Hibernate ORM 7.2.x (7.2.25.Final); Hibernate Validator 9.0.x | [coordinates](https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html) |
| Jackson | Jackson 3.1.x (`tools.jackson.*`, 3.1.8) is the default; `jackson-annotations` stays 2.21 in `com.fasterxml.jackson.annotation`; Jackson 2 databind 2.21.8 only through `spring-boot-jackson2` | [coordinates](https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html), [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) |
| Namespace and servers | Jakarta EE 11, Servlet 6.1, JPA 3.2, Validation 3.1 (`jakarta.*` only); Tomcat 11.0.x, Jetty 12.1.x; any Servlet 6.1 container | [system requirements](https://docs.spring.io/spring-boot/4.0/system-requirements.html), [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) |
| Maven | 3.6.3 or later | [system requirements](https://docs.spring.io/spring-boot/4.0/system-requirements.html) |
| Gradle | 8.14 or later, and 9.x | [system requirements](https://docs.spring.io/spring-boot/4.0/system-requirements.html) |
| Kotlin / GraalVM | Kotlin 2.2 or later; GraalVM Community 25 with Native Build Tools 0.11.5 | [system requirements](https://docs.spring.io/spring-boot/4.0/system-requirements.html) |
| Micrometer | Micrometer 1.16.x, Tracing 1.6.x | [coordinates](https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html) |
| Maven integration tests | `spring-boot-starter-parent` sets Failsafe `<classesDirectory>` to `${project.build.outputDirectory}`; set it manually without the parent | [Maven plugin](https://docs.spring.io/spring-boot/4.0/maven-plugin/integration-tests.html) |
| Optional dependencies | Excluded from uber jars unless `<includeOptional>true</includeOptional>`; CycloneDX Gradle plugin 3.0.0 or later | [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) |

## Support status

Verified on 2026-12-10 from [api.spring.io generations](https://api.spring.io/projects/spring-boot/generations) (the [Supported Versions wiki](https://github.com/spring-projects/spring-boot/wiki/Supported-Versions) describes the policy): the 4.0.x line was first released in 2025-11, open source support ends 2026-12-31 and commercial support ends 2027-12-31. The latest open source patch is 4.0.10. Open source support ends about three weeks after the verification date. Plan a move to a newer line as a separate change from routine fixes.

## Version checks

1. Maven: read the `spring-boot-starter-parent` version or the imported `spring-boot-dependencies` version in the module `pom.xml`. Gradle: read the `org.springframework.boot` plugin version, `gradle/libs.versions.toml` and any `spring-boot-dependencies` platform. The value must start with `4.0.`.
2. Confirm the selected Framework version with `./mvnw dependency:tree` or `./gradlew dependencyInsight --dependency spring-core`. The result must be 7.0.x (7.0.11 or later on 4.0.10).
3. Confirm starters use the modular names (`spring-boot-starter-webmvc`, `spring-boot-starter-*-test`) and that imports use `jakarta.*` and `tools.jackson.*`.
4. Resolve each module on its own. Stop the affected work for a module whose version is a range, a snapshot or conflicts with the parent.

## Patch-level caveat

Managed versions above come from the 4.0.10 appendix. Earlier 4.0 patches manage older library versions, so read the module's own resolved versions before relying on a library patch. Rules in this folder hold for 4.0.0 unless tagged with a first patch.
