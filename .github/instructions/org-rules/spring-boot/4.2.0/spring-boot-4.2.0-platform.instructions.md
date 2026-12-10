---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 4.2.0 line (4.2.x): platform

Apply only to modules whose resolved Spring Boot version is 4.2.0 through 4.2.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 4.2.0.
Primary sources: [system requirements](https://docs.spring.io/spring-boot/4.2/system-requirements.html), [managed coordinates](https://docs.spring.io/spring-boot/4.2/appendix/dependency-versions/coordinates.html), [4.2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes).

## Baseline

| Item | Requirement on 4.2 | Source |
|---|---|---|
| Java | 17 minimum; compatible up to and including 27 | [system requirements](https://docs.spring.io/spring-boot/4.2/system-requirements.html) |
| Spring Framework | 7.1.x; the 4.2.0 documentation requires 7.1.0 or above | [system requirements](https://docs.spring.io/spring-boot/4.2/system-requirements.html) |
| Maven / Gradle | Maven 3.6.3 or later; Gradle 8.14 or later and 9.x | [system requirements](https://docs.spring.io/spring-boot/4.2/system-requirements.html) |
| Servlet containers | Tomcat 11.0.x and Jetty 12.1.x (Servlet 6.1); any other container needs Servlet 6.1 or later | [system requirements](https://docs.spring.io/spring-boot/4.2/system-requirements.html) |
| Kotlin | 2.2.x or later; Boot manages 2.4.21 | [Kotlin](https://docs.spring.io/spring-boot/4.2/reference/features/kotlin.html), [coordinates](https://docs.spring.io/spring-boot/4.2/appendix/dependency-versions/coordinates.html) |
| GraalVM | GraalVM 25 (Community) with Native Build Tools 1.1.18 | [system requirements](https://docs.spring.io/spring-boot/4.2/system-requirements.html) |
| Persistence | Hibernate ORM 7.4.15.Final, Hibernate Validator 9.1.6.Final, Jakarta Persistence 3.2.0, Validation 3.1.1, Servlet 6.1.0 | [coordinates](https://docs.spring.io/spring-boot/4.2/appendix/dependency-versions/coordinates.html) |
| JSON | Jackson 3 (`tools.jackson.core`) 3.1.8 is the default; Jackson 2 databind 2.21.8 stays managed for the deprecated `spring-boot-jackson2` module | [coordinates](https://docs.spring.io/spring-boot/4.2/appendix/dependency-versions/coordinates.html), [JSON](https://docs.spring.io/spring-boot/4.2/reference/features/json.html) |
| Test libraries | JUnit Jupiter 6.1.3, Mockito 5.24.0, AssertJ 3.27.7, Awaitility 4.3.0, JsonPath 3.0.0, XMLUnit 2.14.0, Testcontainers 2.0.5 | [coordinates](https://docs.spring.io/spring-boot/4.2/appendix/dependency-versions/coordinates.html) |
| Other managed | Logback 1.6.6, Log4j2 2.26.1, Caffeine 3.3.1, HikariCP 7.1.0, Flyway 12.11.0, Liquibase 5.0.4, SnakeYAML 2.7; Janino management is removed | [coordinates](https://docs.spring.io/spring-boot/4.2/appendix/dependency-versions/coordinates.html), [4.2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes) |
| Ecosystem at 4.2.0 | Spring Security 7.2.0, Spring Data 2026.1.0, Micrometer 1.18.0, Micrometer Tracing 1.8.0, Reactor 2026.0.0, Spring Kafka 4.2.0, Spring AMQP 4.2.0, Spring Integration 7.2.0, Spring Batch 6.1.0, Spring GraphQL 2.1.0, OpenTelemetry 1.68.0 | [4.2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes) |

## Support status

Verified on 2026-12-10 from [api.spring.io generations](https://api.spring.io/projects/spring-boot/generations) and the [Supported Versions wiki](https://github.com/spring-projects/spring-boot/wiki/Supported-Versions) (policy: a minor release every May and November, each supported for at least 12 months): the 4.2.x line was first released on 2026-11-30. Open source support ends 2027-12-31 and commercial support ends 2028-12-31. The latest open source patch is 4.2.0, and the [project page](https://spring.io/projects/spring-boot) lists 4.2.0 as the current GA release. The wiki page was last edited in December 2023 and labels 4.2 "(preview)".

## Version checks

1. Maven: read the `spring-boot-starter-parent` version or the imported `spring-boot-dependencies` version in `pom.xml`. Gradle: read the `org.springframework.boot` plugin version, `gradle/libs.versions.toml` and any `spring-boot-dependencies` platform. The value must start with `4.2.`.
2. Run `./mvnw dependency:tree` or `./gradlew dependencyInsight --dependency spring-core`. The result must be Spring Framework 7.1.x.
3. Flag a Boot plugin version that differs from the Boot BOM version in the same module.
4. Flag a Java toolchain below 17, Maven below 3.6.3 and Gradle below 8.14.
5. Flag an explicit version on an artifact the Boot BOM manages (Hibernate, Jackson, Tomcat, Jetty, Logback, Flyway, Liquibase, Testcontainers).
6. Resolve each module on its own. Stop the affected work for a module whose version is a range, a snapshot or conflicts with its parent.

## Patch-level caveat

The Java 27 bound, the Framework 7.1.0 floor and the managed library versions come from the 4.2.0 documentation. Later 4.2.x patches can manage newer library versions, so read the module's own resolved versions before relying on a library patch. The `/spring-boot/4.2/` documentation URLs redirect to the unversioned reference that displays 4.2.0 on 2026-12-10; re-check the displayed release on each page once a newer Boot minor ships. Rules in this folder hold for 4.2.0 unless tagged with a first patch.
