---
applyTo: "**/pom.xml,**/*.gradle,**/*.gradle.kts,**/gradle.properties,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 2.7.18 line (2.7.x): platform

Apply only to modules whose resolved version is 2.7.0 through 2.7.x; ignore it for every other version.
Last verified: 2026-12-10 against 2.7.18, the latest open-source patch of the line.
Primary sources: [system requirements](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/getting-started.html), [dependency versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html), [2.7 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.7-Release-Notes).

## Baseline

| Item | Requirement on 2.7.18 | Source |
|---|---|---|
| Java | 8 minimum; compatible up to and including 21 | [requirements](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/getting-started.html) |
| Spring Framework | 5.3.31 (5.3.31+ required) | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |
| Spring Security | 5.7.11 | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |
| Spring Data | release train 2021.2 (managed as 2.7.18) | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |
| Namespace | `javax.*` (Servlet 4.0, JPA 2.2, Bean Validation 2.0) | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |
| Maven | 3.5 or later | [requirements](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/getting-started.html) |
| Gradle | 6.8.x, 6.9.x, 7.x or 8.x | [Gradle plugin](https://docs.spring.io/spring-boot/docs/2.7.18/gradle-plugin/reference/htmlsingle/) |
| Servlet containers | Tomcat 9.0, Jetty 9.4 or 10.0, Undertow 2.0 (managed `undertow-core` 2.2.28.Final) | [requirements](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/getting-started.html) |
| Hibernate / Validator | 5.6.15.Final / 6.2.5.Final | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |
| Jackson | 2.13.5 | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |
| Micrometer | 1.9.17 | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |
| Tomcat embedded | 9.0.83 | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |
| Kotlin | 1.6.21 | [versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html) |

The 2.7 release notes list no change to the minimum requirements relative to 2.6.

## Support status

Open-source support for Spring Boot 2.7.x ended on 2023-06-30; commercial support runs until 2029-06-30. The latest open-source patch is 2.7.18. Spring Framework 5.3.x open-source support ended on 2024-08-31 and Spring Security 5.7.x on 2023-06-30. Dates come from the Spring project generations API ([Boot](https://api.spring.io/projects/spring-boot/generations), [Framework](https://api.spring.io/projects/spring-framework/generations), [Security](https://api.spring.io/projects/spring-security/generations)), read on 2026-12-10. Report an unpatched vulnerability in this line as a reason to plan a supported upgrade or a commercial subscription.

## Version checks

1. Resolve the Boot version from the parent, an imported `spring-boot-dependencies` BOM, the `org.springframework.boot` Gradle plugin and the `io.spring.dependency-management` plugin. Record each separately.
2. With Maven run `./mvnw help:evaluate -Dexpression=spring-boot.version -q -DforceStdout`; with Gradle run `./gradlew dependencyInsight --dependency spring-boot --configuration runtimeClasspath`.
3. Confirm every `spring-boot-*` artifact resolves to the same 2.7.x version.
4. Manage Framework, Security, Data, Hibernate, Jackson, Tomcat and Micrometer through the BOM. Override with the documented property only for a security fix, for example `<jackson-bom.version>`, `<tomcat.version>` or `ext['hibernate.version']`. The reference documentation advises against overriding the Spring Framework version.
5. Use `spring-boot-starter-parent` or import `spring-boot-dependencies`; apply the Gradle plugin `org.springframework.boot` with `io.spring.dependency-management` or a native `platform(...)` import.

```xml
<!-- Correct -->
<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>2.7.18</version>
</parent>
```

```groovy
// Correct: Gradle with the dependency-management plugin
plugins {
  id 'org.springframework.boot' version '2.7.18'
  id 'io.spring.dependency-management' version '1.0.15.RELEASE'
}
```

## Patch-level notes

- This file was verified against 2.7.18. A module on an earlier 2.7.x patch has the same rules unless a rule names a patch.
- The MySQL driver coordinate `com.mysql:mysql-connector-j` applies from 2.7.8 onward.
- Keep upgrades separate from routine fixes. Read upgrade guidance only for an explicit migration request.
