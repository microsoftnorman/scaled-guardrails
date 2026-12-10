---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.0.13 line (3.0.x): rules

Apply only to modules whose resolved Spring Boot version is 3.0.0 through 3.0.x; ignore it for every other version. The shared standards in `spring-boot-standards.instructions.md` also apply.
Last verified: 2026-12-10 against Spring Boot 3.0.13.
Primary sources: [3.0 migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide), [3.0 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Release-Notes), [3.0.13 reference](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/).

## Namespace and dependencies

- **SB3-NS-1:** Import `jakarta.servlet`, `jakarta.persistence`, `jakarta.validation`, `jakarta.annotation` and `jakarta.transaction`. Boot 3.0 builds on Jakarta EE 10, so the `javax.*` Jakarta EE packages no longer resolve. Flag `javax.servlet`, `javax.persistence`, `javax.validation` and `javax.transaction` imports; `javax.sql` and `javax.crypto` stay valid. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#jakarta-ee)
- **SB3-NS-2:** Depend on `jakarta.servlet:jakarta.servlet-api`. Flag any direct or transitive `javax.servlet:javax.servlet-api` and exclude it from the dependency that brings it. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#jakarta-ee)
- **SB3-DEP-1:** Use Hibernate under `org.hibernate.orm` (6.1.7.Final is managed). Flag `org.hibernate:hibernate-core`. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates)
- **SB3-DEP-2:** Use Apache HttpClient 5, `org.apache.httpcomponents.client5:httpclient5`. Framework 6.0 dropped HttpClient 4, so `RestTemplate` can fall back to the JDK client without any error. Flag `org.apache.httpcomponents:httpclient`, which other dependencies can bring in transitively. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#apache-httpclient-in-resttemplate)
- **SB3-DEP-3:** Use `com.mysql:mysql-connector-j` for MySQL. Flag `mysql:mysql-connector-java`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#mysql-jdbc-driver)
- **SB3-DEP-4:** With Jetty, set `jakarta-servlet.version` to a Servlet API 5.0 release. Jetty 11 lacks Servlet 6.0 support. Flag a Jetty starter without that override. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#jetty)
- **SB3-DEP-5:** Keep `spring-boot-properties-migrator` out of merged builds. It migrates renamed properties at runtime for the upgrade only. Flag it in a committed `pom.xml` or `build.gradle`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#configuration-properties-migration)
- **SB3-DEP-6:** Declare the Git Commit ID plugin as `io.github.git-commit-id:git-commit-id-maven-plugin`. Flag `pl.project13.maven:git-commit-id-plugin`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#git-commit-id-maven-plugin)

## Auto-configuration and properties

- **SB3-AC-1:** Register auto-configurations only in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`, one class name per line. The `EnableAutoConfiguration` key in `spring.factories` is no longer read. Flag a library module that registers there. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#auto-configuration-files)
- **SB3-CFG-1:** Remove type-level `@ConstructorBinding` from `@ConfigurationProperties` classes and records. Keep it on one constructor only when the class has several. Annotate a constructor that injects beans with `@Autowired` so it is not used for property binding. Flag type-level use. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#constructingbinding-no-longer-needed-at-the-type-level)
- **SB3-CFG-2:** Use `spring.data.redis.*` for Redis and `spring.cassandra.*` for Cassandra. Flag `spring.redis.*` and `spring.data.cassandra.*`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#changes-to-data-properties)
- **SB3-CFG-3:** Use `server.max-http-request-header-size`. Flag the deprecated `server.max-http-header-size`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#servermax-http-header-size)
- **SB3-CFG-4:** Remove `spring.jpa.hibernate.use-new-id-generator-mappings`. The property no longer exists. Flag it. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#hibernate-61)
- **SB3-CFG-5:** Do not set `spring.session.store-type`. Boot picks the `SessionRepository` by a fixed order; define a `SessionRepository` bean to override it. Flag the property. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#spring-session-store-type)
- **SB3-CFG-6:** Configure SAML2 relying parties under `spring.security.saml2.relyingparty.registration.<id>.asserting-party`. Flag `identity-provider` keys. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#saml2-relying-party-configuration)
- **SB3-CFG-7:** Set `spring.batch.job.name` when the context holds several Batch jobs, and drop `@EnableBatchProcessing` when it only enabled Boot's Batch auto-configuration. Boot runs a single job on startup. Flag a multi-job context without the property. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#spring-batch-changes)

```java
@ConfigurationProperties("app.client")
public record ClientProperties(String baseUrl, Duration timeout) {}
```

## Web

- **SB3-WEB-1:** Map every URL explicitly. Trailing-slash matching defaults to false, so `GET /greeting/` returns 404 for a handler mapped to `/greeting`. Map both paths or redirect at the proxy. Flag code that re-enables the deprecated option. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#spring-mvc-and-webflux-url-matching-changes)
- **SB3-WEB-2:** Return RFC 7807 `ProblemDetail` for new error contracts: set `spring.mvc.problemdetails.enabled=true` (`spring.webflux.problemdetails.enabled` on WebFlux) or extend `ResponseEntityExceptionHandler` in a `@ControllerAdvice`. Flag hand-built error maps on new endpoints. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/web.html#web.servlet.spring-mvc.error-handling)
- **SB3-WEB-5:** Move `SmartLifecycle` beans that join graceful shutdown to the new phases: shutdown begins at `DEFAULT_PHASE - 2048` and the web server stops at `DEFAULT_PHASE - 1024`. Flag hard-coded phases copied from the earlier numbering. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#updated-phases-for-graceful-shutdown)

## Security

- **SB3-SEC-1:** Configure security with `SecurityFilterChain` beans. Spring Security 6.0 removed `WebSecurityConfigurerAdapter`. Flag any class extending it. [source](https://github.com/spring-projects/spring-security/blob/6.0.8/docs/modules/ROOT/pages/whats-new.adoc)
- **SB3-SEC-2:** Use `authorizeHttpRequests` and `requestMatchers`. Security 6.0 removed `antMatchers`, `mvcMatchers` and `regexMatchers`, and `authorizeHttpRequests` replaces `authorizeRequests`. Flag all four. [source](https://github.com/spring-projects/spring-security/blob/6.0.8/docs/modules/ROOT/pages/servlet/authorization/authorize-http-requests.adoc)
- **SB3-SEC-3:** Keep authorization active for every dispatch type, including error and forward dispatches. Boot registers the Security filter for all of them. Flag `spring.security.filter.dispatcher-types` overrides that lack a documented reason. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#dispatch-types)

```java
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    http.authorizeHttpRequests(a -> a
        .requestMatchers("/actuator/health/**").permitAll()
        .anyRequest().authenticated());
    return http.build();
}
```

## Observability and Actuator

- **SB3-OBS-1:** Customize HTTP server metrics with a `ServerRequestObservationConvention` (extend `DefaultServerRequestObservationConvention`) or an `ObservationFilter`. The 2.x instrumentation filters and `*TagsProvider`/`*TagContributor` types are deprecated. Flag new tag providers and contributors. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#tag-providers-and-contributors-migration)
- **SB3-OBS-2:** Set export properties as `management.<product>.metrics.export.*`, for example `management.prometheus.metrics.export.enabled`. Flag `management.metrics.export.<product>`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#actuator-metrics-export-properties)
- **SB3-OBS-3:** Keep `management.endpoint.env.show-values` and `management.endpoint.configprops.show-values` at `NEVER` or `WHEN_AUTHORIZED`. Values are masked by default. Flag `ALWAYS` outside local profiles. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/actuator.html#actuator.endpoints.sanitization)
- **SB3-OBS-4:** Use the `httpexchanges` endpoint with an `HttpExchangeRepository` bean. Flag `httptrace` and `HttpTraceRepository`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#httptrace-endpoint-renamed-to-httpexchanges)
- **SB3-OBS-5:** List JMX endpoints with `management.endpoints.jmx.exposure.include`. Only `health` is exposed over JMX by default. Flag code that assumes other endpoints appear in JMX. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#jmx-endpoint-exposure)

## Removed, renamed and deprecated in this line

- Image banners and `YamlJsonParser` are removed.
- Log timestamps use ISO-8601; restore the old pattern with `logging.pattern.dateformat` when parsers depend on it.
- Actuator endpoints use an isolated `ObjectMapper`; `management.endpoints.jackson.isolated-object-mapper=false` restores the application mapper.
- Flapdoodle embedded MongoDB auto-configuration and the Elasticsearch high-level REST client are removed.
- Maven `spring-boot:run` and `spring-boot:start` no longer accept `fork`.
- Gradle Boot tasks use `Property` types (read values with `.get()`) and resolve the main class from the main source set output.
- `ClientHttpRequestFactorySupplier` is deprecated for `ClientHttpRequestFactories`.

## New in this line

- Micrometer Observation: an auto-configured `ObservationRegistry`, `ObservationRegistryCustomizer` and `@AutoConfigureObservability` for tests.
- Micrometer Tracing with `management.tracing.*`, OTLP metrics export and Prometheus exemplars.
- GraalVM native image and AOT processing with Native Build Tools.
- `@SpringBootTest(useMainMethod = ...)` and `ValidationConfigurationCustomizer`.

## Review checklist

- No `javax.*` Jakarta EE imports or `javax.servlet-api` artifacts.
- No `WebSecurityConfigurerAdapter`, `antMatchers`, `mvcMatchers` or `authorizeRequests`.
- Auto-configurations are listed in `AutoConfiguration.imports`.
- No type-level `@ConstructorBinding`.
- No `spring.redis.*`, `management.metrics.export.<product>.*`, `server.max-http-header-size` or `spring.session.store-type`.
- HttpClient 5 coordinates, `mysql-connector-j` and the new Git Commit ID plugin coordinates.
- `show-values` is never `ALWAYS` outside local profiles.
- `spring-boot-properties-migrator` is absent.
