---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 4.1.3 line (4.1.x): platform

Apply only to modules whose resolved Spring Boot version is 4.1.0 through 4.1.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 4.1.3.
Primary sources: [system requirements](https://docs.spring.io/spring-boot/4.1/system-requirements.html), [managed coordinates](https://docs.spring.io/spring-boot/4.1/appendix/dependency-versions/coordinates.html), [4.1 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes).

## Baseline

| Item | Requirement on 4.1 | Source |
|---|---|---|
| Java | 17 minimum; compatible up to and including 27 | [system requirements](https://docs.spring.io/spring-boot/4.1/system-requirements.html) |
| Spring Framework | 7.0.x; the 4.1.3 documentation requires 7.0.11 or above | [system requirements](https://docs.spring.io/spring-boot/4.1/system-requirements.html) |
| Maven / Gradle | Maven 3.6.3 or later; Gradle 8.14 or later and 9.x | [system requirements](https://docs.spring.io/spring-boot/4.1/system-requirements.html) |
| Servlet containers | Tomcat 11.0.x and Jetty 12.1.x (Servlet 6.1); any other container needs Servlet 6.1 or later | [system requirements](https://docs.spring.io/spring-boot/4.1/system-requirements.html) |
| Kotlin | 2.2.x or later; Boot manages 2.3.21 | [Kotlin](https://docs.spring.io/spring-boot/4.1/reference/features/kotlin.html), [coordinates](https://docs.spring.io/spring-boot/4.1/appendix/dependency-versions/coordinates.html) |
| GraalVM | GraalVM 25 (Community) with Native Build Tools 1.1.18 | [system requirements](https://docs.spring.io/spring-boot/4.1/system-requirements.html) |
| Persistence | Hibernate ORM 7.4.15.Final, Hibernate Validator 9.1.6.Final, Jakarta Persistence 3.2.0, Validation 3.1.1, Servlet 6.1.0 | [coordinates](https://docs.spring.io/spring-boot/4.1/appendix/dependency-versions/coordinates.html) |
| JSON | Jackson 3 (`tools.jackson.core`) 3.1.8 is the default; Jackson 2 databind 2.21.8 stays managed for the deprecated `spring-boot-jackson2` module | [coordinates](https://docs.spring.io/spring-boot/4.1/appendix/dependency-versions/coordinates.html), [JSON](https://docs.spring.io/spring-boot/4.1/reference/features/json.html) |
| Test libraries | JUnit Jupiter 6.0.3, Mockito 5.23.0, AssertJ 3.27.7, Awaitility 4.3.0, Testcontainers 2.0.5 | [coordinates](https://docs.spring.io/spring-boot/4.1/appendix/dependency-versions/coordinates.html) |
| Ecosystem at 4.1.0 | Spring Security 7.1.0, Spring Data 2026.0.0, Micrometer 1.17.0, Micrometer Tracing 1.7.0, Spring Kafka 4.1.0, Spring AMQP 4.1.0, Spring Integration 7.1.0 | [4.1 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes) |

## Support status

Verified on 2026-12-10 from [api.spring.io generations](https://api.spring.io/projects/spring-boot/generations) and the [Supported Versions wiki](https://github.com/spring-projects/spring-boot/wiki/Supported-Versions) (policy: a minor release every May and November, each supported for at least 12 months): the 4.1.x line was first released on 2026-06-30. Open source support ends 2027-07-31 and commercial support ends 2028-07-31. The latest open source patch is 4.1.3. The [project page](https://spring.io/projects/spring-boot) lists 4.2.0 as the current GA release.

## Version checks

1. Maven: read the `spring-boot-starter-parent` version or the imported `spring-boot-dependencies` version in `pom.xml`. Gradle: read the `org.springframework.boot` plugin version, `gradle/libs.versions.toml` and any `spring-boot-dependencies` platform. The value must start with `4.1.`.
2. Run `./mvnw dependency:tree` or `./gradlew dependencyInsight --dependency spring-core`. The result must be Spring Framework 7.0.x.
3. Flag a Boot plugin version that differs from the Boot BOM version in the same module.
4. Flag a Java toolchain below 17, Maven below 3.6.3 and Gradle below 8.14.
5. Flag an explicit version on an artifact the Boot BOM manages (Hibernate, Jackson, Tomcat, Jetty, Flyway, Liquibase, Testcontainers).
6. Flag jOOQ on a Java 17 toolchain: the 4.1 release notes state that the supported jOOQ version (3.20) requires Java 21 or later.
7. Resolve each module on its own. Stop the affected work for a module whose version is a range, a snapshot or conflicts with its parent.

## Patch-level caveat

The Java 27 bound, the Framework 7.0.11 floor and the managed library versions come from the 4.1.3 documentation. Boot 4.1.0 shipped with Spring Framework 7.0.8 and earlier patches manage older library versions. Read the module's own resolved versions before relying on a library patch. Rules in this folder hold for 4.1.0 unless tagged with a first patch.
