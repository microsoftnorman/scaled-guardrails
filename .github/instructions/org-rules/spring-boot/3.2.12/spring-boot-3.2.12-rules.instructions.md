---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.2.12 line (3.2.x): rules

Apply only to modules whose resolved Spring Boot version is 3.2.0 through 3.2.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.2.12 (Spring Framework 6.1.15, Spring Security 6.2.8).
Primary sources: [3.2.12 reference][feat32], [3.2 release notes][notes32], [Boot 3.0 migration guide][mig30]. Link labels resolve at the end of the file.

## Namespace and dependencies

- **SB3-NS-1:** Import `jakarta.servlet`, `jakarta.persistence`, `jakarta.validation`, `jakarta.annotation` and `jakarta.transaction`. Boot 3 moved these APIs from `javax` to `jakarta`. Flag any `javax.*` import of them; `javax.sql` and `javax.crypto` stay valid. [source][mig30]
- **SB3-NS-2:** Depend on `jakarta.servlet:jakarta.servlet-api` only. Flag `javax.servlet:javax.servlet-api`, direct or transitive, and exclude it from the offending dependency. [source][mig30]
- **SB3-DEP-1:** Use `org.hibernate.orm` coordinates (managed 6.4.10.Final). Flag `org.hibernate:hibernate-core`. [source][mig30]
- **SB3-DEP-2:** Use `org.apache.httpcomponents.client5:httpclient5`. `RestTemplate` falls back to the JDK client when only HttpClient 4 is present. Flag `org.apache.httpcomponents:httpclient`. [source][mig30]
- **SB3-DEP-3:** Build on Java 17 through 23 with Maven 3.6.3+ or Gradle 7.5+/8.x. Flag `java.version`, `release` or toolchain values below 17 or above 23. [source][sys32]
- **SB3-DEP-4:** Compile with `-parameters`. Framework 6.1 removed `LocalVariableTableParameterNameDiscoverer`, so constructor binding, `@PreAuthorize` SpEL and `@SpyBean` on `@Cacheable` methods need parameter names. The Boot parent and plugins set the flag. Flag compiler-argument overrides that drop it. [Boot][notes32], [Framework][fw61], [Security][sec62mig]
- **SB3-DEP-6:** Extract layers with `java -Djarmode=layertools -jar app.jar extract` and keep the launch script disabled for layered jars. [source][ci32]

## Auto-configuration and properties

- **SB3-AC-1:** Register auto-configurations only in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`. Flag an `EnableAutoConfiguration` key in `spring.factories`. [source][mig30]
- **SB3-CFG-1:** Remove type-level `@ConstructorBinding` from `@ConfigurationProperties` classes and records. Use it on a constructor only to choose among several. [source][mig30], [docs][feat32]
- **SB3-CFG-2:** Use `spring.data.redis.*` and `spring.cassandra.*`. Flag `spring.redis.*` and `spring.data.cassandra.*`. [source][mig30]
- **SB3-CFG-3:** Use `server.max-http-request-header-size`. Flag `server.max-http-header-size`. [source][mig30]
- **SB3-CFG-4:** Remove `spring.jpa.hibernate.use-new-id-generator-mappings`; Hibernate dropped the old mappings. [source][mig30]
- **SB3-CFG-5:** Put `@Validated` and jakarta constraints on `@ConfigurationProperties` types. Boot validates only annotated classes. Flag required properties without constraints. [source][feat32]
- **SB3-CFG-6:** Import files with `spring.config.import` (prefix `optional:` when a file may be absent) and select documents with `spring.config.activate.on-profile`. Flag `spring.profiles.active` inside profile-specific files. [source][feat32]

## Web

- **SB3-WEB-1:** Map both `/x` and `/x/` explicitly when both must work; trailing-slash matching is off. [source][mig30]
- **SB3-WEB-2:** Return RFC 7807 `ProblemDetail` from error handlers. `spring.mvc.problemdetails.enabled=true` enables it for MVC defaults. [source][web32]
- **SB3-WEB-3:** Build blocking clients from the injected `RestClient.Builder` and reactive clients from `WebClient.Builder`. Flag `RestClient.create()` and `new RestTemplate()` in new code. [source][io32]
- **SB3-WEB-4:** Enable virtual threads only on Java 21+ with `spring.threads.virtual.enabled=true`. The auto-configured executor and scheduler become `SimpleAsyncTaskExecutor` and `SimpleAsyncTaskScheduler`. Add `spring.main.keep-alive=true` when no non-daemon thread remains. [source][notes32], [docs][feat32]
- **SB3-WEB-5:** Set `server.shutdown=graceful` and `spring.lifecycle.timeout-per-shutdown-phase`; graceful shutdown is opt-in. Flag HTTP services without it. [source][web32]

## Data

- **SB3-DATA-1:** Manage schemas with Flyway or Liquibase alone. Flag `schema.sql` or `data.sql` beside a migration tool. [source][how32]
- **SB3-DATA-3:** Query with the auto-configured `JdbcClient` (`spring.jdbc.template.*` applies). It is available in `@JdbcTest` and `@DataJpaTest`. [source][notes32], [docs][data32]

## Security

- **SB3-SEC-1:** Declare `SecurityFilterChain` beans. Security 6.0 removed `WebSecurityConfigurerAdapter`. A custom chain replaces the Boot default, actuator rules included. [Security 6.0][sec60], [Boot][web32]
- **SB3-SEC-2:** Use `authorizeHttpRequests` with `requestMatchers`. Flag `authorizeRequests`, `antMatchers`, `mvcMatchers`, `regexMatchers`. [6.2 docs][authz62], [6.0][sec60]
- **SB3-SEC-3:** Keep authorization on every dispatch type, error and forward included. Change `spring.security.filter.dispatcher-types` only with a documented reason. [source][mig30]
- **SB3-SEC-4:** Use the lambda DSL and attach configurers with `.with(...)`; `.apply(...)` is deprecated in Security 6.2. [source][sec62new]
- **SB3-SEC-5:** Use `@EnableMethodSecurity`. Flag `@EnableGlobalMethodSecurity`. [source][msec62]
- **SB3-SEC-6:** Define your own `UserDetailsService` when oauth2-client, oauth2-resource-server or saml2-service-provider is on the classpath and a user store is needed; the auto-configured `InMemoryUserDetailsManager` backs off. 3.2.2 and later keep it when `spring.security.user.name` or `spring.security.user.password` is set. [source][notes32]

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

- **SB3-OBS-1:** Customize tags through Observation conventions (`ServerRequestObservationConvention`) and `ObservationFilter`. The 2.x `*TagsProvider` types are deprecated. [source][mig30], [docs][act32]
- **SB3-OBS-2:** Use `management.<product>.metrics.export.*`, for example `management.prometheus.metrics.export.enabled`. [source][mig30]
- **SB3-OBS-3:** Keep `management.endpoint.env.show-values` and `configprops.show-values` at `NEVER` or `WHEN_AUTHORIZED`. Flag `ALWAYS` outside local profiles. [source][act32]
- **SB3-OBS-4:** Use `httpexchanges`, which needs an `HttpExchangeRepository` bean. Flag `httptrace`. [source][act32]
- **SB3-OBS-5:** List exposed endpoints in `management.endpoints.web.exposure.include`. Flag `*` in production profiles. Enablement uses `management.endpoint.<id>.enabled`. [source][act32]
- **SB3-OBS-6:** Set `management.observations.annotations.enabled=true`, with AspectJ on the classpath, before relying on `@Timed`, `@Counted`, `@MeterTag` or `@NewSpan`. Flag these annotations without it. [docs][act32], [notes][notes32]
- **SB3-OBS-7:** Write custom endpoints with `@Endpoint`, `@ReadOperation` and `@WriteOperation`. Use `@ControllerEndpoint` or `@RestControllerEndpoint` only for endpoints exposed solely through MVC or WebFlux. Compile endpoint code with `-parameters`. [source][act32]
- **SB3-OBS-8:** Set `management.otlp.tracing.endpoint` explicitly; the default was removed and the span exporter exists only when it has a value. [source][notes32]

## Removed, renamed and deprecated in this line

- [ ] `TaskExecutorBuilder` and `TaskSchedulerBuilder` are deprecated in 3.2.0; use `ThreadPoolTaskExecutorBuilder` and `ThreadPoolTaskSchedulerBuilder`. `TaskExecutorCustomizer` and `TaskSchedulerCustomizer` follow the same path. [notes][notes32]
- [ ] `PlatformTransactionManagerCustomizer` is deprecated; use `TransactionManagerCustomizer`.
- [ ] `spring.jms.listener.acknowledge-mode` becomes `spring.jms.listener.session.acknowledge-mode`; `spring.jms.listener.concurrency` becomes `spring.jms.listener.min-concurrency`.
- [ ] OkHttp 3 support and InfluxDB support are deprecated. Request-buffering settings in `ClientHttpRequestFactorySettings` and `RestTemplateBuilder` have no effect.
- [ ] Jetty 11 is no longer supported; Jetty 12 serves Servlet 6.0. H2 2.2 can require a data migration from older H2 files.
- [ ] The nested-jar launcher classes moved to `org.springframework.boot.loader.launch.*` (for example `JarLauncher`).
- [ ] Log lines include `spring.application.name`; set `logging.include-application-name=false` for the old format.

## New in this line (all 3.2.0)

- `RestClient.Builder` bean with `RestClientCustomizer` and `RestClientSsl`. [notes][notes32], [docs][io32]
- Auto-configured `JdbcClient`. [notes][notes32]
- Virtual threads (`spring.threads.virtual.enabled`), `@ConditionalOnThreading`, executor builders for simple and pooled executors. [notes][notes32]
- SSL bundle reloading with `reload-on-update`, initial CRaC support, Pulsar auto-configuration, Awaitility in `spring-boot-starter-test`, the `testAndDevelopmentOnly` Gradle configuration. [notes][notes32]

## Review checklist

- [ ] No `javax.*` Jakarta imports, `javax.servlet-api` or `hibernate-core` coordinates.
- [ ] Java 17-23, `-parameters` intact, Boot-managed versions unpinned.
- [ ] No `WebSecurityConfigurerAdapter`, `antMatchers`, `authorizeRequests`, `.apply(`.
- [ ] No `spring.redis.*`, `spring.data.cassandra.*`, `server.max-http-header-size`.
- [ ] No `management.metrics.export.*`, `httptrace`, `show-values=ALWAYS`, production `include=*`.
- [ ] Observation annotations come with `management.observations.annotations.enabled=true`.
- [ ] No `schema.sql` beside a migration tool; no `TaskExecutorBuilder` in new code.

[mig30]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide
[notes32]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.2-Release-Notes
[sys32]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/getting-started.html
[feat32]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/features.html
[web32]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/web.html
[data32]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/data.html
[io32]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/io.html
[act32]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/actuator.html
[how32]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/howto.html
[ci32]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/container-images.html
[fw61]: https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-6.1-Release-Notes
[sec62mig]: https://raw.githubusercontent.com/spring-projects/spring-security/6.2.x/docs/modules/ROOT/pages/migration/authorization.adoc
[sec62new]: https://raw.githubusercontent.com/spring-projects/spring-security/6.2.x/docs/modules/ROOT/pages/whats-new.adoc
[sec60]: https://raw.githubusercontent.com/spring-projects/spring-security/6.0.x/docs/modules/ROOT/pages/whats-new.adoc
[authz62]: https://raw.githubusercontent.com/spring-projects/spring-security/6.2.x/docs/modules/ROOT/pages/servlet/authorization/authorize-http-requests.adoc
[msec62]: https://raw.githubusercontent.com/spring-projects/spring-security/6.2.x/docs/modules/ROOT/pages/servlet/authorization/method-security.adoc
