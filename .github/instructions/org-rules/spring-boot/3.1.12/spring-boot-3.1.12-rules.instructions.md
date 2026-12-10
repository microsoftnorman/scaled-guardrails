---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.1.12 line (3.1.x): rules

Apply only to modules whose resolved Spring Boot version is 3.1.0 through 3.1.x; ignore it for every other version. The shared standards in `spring-boot-standards.instructions.md` also apply.
Last verified: 2026-12-10 against Spring Boot 3.1.12.
Primary sources: [3.0 migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide), [3.1 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.1-Release-Notes), [3.1.12 reference](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/).

## Namespace and dependencies

- **SB3-NS-1:** Import `jakarta.servlet`, `jakarta.persistence`, `jakarta.validation`, `jakarta.annotation` and `jakarta.transaction`. Boot 3.x builds on Jakarta EE 10. Flag `javax.servlet`, `javax.persistence`, `javax.validation` and `javax.transaction` imports; `javax.sql` and `javax.crypto` stay valid. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#jakarta-ee)
- **SB3-NS-2:** Depend on `jakarta.servlet:jakarta.servlet-api`. Flag any direct or transitive `javax.servlet:javax.servlet-api`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#jakarta-ee)
- **SB3-DEP-1:** Use Hibernate under `org.hibernate.orm` (6.2.25.Final is managed). Flag `org.hibernate:hibernate-core`. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates)
- **SB3-DEP-2:** Use Apache HttpClient 5, `org.apache.httpcomponents.client5:httpclient5` (5.2.3 managed). Framework 6.0 dropped HttpClient 4 and this line no longer manages it. Flag `org.apache.httpcomponents:httpclient`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.1-Release-Notes)
- **SB3-DEP-3:** Use `com.mysql:mysql-connector-j`. Flag `mysql:mysql-connector-java`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#mysql-jdbc-driver)
- **SB3-DEP-4:** With Jetty, set `jakarta-servlet.version` to a Servlet API 5.0 release (for example `5.0.0`); Jetty 11 needs it. Flag a Jetty starter without the override. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/howto.html#howto.webserver.use-another)
- **SB3-DEP-5:** Keep `spring-boot-properties-migrator` out of merged builds. Flag it in a committed `pom.xml` or `build.gradle`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#configuration-properties-migration)
- **SB3-DEP-6:** Declare `io.github.git-commit-id:git-commit-id-maven-plugin` and override its version with `git-commit-id-maven-plugin.version`. Flag `pl.project13.maven:git-commit-id-plugin` and `git-commit-id-plugin.version`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.1-Release-Notes)
- **SB3-DEP-7:** Declare `spring-boot-docker-compose` as `<optional>true</optional>` (Maven) or `developmentOnly` (Gradle). Repackaged archives omit it by default. Flag `compile`, `runtime` or `implementation` scope. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.docker-compose)

## Auto-configuration and properties

- **SB3-AC-1:** Register auto-configurations only in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`. The `EnableAutoConfiguration` key in `spring.factories` is no longer read. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#auto-configuration-files)
- **SB3-CFG-1:** Remove type-level `@ConstructorBinding`. Keep it on one constructor only when the class has several, and annotate a constructor that injects beans with `@Autowired`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#constructingbinding-no-longer-needed-at-the-type-level)
- **SB3-CFG-2:** Use `spring.data.redis.*` and `spring.cassandra.*`. Flag `spring.redis.*` and `spring.data.cassandra.*`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#changes-to-data-properties)
- **SB3-CFG-3:** Use `server.max-http-request-header-size`. Flag the deprecated `server.max-http-header-size`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#servermax-http-header-size)
- **SB3-CFG-4:** Remove `spring.jpa.hibernate.use-new-id-generator-mappings`. The property no longer exists. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#hibernate-61)
- **SB3-CFG-5:** Do not set `spring.session.store-type`; define a `SessionRepository` bean to choose the store. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#spring-session-store-type)
- **SB3-CFG-6:** Use `...saml2.relyingparty.registration.<id>.asserting-party`. Flag `identity-provider` keys. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#saml2-relying-party-configuration)
- **SB3-CFG-7:** Set `spring.batch.job.name` when the context holds several Batch jobs; `@EnableBatchProcessing` is not needed for Boot's Batch auto-configuration. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#spring-batch-changes)
- **SB3-CFG-8:** Configure TLS material as SSL bundles, `spring.ssl.bundle.jks.<name>.*` or `spring.ssl.bundle.pem.<name>.*`, and apply them through the auto-configured `SslBundles` bean, for example `restTemplateBuilder.setSslBundle(sslBundles.getBundle("mybundle"))`. Flag hand-built `KeyStore` and `SSLContext` code and `SslStoreProvider` implementations. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.ssl)
- **SB3-CFG-9:** Fix a health group that names a missing indicator; startup now validates group membership. Flag `management.endpoint.health.validate-group-membership=false`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.1-Release-Notes)

```yaml
spring:
  ssl:
    bundle:
      pem:
        partner:
          truststore:
            certificate: "classpath:server.crt"
```

## Web

- **SB3-WEB-1:** Map every URL explicitly. Trailing-slash matching is off, so `GET /greeting/` returns 404 for a handler mapped to `/greeting`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#spring-mvc-and-webflux-url-matching-changes)
- **SB3-WEB-2:** Return RFC 7807 `ProblemDetail` for new error contracts: `spring.mvc.problemdetails.enabled=true` or `ResponseEntityExceptionHandler` in a `@ControllerAdvice`. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/web.html#web.servlet.spring-mvc.error-handling)
- **SB3-WEB-5:** Move `SmartLifecycle` beans that join graceful shutdown to the new phases: shutdown begins at `DEFAULT_PHASE - 2048`, the web server stops at `DEFAULT_PHASE - 1024`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#updated-phases-for-graceful-shutdown)
- **SB3-WEB-6:** Let `ServletRegistrationBean` and `FilterRegistrationBean` fail startup with `IllegalStateException` when registration fails. Flag `setIgnoreRegistrationFailure(true)`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.1-Release-Notes)

## Security

- **SB3-SEC-1:** Configure security with `SecurityFilterChain` beans. Security 6.0 removed `WebSecurityConfigurerAdapter`. [source](https://github.com/spring-projects/spring-security/blob/6.0.8/docs/modules/ROOT/pages/whats-new.adoc)
- **SB3-SEC-2:** Use `authorizeHttpRequests` and `requestMatchers`. Security 6.0 removed `antMatchers`, `mvcMatchers` and `regexMatchers`; `authorizeHttpRequests` replaces `authorizeRequests`. [source](https://github.com/spring-projects/spring-security/blob/6.1.9/docs/modules/ROOT/pages/servlet/authorization/authorize-http-requests.adoc)
- **SB3-SEC-3:** Keep authorization active for every dispatch type. Flag `spring.security.filter.dispatcher-types` overrides without a documented reason. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#dispatch-types)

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

- **SB3-OBS-1:** Customize HTTP server metrics with a `ServerRequestObservationConvention` (extend `DefaultServerRequestObservationConvention`) or an `ObservationFilter`. Flag new `*TagsProvider` and `*TagContributor` types. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#tag-providers-and-contributors-migration)
- **SB3-OBS-2:** Use `management.<product>.metrics.export.*`. Flag `management.metrics.export.<product>`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#actuator-metrics-export-properties)
- **SB3-OBS-3:** Keep `management.endpoint.env.show-values` and `management.endpoint.configprops.show-values` at `NEVER` or `WHEN_AUTHORIZED`. Flag `ALWAYS` outside local profiles. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/actuator.html#actuator.endpoints.sanitization)
- **SB3-OBS-4:** Use the `httpexchanges` endpoint with an `HttpExchangeRepository` bean. Flag `httptrace` and `HttpTraceRepository`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#httptrace-endpoint-renamed-to-httpexchanges)
- **SB3-OBS-5:** List JMX endpoints with `management.endpoints.jmx.exposure.include`; only `health` is exposed by default. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#jmx-endpoint-exposure)

## Removed, renamed and deprecated in this line

- From the 3.0 migration: image banners, `YamlJsonParser`, Flapdoodle embedded MongoDB and the Elasticsearch high-level REST client are removed; log timestamps use ISO-8601 (`logging.pattern.dateformat` restores the old form); Actuator uses an isolated `ObjectMapper`.
- Deprecated in 3.1: `SslStoreProvider`, `OAuth2ClientPropertiesRegistrationAdapter`, `MongoPropertiesClientSettingsBuilderCustomizer`.
- 3.1 upgrades Hibernate to 6.2, Jackson to 2.15 (stream-read limits are tuned through a `Jackson2ObjectMapperBuilderCustomizer`) and Mockito to 5.3.

## New in this line

- Service connections: `ConnectionDetails` beans take precedence over connection properties.
- Docker Compose support, Testcontainers `@ServiceConnection` and `@ImportTestcontainers`, `spring-boot:test-run` and `bootTestRun`.
- SSL bundles, the `spring-boot-starter-oauth2-authorization-server` starter, restored ActiveMQ client auto-configuration.
- `logging.threshold.console` and `logging.threshold.file`; `server.tomcat.max-http-response-header-size` and `server.jetty.max-http-response-header-size`.
- OTLP span export under `management.otlp.tracing.*` and the `testcontainers.version` override.

## Review checklist

- No `javax.*` Jakarta EE imports, `WebSecurityConfigurerAdapter`, `antMatchers`, `mvcMatchers` or `authorizeRequests`.
- Auto-configurations in `AutoConfiguration.imports`; no type-level `@ConstructorBinding`.
- No `spring.redis.*`, `management.metrics.export.<product>.*`, `server.max-http-header-size` or `spring.session.store-type`.
- HttpClient 5, `mysql-connector-j`, new Git Commit ID coordinates and property.
- `spring-boot-docker-compose` is optional or `developmentOnly`; TLS comes from SSL bundles.
- `show-values` is never `ALWAYS` outside local profiles.
