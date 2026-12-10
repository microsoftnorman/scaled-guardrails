---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 2.7.18 line (2.7.x): rules

Apply only to modules whose resolved version is 2.7.0 through 2.7.x; ignore it for every other version.
Last verified: 2026-12-10 against 2.7.18. Primary sources: [2.7.18 reference](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/), [2.7 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.7-Release-Notes), [Spring Security 5.7.11 API](https://docs.spring.io/spring-security/site/docs/5.7.11/api/).

## Namespace and language level

- **SB27-NS-1:** Import `javax.*` for Servlet, JPA, Bean Validation, Annotation and Transaction APIs. Spring Framework 5.3 and Boot 2.7 compile against `javax`, so `jakarta.*` imports fail at runtime or compile time. Flag: `jakarta.servlet`, `jakarta.persistence`, `jakarta.validation` imports. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html)
- **SB27-NS-2:** Add no Jakarta EE 9+ artifacts (packages renamed to `jakarta.*`). The BOM manages the Jakarta EE 8 artifacts `jakarta.servlet-api` 4.0.4, `jakarta.persistence-api` 2.2.3 and `jakarta.validation-api` 2.0.2, which still use `javax` packages. Flag: any `jakarta.*` artifact at version 5 or higher, and `*-jakarta` classifiers. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html)
- **SB27-NS-3:** Write Java at the language level the module compiles with (`java.version`, `maven.compiler.release` or the Gradle toolchain). The line supports Java 8 through 21. Flag: `var`, records, text blocks or switch expressions in a module configured for a lower release. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/getting-started.html)

## Dependencies

- **SB27-DEP-1:** Omit versions for BOM-managed dependencies. The BOM keeps Framework 5.3.31, Security 5.7.11 and the managed libraries mutually compatible. Flag: explicit `<version>` on a starter, Jackson, Hibernate, Tomcat or Micrometer artifact without a security-fix comment. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html)
- **SB27-DEP-2:** Keep every `spring-boot-*` artifact on one 2.7.x version and add no Framework 6, Security 6 or Boot 3 artifact. Flag: mixed Boot versions in the resolved tree. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/getting-started.html)

## Auto-configuration

- **SB27-AC-1:** Annotate new auto-configuration classes with `@AutoConfiguration` and list them in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`, one class name per line. Registration through the `EnableAutoConfiguration` key of `spring.factories` is deprecated in 2.7 and still honored. Flag: new `EnableAutoConfiguration` entries; Shade or Shadow builds without an appending transformer for the `.imports` file. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.7-Release-Notes)
- **SB27-AC-2:** Disable unwanted auto-configuration with `exclude` or `excludeName` on `@SpringBootApplication` or with `spring.autoconfigure.exclude`. Flag: copied framework classes that replace auto-configuration. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/using.html)

## Configuration

- **SB27-CFG-1:** Import extra configuration with `spring.config.import`, prefixing optional sources with `optional:`. Use `spring.config.activate.on-profile` for profile-specific YAML documents; `spring.profiles.active` and `spring.profiles.include` are not allowed inside them. Flag: `spring.profiles:` document selectors. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-Config-Data-Migration-Guide)
- **SB27-CFG-2:** Bind grouped settings with `@ConfigurationProperties`, register them with `@EnableConfigurationProperties` or `@ConfigurationPropertiesScan`, and put `@ConstructorBinding` (package `org.springframework.boot.context.properties`) on the class or its constructor for immutable holders. Add `@Validated` with `javax.validation` constraints. Constructor binding does not apply to beans created by `@Component`, `@Bean` or `@Import`. Flag: `@Value` for related keys; `@ConstructorBinding` combined with `@Component`. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html)

```java
@ConstructorBinding
@ConfigurationProperties("app.mail")
@Validated
public class MailProperties {
    private final String host;
    public MailProperties(@NotBlank String host) { this.host = host; }
    public String getHost() { return host; }
}
```

- **SB27-CFG-3:** Write property keys in kebab-case in files and upper-case with underscores in environment variables. Relaxed binding maps both onto the same property. Flag: camelCase keys in new `application*.properties`. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html)
- **SB27-CFG-4:** Initialize schemas and data with `spring.sql.init.*` (`mode`, `schema-locations`, `data-locations`). `data.sql` runs before Hibernate, so set `spring.jpa.defer-datasource-initialization=true` when it depends on entity-generated tables. Use Flyway or Liquibase for production schemas and set `spring.jpa.hibernate.ddl-auto` to `none` or `validate` there. Flag: `spring.datasource.initialization-mode`; `ddl-auto=update` in production profiles. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.5-Release-Notes)
- **SB27-CFG-5:** Break circular bean dependencies. Boot 2.6 prohibits them by default, and `spring.main.allow-circular-references=true` hides the design defect. Flag: that property set to `true`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.6-Release-Notes)

## Web

- **SB27-WEB-1:** Rely on the `PathPatternParser` MVC matching default (since 2.6). Set `spring.mvc.pathmatch.matching-strategy=ant-path-matcher` only for a dependency that needs `AntPathMatcher`, with a comment naming it. Flag: the property set without a comment. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.6-Release-Notes)
- **SB27-WEB-2:** Set `spring.jpa.open-in-view=false`. The default is `true` and registers `OpenEntityManagerInViewInterceptor`, which keeps a session open through view rendering. Flag: a JPA module without an explicit value. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/data.html)
- **SB27-WEB-3:** Enable `server.shutdown=graceful` and set `spring.lifecycle.timeout-per-shutdown-phase` for servers behind a load balancer. Flag: long-running request handlers with the default immediate shutdown. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/web.html)

## Security

- **SB27-SEC-1:** Declare a `SecurityFilterChain` bean. `WebSecurityConfigurerAdapter` is deprecated since Spring Security 5.7. Adding the bean switches off Boot's default web security. Flag: `extends WebSecurityConfigurerAdapter`. [source](https://docs.spring.io/spring-security/site/docs/5.7.11/api/org/springframework/security/config/annotation/web/configuration/WebSecurityConfigurerAdapter.html)
- **SB27-SEC-2:** Match request paths with `antMatchers` or `mvcMatchers`. Spring Security 5.7 offers `requestMatchers(RequestMatcher...)` only; the string-pattern overload arrives with a later Security line. Flag: `requestMatchers("/path")` with a String. [source](https://docs.spring.io/spring-security/site/docs/5.7.11/api/org/springframework/security/config/annotation/web/AbstractRequestMatcherRegistry.html)

```java
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    http.authorizeHttpRequests(a -> a.antMatchers("/public/**").permitAll().anyRequest().authenticated());
    return http.build();
}
```

- **SB27-SEC-3:** Exclude static resources with a `WebSecurityCustomizer` bean. Flag: `web.ignoring()` inside an adapter. [source](https://docs.spring.io/spring-security/site/docs/5.7.11/api/org/springframework/security/config/annotation/web/configuration/WebSecurityCustomizer.html)
- **SB27-SEC-4:** Secure actuator endpoints in the application's own `SecurityFilterChain` with `EndpointRequest.toAnyEndpoint()` (package `org.springframework.boot.actuate.autoconfigure.security.servlet`). Boot secures all endpoints except `/health` only while no `SecurityFilterChain` bean exists. Flag: a custom chain that never mentions `EndpointRequest`. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/actuator.html)

## Observability

- **SB27-OBS-1:** Record metrics through the injected Micrometer `MeterRegistry` (Micrometer 1.9). The Observation API arrives with Micrometer 1.10. Flag: `ObservationRegistry`, `@Observed`. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html)
- **SB27-OBS-2:** Trace with Spring Cloud Sleuth 3.1 (`spring-cloud-starter-sleuth`) from the Spring Cloud 2021.0.x BOM. Flag: `micrometer-tracing` artifacts. [source](https://docs.spring.io/spring-cloud-sleuth/docs/3.1.x/reference/html/getting-started.html)
- **SB27-OBS-3:** Expose web actuator endpoints through an explicit `management.endpoints.web.exposure.include` list; only `health` is exposed by default. Configure exporters under `management.metrics.export.<product>.*`. Use `management.endpoint.health.probes.enabled=true` for the liveness and readiness groups. Flag: `include: "*"` outside a firewalled deployment. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/actuator.html)

## Removed, renamed and deprecated in this line

| Old | Replacement | Since |
|---|---|---|
| `WebSecurityConfigurerAdapter` | `SecurityFilterChain` bean | Security 5.7 |
| `EnableAutoConfiguration` in `spring.factories` | `AutoConfiguration.imports` | 2.7 |
| `spring.datasource.initialization-mode` | `spring.sql.init.mode` | 2.5 |
| `spring.profiles` in a document | `spring.config.activate.on-profile` | 2.4 |
| `JpaRepository.getOne` | `getById` | 2.5 |
| `junit-vintage-engine` in the test starter | explicit dependency | 2.4 |
| Logback rolling properties | `logging.logback.rollingpolicy.*` | 2.4 |
| `spring.webflux.session` | `server.reactive.session` | 2.6 |

## New in this line

- 2.7.0: `@AutoConfiguration` and the `.imports` file; `@SpringBootTest` `properties` and `@TestPropertySource` outrank the command line; `spring-boot-starter-graphql`; Flyway 8.5; H2 2.1.
- 2.7.8: `com.mysql:mysql-connector-j` managed.

## Review checklist

- Resolved version is 2.7.x and imports use `javax.*`.
- No `WebSecurityConfigurerAdapter`; no String `requestMatchers`.
- New auto-configuration uses the `.imports` file.
- No Boot 3-only API (see the framework-first file for the list).
