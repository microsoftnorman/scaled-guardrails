---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.1.12 line (3.1.x): platform

Apply only to modules whose resolved Spring Boot version is 3.1.0 through 3.1.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.1.12 (Spring Framework 6.0.x, Jakarta EE 10).
Primary sources: [system requirements](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/getting-started.html#getting-started.system-requirements), [dependency versions](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates), [3.1 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.1-Release-Notes), [3.0 migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide).

## Baseline

| Item | Requirement | Source |
|---|---|---|
| Java | 17 minimum; compatible up to and including 21 | [system requirements](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/getting-started.html#getting-started.system-requirements) |
| Spring Framework | 6.0.21 or above; the BOM manages 6.0.21 | same, [dependency versions](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates) |
| Namespace | Jakarta EE 10 (`jakarta.*`). Managed: Servlet 6.0.0, Persistence 3.1.0, Validation 3.0.2, Transaction 2.0.1, Annotation 2.1.1 | [dependency versions](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates) |
| Servlet containers | Tomcat 10.1 (Servlet 6.0), Jetty 11.0 (Servlet 5.0), Undertow 2.3 (Servlet 6.0). A WAR deploys to any Servlet 5.0+ container | [servlet containers](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/getting-started.html#getting-started.system-requirements.servlet-containers) |
| Maven | 3.6.3 or later. `spring-boot-starter-parent` sets `maven.compiler.release` | [system requirements](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/getting-started.html#getting-started.system-requirements), [release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.1-Release-Notes) |
| Gradle | 7.x (7.5 or later) or 8.x; the plugin supports the configuration cache | [Gradle plugin](https://docs.spring.io/spring-boot/docs/3.1.12/gradle-plugin/reference/htmlsingle/) |
| Security, Data | Spring Security 6.1.9; Spring Data 2023.0 train (JPA, Commons 3.1.12) | [dependency versions](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates) |
| Persistence | Hibernate ORM 6.2.25.Final (`org.hibernate.orm`), Hibernate Validator 8.0.1.Final | same |
| Jackson, Micrometer | Jackson 2.15.4; Micrometer 1.11.12; Micrometer Tracing 1.1.13 | same |
| Test libraries | JUnit Jupiter 5.9.3, Mockito 5.3.1, AssertJ 3.24.2, Testcontainers 1.18.3 | same |
| Kotlin, GraalVM | Kotlin 1.8.22 managed; GraalVM 22.3 with Native Build Tools 0.9.28 | same, [system requirements](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/getting-started.html#getting-started.system-requirements.graal) |
| Docker Compose | `spring-boot-docker-compose` needs Docker Compose 2.2.0 or later | [Docker Compose support](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.docker-compose) |

## Support status

The Spring Boot generations data behind [spring.io/projects/spring-boot](https://api.spring.io/projects/spring-boot/generations) lists line 3.1.x with initial release 2023-05-31, open-source support end 2024-06-30 and commercial support end 2025-06-30. The latest open-source patch is 3.1.12 and the latest commercial patch is 3.1.22. [Spring Framework 6.0.x](https://api.spring.io/projects/spring-framework/generations) open-source support ended 2024-06-30. These dates were read on 2026-12-10; the line is past end of support. Keep any upgrade in its own change and plan the move to a supported line.

## Version checks

Confirm the module is on this line before applying any other 3.1.12 file:

- Maven: read `<parent>` `spring-boot-starter-parent` `<version>` in the module `pom.xml`, or the `spring-boot-dependencies` import in `<dependencyManagement>`. Resolve `${spring-boot.version}` and every property that feeds it.
- Gradle: read the `org.springframework.boot` plugin version in `build.gradle(.kts)`, `settings.gradle(.kts)` `pluginManagement`, `gradle.properties` or `*.versions.toml`. Check `io.spring.dependency-management` or a Boot BOM platform for the same version.
- Verify on the resolved classpath: `./mvnw dependency:tree -Dincludes=org.springframework.boot:spring-boot` or `./gradlew dependencyInsight --dependency spring-boot`. The result must be 3.1.x with `spring-core` 6.0.x.
- Stop when the Boot plugin and the BOM disagree, or when a build still resolves `javax.servlet:javax.servlet-api`.

Patch-level caveat: the table lists versions managed by 3.1.12 and the Java 21 upper bound is documented on the 3.1.12 pages. Patches 3.1.0 through 3.1.11 manage older Framework, Tomcat, Jackson and Micrometer releases, so read the `spring-boot-dependencies` file of the resolved patch before citing an exact managed version.
