---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.0.13 line (3.0.x): platform

Apply only to modules whose resolved Spring Boot version is 3.0.0 through 3.0.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.0.13 (Spring Framework 6.0.x, Jakarta EE 10).
Primary sources: [system requirements](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/getting-started.html#getting-started.system-requirements), [dependency versions](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates), [3.0 migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide), [3.0 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Release-Notes).

## Baseline

| Item | Requirement | Source |
|---|---|---|
| Java | 17 minimum; compatible up to and including 21 | [system requirements](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/getting-started.html#getting-started.system-requirements) |
| Spring Framework | 6.0.14 or above; the BOM manages 6.0.14 | [system requirements](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/getting-started.html#getting-started.system-requirements) |
| Namespace | Jakarta EE 10 (`jakarta.*`). Managed: Servlet 6.0.0, Persistence 3.1.0, Validation 3.0.2, Transaction 2.0.1, Annotation 2.1.1 | [migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#jakarta-ee), [dependency versions](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates) |
| Servlet containers | Tomcat 10.1 (Servlet 6.0), Jetty 11.0 (Servlet 5.0), Undertow 2.3 (Servlet 6.0). A WAR deploys to any Servlet 5.0+ container | [servlet containers](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/getting-started.html#getting-started.system-requirements.servlet-containers) |
| Maven | 3.5 or later | [system requirements](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/getting-started.html#getting-started.system-requirements) |
| Gradle | 7.x (7.5 or later) or 8.x; the plugin supports the configuration cache | [Gradle plugin](https://docs.spring.io/spring-boot/docs/3.0.13/gradle-plugin/reference/htmlsingle/) |
| Security, Data | Spring Security 6.0.8; Spring Data 2022.0 train (JPA, JDBC, Commons 3.0.12) | [dependency versions](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates) |
| Persistence | Hibernate ORM 6.1.7.Final (`org.hibernate.orm`), Hibernate Validator 8.0.1.Final | same |
| Jackson, Micrometer | Jackson 2.14.3; Micrometer 1.10.13; Micrometer Tracing 1.0.12 | same |
| Test libraries | JUnit Jupiter 5.9.3, Mockito 4.8.1, AssertJ 3.23.1 | same |
| Kotlin, GraalVM | Kotlin 1.7.22 managed; GraalVM Community 22.3 with Native Build Tools 0.9.28 | same, [system requirements](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/getting-started.html#getting-started.system-requirements.graal) |
| Maven plugin | `spring-boot-maven-plugin` defaults to Java 17 as the compiler level | [Maven plugin](https://docs.spring.io/spring-boot/docs/3.0.13/maven-plugin/reference/htmlsingle/) |

## Support status

The Spring Boot generations data behind [spring.io/projects/spring-boot](https://api.spring.io/projects/spring-boot/generations) lists line 3.0.x with initial release 2022-11-30, open-source support end 2023-12-31 and commercial support end 2024-12-31. The latest open-source patch is 3.0.13 and the latest commercial patch is 3.0.20. [Spring Framework 6.0.x](https://api.spring.io/projects/spring-framework/generations) open-source support ended 2024-06-30. These dates were read on 2026-12-10; the line is past end of support. Keep any upgrade in its own change and plan the move to a supported line.

## Version checks

Confirm the module is on this line before applying any other 3.0.13 file:

- Maven: read `<parent>` `spring-boot-starter-parent` `<version>` in the module `pom.xml`, or the `spring-boot-dependencies` import in `<dependencyManagement>`. Resolve `${spring-boot.version}` and every property that feeds it.
- Gradle: read the `org.springframework.boot` plugin version in `build.gradle(.kts)`, `settings.gradle(.kts)` `pluginManagement`, `gradle.properties` or `*.versions.toml`. Check `io.spring.dependency-management` or a Boot BOM platform for the same version.
- Verify on the resolved classpath: `./mvnw dependency:tree -Dincludes=org.springframework.boot:spring-boot` or `./gradlew dependencyInsight --dependency spring-boot`. The result must be 3.0.x with `spring-core` 6.0.x.
- Stop when the Boot plugin and the BOM disagree, or when a build still resolves `javax.servlet:javax.servlet-api`.

Patch-level caveat: the table lists versions managed by 3.0.13 and the Java 21 upper bound is documented on the 3.0.13 pages. Patches 3.0.0 through 3.0.12 manage older Framework, Tomcat, Jackson and Micrometer releases, so read the `spring-boot-dependencies` file of the resolved patch before citing an exact managed version.
