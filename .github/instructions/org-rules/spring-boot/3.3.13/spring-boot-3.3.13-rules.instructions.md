---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.3.13 line (3.3.x): rules

Apply only to modules whose resolved Spring Boot version is 3.3.0 through 3.3.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.3.13 (Spring Framework 6.1.21, Spring Security 6.3.10).
Primary sources: [3.3 reference](https://docs.spring.io/spring-boot/3.3/reference/), [3.3 release notes][notes33], [Boot 3.0 migration guide][mig30]. Link labels resolve at the end of the file.

## Namespace and dependencies

- **SB3-NS-1:** Import `jakarta.servlet`, `jakarta.persistence`, `jakarta.validation`, `jakarta.annotation` and `jakarta.transaction`. Boot 3 moved these APIs from `javax` to `jakarta`. Flag any `javax.*` import of them; `javax.sql` and `javax.crypto` stay valid. [source][mig30]
- **SB3-NS-2:** Depend on `jakarta.servlet:jakarta.servlet-api` only. Flag `javax.servlet:javax.servlet-api`, direct or transitive, and exclude it from the offending dependency. [source][mig30]
- **SB3-DEP-1:** Use `org.hibernate.orm` coordinates (managed 6.5.3.Final). Flag `org.hibernate:hibernate-core`. [source][mig30]
- **SB3-DEP-2:** Use `org.apache.httpcomponents.client5:httpclient5`. `RestTemplate` falls back to the JDK client when only HttpClient 4 is present. Flag `org.apache.httpcomponents:httpclient`. [source][mig30]
- **SB3-DEP-3:** Build on Java 17 through 23 with Maven 3.6.3+ or Gradle 7.5+/8.x. Flag `java.version`, `release` or toolchain values below 17 or above 23. [source][sys33]
- **SB3-DEP-4:** Compile with `-parameters`. Framework 6.1 removed `LocalVariableTableParameterNameDiscoverer`, so parameter names in `@PreAuthorize` SpEL and bindings need the flag. The Boot parent and Gradle plugin set it. Flag compiler-argument overrides that drop it. [Framework][fw61], [Security][sec62mig]
- **SB3-DEP-5:** Extract layers with `java -Djarmode=tools -jar app.jar extract` or `list-layers`. Flag `-Djarmode=layertools` and `layers.enabled`. [source][notes33], [docs][eff33]

## Auto-configuration and properties

- **SB3-AC-1:** Register auto-configurations only in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`. Flag an `EnableAutoConfiguration` key in `spring.factories`. [source][mig30]
- **SB3-CFG-1:** Remove type-level `@ConstructorBinding` from `@ConfigurationProperties` classes and records. Use it on a constructor only to choose among several. [source][mig30]
- **SB3-CFG-2:** Use `spring.data.redis.*` and `spring.cassandra.*`. Flag `spring.redis.*` and `spring.data.cassandra.*`. [source][mig30]
- **SB3-CFG-3:** Use `server.max-http-request-header-size`. Flag `server.max-http-header-size`. [source][mig30]
- **SB3-CFG-4:** Remove `spring.jpa.hibernate.use-new-id-generator-mappings`; Hibernate dropped the old mappings. [source][mig30]
- **SB3-CFG-5:** Put `@Validated` and jakarta constraints on `@ConfigurationProperties` types. Boot validates only annotated classes. Flag required properties without constraints. [source][cfg33]
- **SB3-CFG-6:** Import files with `spring.config.import` (prefix `optional:` when a file may be absent) and select documents with `spring.config.activate.on-profile`. Flag `spring.profiles.active` inside profile-specific files. [profiles](https://docs.spring.io/spring-boot/3.3/reference/features/profiles.html), [config][cfg33]

## Web

- **SB3-WEB-1:** Map both `/x` and `/x/` explicitly when both must work; trailing-slash matching is off. [source][mig30]
- **SB3-WEB-2:** Return RFC 7807 `ProblemDetail` from error handlers. `spring.mvc.problemdetails.enabled=true` enables it for MVC defaults. [source](https://docs.spring.io/spring-boot/3.3/reference/web/servlet.html)
- **SB3-WEB-3:** Build blocking clients from the injected `RestClient.Builder` and reactive clients from `WebClient.Builder`. Flag `RestClient.create()` and `new RestTemplate()` in new code. [source](https://docs.spring.io/spring-boot/3.3/reference/io/rest-client.html)
- **SB3-WEB-4:** Enable virtual threads only on Java 21+ with `spring.threads.virtual.enabled=true`. The auto-configured executor and scheduler become `SimpleAsyncTaskExecutor` and `SimpleAsyncTaskScheduler`. [source][task33]
- **SB3-WEB-5:** Set `server.shutdown=graceful` and `spring.lifecycle.timeout-per-shutdown-phase`; graceful shutdown is opt-in. Flag HTTP services without it. [source](https://docs.spring.io/spring-boot/3.3/reference/web/graceful-shutdown.html)

## Data

- **SB3-DATA-1:** Manage schemas with Flyway or Liquibase alone. Flag `schema.sql` or `data.sql` beside a migration tool. [source](https://docs.spring.io/spring-boot/3.3/how-to/data-initialization.html)
- **SB3-DATA-2:** Add the database module Flyway 10 needs (for example `org.flywaydb:flyway-database-postgresql`, `org.flywaydb:flyway-mysql`) next to `flyway-core`. [source][notes33]

## Security

- **SB3-SEC-1:** Declare `SecurityFilterChain` beans. Security 6.0 removed `WebSecurityConfigurerAdapter`. A custom chain replaces the Boot default, actuator rules included. [Security 6.0][sec60], [Boot][secboot]
- **SB3-SEC-2:** Use `authorizeHttpRequests` with `requestMatchers`. Flag `authorizeRequests`, `antMatchers`, `mvcMatchers`, `regexMatchers`. Use `MvcRequestMatcher.Builder` when MVC has a servlet path. [source][authz63]
- **SB3-SEC-3:** Keep authorization on every dispatch type, error and forward included. Change `spring.security.filter.dispatcher-types` only with a documented reason. [source][mig30]
- **SB3-SEC-4:** Use the lambda DSL and attach configurers with `.with(...)`; `.apply(...)` is deprecated in Security 6.2. [6.2][sec62new], [6.3][sec63cfg]
- **SB3-SEC-5:** Use `@EnableMethodSecurity`. Flag `@EnableGlobalMethodSecurity`. [source][msec63]

```java
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    http.authorizeHttpRequests(a -> a
            .requestMatchers("/actuator/health/**").permitAll()
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()));
    return http.build();
}
```

## Observability and actuator

- **SB3-OBS-1:** Customize tags through Observation conventions (`ServerRequestObservationConvention`) and `ObservationFilter`. The 2.x `*TagsProvider` types are deprecated. [source][mig30]
- **SB3-OBS-2:** Use `management.<product>.metrics.export.*`, for example `management.prometheus.metrics.export.enabled`. [source][mig30]
- **SB3-OBS-3:** Keep `management.endpoint.env.show-values` and `configprops.show-values` at `NEVER` or `WHEN_AUTHORIZED`. Flag `ALWAYS` outside local profiles. [source][mig30]
- **SB3-OBS-4:** Use `httpexchanges`, which needs an `HttpExchangeRepository` bean. Flag `httptrace`. [source][ep33]
- **SB3-OBS-5:** List exposed endpoints in `management.endpoints.web.exposure.include`. Flag `*` in production profiles. Enablement uses `management.endpoint.<id>.enabled`. [source][ep33]
- **SB3-OBS-6:** Set `management.observations.annotations.enabled=true` before relying on `@Observed`, `@Timed`, `@Counted`, `@MeterTag` or `@NewSpan`. Flag these annotations without it. [source](https://docs.spring.io/spring-boot/3.3/reference/actuator/observability.html)
- **SB3-OBS-7:** Write custom endpoints with `@Endpoint`, `@ReadOperation` and `@WriteOperation`. Flag `@ControllerEndpoint`, `@RestControllerEndpoint` and `@ServletEndpoint`. [source][notes33]

## Removed, renamed and deprecated in this line

- [ ] `@ControllerEndpoint`, `@RestControllerEndpoint`, `@ServletEndpoint`, `-Djarmode=layertools` and `layers.enabled` are deprecated in 3.3.0.
- [ ] Micrometer 1.13: Jersey server metrics need `org.glassfish.jersey.ext:jersey-micrometer`; `JerseyObservationConvention` replaces `JerseyTagsProvider`.
- [ ] Prometheus Client 1.x renames metrics and drops Push Gateway; `micrometer-registry-prometheus-simpleclient` keeps client 0.x.
- [ ] Dropwizard Metrics dependency management is removed; the Cassandra driver is `org.apache.cassandra`; `spring-boot-starter-jetty` omits `jetty-jndi`.
- [ ] `ZipkinHttpClientBuilderCustomizer` replaces the RestTemplate and WebClient builder customizers for Zipkin.
- [ ] Carried over from the previous line: `TaskExecutorBuilder`, `TaskSchedulerBuilder`, `TaskExecutorCustomizer` and `TaskSchedulerCustomizer` are deprecated; use the `ThreadPool*` builders. [notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.2-Release-Notes)

## New in this line (all 3.3.0)

- CDS support through `-Djarmode=tools` and `includeTools`. [docs][eff33]
- `/actuator/sbom` endpoint. [docs](https://docs.spring.io/spring-boot/3.3/api/rest/actuator/sbom.html)
- `@SpanTag`, `management.info.process.enabled`, SNI for embedded server SSL, and more service connections. [notes][notes33]
- A `JwtAuthenticationConverter` configured from `spring.security.oauth2.resourceserver.jwt.authority-prefix`, `principal-claim-name` and `authorities-claim-name`. [notes][notes33]

## Review checklist

- [ ] No `javax.*` Jakarta imports, `javax.servlet-api` or `hibernate-core` coordinates.
- [ ] Java 17-23, `-parameters` intact, Boot-managed versions unpinned.
- [ ] No `WebSecurityConfigurerAdapter`, `antMatchers`, `authorizeRequests`, `.apply(`.
- [ ] No `spring.redis.*`, `spring.data.cassandra.*`, `server.max-http-header-size`.
- [ ] No `management.metrics.export.*`, `httptrace`, `show-values=ALWAYS`, production `include=*`.
- [ ] Observation annotations come with `management.observations.annotations.enabled=true`.
- [ ] Flyway 10 database module present; no `schema.sql` beside a migration tool.
- [ ] Custom actuator endpoints use `@Endpoint`.

[mig30]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide
[notes33]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.3-Release-Notes
[sys33]: https://docs.spring.io/spring-boot/3.3/system-requirements.html
[ep33]: https://docs.spring.io/spring-boot/3.3/reference/actuator/endpoints.html
[eff33]: https://docs.spring.io/spring-boot/3.3/reference/packaging/efficient.html
[cfg33]: https://docs.spring.io/spring-boot/3.3/reference/features/external-config.html
[task33]: https://docs.spring.io/spring-boot/3.3/reference/features/task-execution-and-scheduling.html
[secboot]: https://docs.spring.io/spring-boot/3.3/reference/web/spring-security.html
[fw61]: https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-6.1-Release-Notes
[sec62mig]: https://raw.githubusercontent.com/spring-projects/spring-security/6.2.x/docs/modules/ROOT/pages/migration/authorization.adoc
[sec62new]: https://raw.githubusercontent.com/spring-projects/spring-security/6.2.x/docs/modules/ROOT/pages/whats-new.adoc
[sec60]: https://raw.githubusercontent.com/spring-projects/spring-security/6.0.x/docs/modules/ROOT/pages/whats-new.adoc
[sec63cfg]: https://raw.githubusercontent.com/spring-projects/spring-security/6.3.x/docs/modules/ROOT/pages/migration-7/configuration.adoc
[authz63]: https://raw.githubusercontent.com/spring-projects/spring-security/6.3.x/docs/modules/ROOT/pages/servlet/authorization/authorize-http-requests.adoc
[msec63]: https://raw.githubusercontent.com/spring-projects/spring-security/6.3.x/docs/modules/ROOT/pages/servlet/authorization/method-security.adoc
