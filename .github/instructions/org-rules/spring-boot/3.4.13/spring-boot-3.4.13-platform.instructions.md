---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.4.13 line (3.4.x): platform

Apply only to modules whose resolved Spring Boot version is 3.4.0 through 3.4.x; ignore it for every other version.
Last verified: 2026-12-10 against 3.4.13.
Primary sources: [3.4 system requirements](https://docs.spring.io/spring-boot/3.4/system-requirements.html), [3.4 dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html), [3.4 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes).

## Baseline

| Item | Requirement on this line | Source |
|---|---|---|
| Java | 17 minimum; compatible up to and including Java 24 (Java 25 is not listed for 3.4.13) | [system requirements](https://docs.spring.io/spring-boot/3.4/system-requirements.html) |
| Spring Framework | 6.2.x; 3.4.13 requires 6.2.15 or above (6.2.15 managed) | [system requirements](https://docs.spring.io/spring-boot/3.4/system-requirements.html) |
| Spring Security | 6.4.x (6.4.13 managed) | [dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html) |
| Spring Data | 2024.1 train (spring-data-commons 3.4.13) | [release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes), [dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html) |
| Hibernate ORM / Validator | 6.6.x (6.6.39.Final) / 8.0.3.Final | [dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html) |
| Jackson | 2.18.x (2.18.5); packages `com.fasterxml.jackson.*`; starter `spring-boot-starter-json` | [dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html), [JSON](https://docs.spring.io/spring-boot/3.4/reference/features/json.html) |
| Servlet containers | Tomcat 10.1 (10.1.25 or later; 10.1.50 managed), Jetty 12.0, Undertow 2.3; all Servlet 6.0 | [system requirements](https://docs.spring.io/spring-boot/3.4/system-requirements.html) |
| Jakarta namespace | Jakarta EE 10 packages `jakarta.*`: Servlet 6.0.0, Persistence 3.1.0, Validation 3.0.2 | [dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html) |
| Maven | 3.6.3 or later | [Maven plugin](https://docs.spring.io/spring-boot/3.4/maven-plugin/index.html) |
| Gradle | 7.x (7.6.4 or later) or 8.x (8.4 or later); 7.5 and 8.0 through 8.3 are unsupported | [Gradle plugin](https://docs.spring.io/spring-boot/3.4/gradle-plugin/index.html), [release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes) |
| Kotlin | 1.7.x minimum; 1.9.25 managed | [Kotlin](https://docs.spring.io/spring-boot/3.4/reference/features/kotlin.html), [dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html) |
| GraalVM | Community 22.3 or later; Native Build Tools 0.10.6 | [system requirements](https://docs.spring.io/spring-boot/3.4/system-requirements.html) |
| Test libraries | JUnit Jupiter 5.11.4, Mockito 5.14.2, AssertJ 3.26.3, Testcontainers 1.20.6 | [dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html) |
| Observability | Micrometer 1.14.x, Micrometer Tracing 1.4.x, OpenTelemetry API 1.43.0 | [dependency versions](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html) |

## Support status

The Spring support API ([3.4.x generation](https://api.spring.io/projects/spring-boot/generations/3.4.x), read 2026-12-10) lists: initial release 2024-11-30, open-source support ended 2025-12-31, commercial support ends 2026-12-31, latest open-source patch 3.4.13 and latest enterprise patch 3.4.19. The [Spring Boot project page](https://spring.io/projects/spring-boot) carries the same support table. Open-source fixes stop at 3.4.13. Plan the move to a line with open-source support, and review the commercial support terms before staying on 3.4.14 or later.

## Version checks

- Maven: read the `spring-boot-starter-parent` version in `pom.xml`, or the imported `spring-boot-dependencies` BOM version, or the `spring-boot-maven-plugin` version when a corporate parent hides it. The effective version starts with `3.4.`.
- Gradle: read the `org.springframework.boot` plugin version in `plugins {}`, `settings.gradle*`, `gradle.properties` or `*.versions.toml`, and the `spring-boot-dependencies` platform if one is declared.
- Confirm the selected artifacts with the wrapper: `./mvnw dependency:tree -Dincludes=org.springframework.boot` or `./gradlew dependencyInsight --dependency spring-boot --configuration runtimeClasspath`. The `spring-core` version must be 6.2.x.
- Patch caveat: the Java upper bound, the Spring Framework minimum and the managed versions above were read from the 3.4.13 pages. An earlier 3.4 patch can have a lower Java ceiling and older managed versions; read that patch's release notes before relying on a bound.
- Stop when the resolved version is not 3.4.x. Another line has its own folder.
