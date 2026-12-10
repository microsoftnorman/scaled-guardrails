---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.5.16 line (3.5.x): platform

Apply only to modules whose resolved Spring Boot version is 3.5.0 through 3.5.x; ignore it for every other version.
Last verified: 2026-12-10 against 3.5.16.
Primary sources: [3.5 system requirements](https://docs.spring.io/spring-boot/3.5/system-requirements.html), [3.5 dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html), [3.5 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.5-Release-Notes).

## Baseline

| Item | Requirement on this line | Source |
|---|---|---|
| Java | 17 minimum; compatible up to and including Java 25 | [system requirements](https://docs.spring.io/spring-boot/3.5/system-requirements.html) |
| Spring Framework | 6.2.x; 3.5.16 requires 6.2.19 or above (6.2.19 managed) | [system requirements](https://docs.spring.io/spring-boot/3.5/system-requirements.html) |
| Spring Security | 6.5.x (6.5.11 managed) | [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html) |
| Spring Data | 2025.0 train (spring-data-commons 3.5.13) | [release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.5-Release-Notes), [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html) |
| Hibernate ORM / Validator | 6.6.x (6.6.53.Final) / 8.0.3.Final | [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html) |
| Jackson | 2.21.x (2.21.4); packages `com.fasterxml.jackson.*`; starter `spring-boot-starter-json` | [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html), [JSON](https://docs.spring.io/spring-boot/3.5/reference/features/json.html) |
| Servlet containers | Tomcat 10.1 (10.1.25 or later; 10.1.55 managed), Jetty 12.0, Undertow 2.3; all Servlet 6.0 | [system requirements](https://docs.spring.io/spring-boot/3.5/system-requirements.html) |
| Jakarta namespace | Jakarta EE 10 packages `jakarta.*`: Servlet 6.0.0, Persistence 3.1.0, Validation 3.0.2 | [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html) |
| Maven | 3.6.3 or later | [Maven plugin](https://docs.spring.io/spring-boot/3.5/maven-plugin/index.html) |
| Gradle | 7.x (7.6.4 or later) or 8.x (8.4 or later) | [Gradle plugin](https://docs.spring.io/spring-boot/3.5/gradle-plugin/index.html) |
| Kotlin | 1.7.x minimum; 1.9.25 managed | [Kotlin](https://docs.spring.io/spring-boot/3.5/reference/features/kotlin.html), [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html) |
| GraalVM | Community 22.3 or later; Native Build Tools 0.10.6 | [system requirements](https://docs.spring.io/spring-boot/3.5/system-requirements.html) |
| Test libraries | JUnit Jupiter 5.12.2, Mockito 5.17.0, AssertJ 3.27.7, Testcontainers 1.21.4 | [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html) |
| Observability | Micrometer 1.15.x, Micrometer Tracing 1.5.x, OpenTelemetry API 1.49.0 | [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html) |

The 3.5 release notes state that the minimum requirements are unchanged.

## Support status

The Spring support API ([3.5.x generation](https://api.spring.io/projects/spring-boot/generations/3.5.x), read 2026-12-10) lists: initial release 2025-05-31, extended support, open-source support ended 2026-06-30, commercial support ends 2032-06-30, latest open-source patch 3.5.16 and latest enterprise patch 3.5.18. The [Spring Boot project page](https://spring.io/projects/spring-boot) carries the same support table. Open-source fixes stop at 3.5.16. Commercial users receive patches until 2032-06-30; open-source users have no further patches.

## Version checks

- Maven: read the `spring-boot-starter-parent` version in `pom.xml`, or the imported `spring-boot-dependencies` BOM version, or the `spring-boot-maven-plugin` version when a corporate parent hides it. The effective version starts with `3.5.`. The `spring-boot-parent` module is no longer published, so inherit from `spring-boot-starter-parent` or the BOM.
- Gradle: read the `org.springframework.boot` plugin version in `plugins {}`, `settings.gradle*`, `gradle.properties` or `*.versions.toml`, and the `spring-boot-dependencies` platform if one is declared.
- Confirm the selected artifacts with the wrapper: `./mvnw dependency:tree -Dincludes=org.springframework.boot` or `./gradlew dependencyInsight --dependency spring-boot --configuration runtimeClasspath`. The `spring-core` version must be 6.2.x.
- Patch caveat: the Java upper bound, the Spring Framework minimum and the managed versions above were read from the 3.5.16 pages. An earlier 3.5 patch can list different bounds and older managed versions; read that patch's release notes before relying on a bound.
- Stop when the resolved version is not 3.5.x. Another line has its own folder.
