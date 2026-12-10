---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.4.13 line (3.4.x): rules

Apply only to modules whose resolved Spring Boot version is 3.4.0 through 3.4.x; ignore it for every other version.
Last verified: 2026-12-10 against 3.4.13.
Primary sources: [3.4 external configuration](https://docs.spring.io/spring-boot/3.4/reference/features/external-config.html), [3.4 Actuator endpoints](https://docs.spring.io/spring-boot/3.4/reference/actuator/endpoints.html), [3.4 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes), [Spring Security 6.4.x API](https://docs.spring.io/spring-security/site/docs/6.4.x/api/org/springframework/security/config/annotation/web/builders/HttpSecurity.html).

## Namespace and dependencies
- **SB3-NS-1:** Import `jakarta.servlet`, `jakarta.persistence`, `jakarta.validation` and `jakarta.annotation` types. This line uses Jakarta EE 10 (Servlet 6.0, Persistence 3.1, Validation 3.0). Flag: any `javax.servlet`, `javax.persistence` or `javax.validation` import. [source](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html)
- **SB3-NS-2:** Target Servlet 6.0 containers: Tomcat 10.1, Jetty 12.0 or Undertow 2.3. Flag: `javax.servlet-api` dependencies and overrides that pin an older container. [source](https://docs.spring.io/spring-boot/3.4/system-requirements.html)
- **SB3-DEP-1:** Inherit versions from `spring-boot-starter-parent` or the `spring-boot-dependencies` BOM. Flag: a `<version>` on a managed artifact, or overrides of the Spring Framework, Spring Security or Jackson versions without an ADR. [source](https://docs.spring.io/spring-boot/3.4/appendix/dependency-versions/coordinates.html)
- **SB3-DEP-2:** Add capabilities through starters: `spring-boot-starter-validation`, `-cache`, `-aop`, `-actuator`, `-json`, `-oauth2-resource-server`, `-quartz`. Flag: a direct `hibernate-validator`, `caffeine` or `aspectj` dependency standing in for its starter. [source](https://docs.spring.io/spring-boot/3.4/reference/using/build-systems.html)
- **SB3-DEP-3:** Build with Java 17 through 24, Maven 3.6.3 or later, and Gradle 7.6.4+ or 8.4+. Flag: a Java 25 toolchain, `<java.version>25`, or a Gradle 8.0 through 8.3 wrapper. [source](https://docs.spring.io/spring-boot/3.4/system-requirements.html)

## Security
- **SB3-SEC-1:** Declare a `SecurityFilterChain` bean that takes `HttpSecurity`. Boot backs off its default chain when the bean exists. Flag: a class that extends `WebSecurityConfigurerAdapter`. [source](https://docs.spring.io/spring-boot/3.4/reference/web/spring-security.html)
- **SB3-SEC-2:** Write authorization with `authorizeHttpRequests(...)` and `requestMatchers(...)`. Flag: `authorizeRequests(...)`, which Spring Security 6.4 marks deprecated for removal in 7.0. [source](https://docs.spring.io/spring-security/site/docs/6.4.x/api/org/springframework/security/config/annotation/web/builders/HttpSecurity.html)
- **SB3-SEC-3:** Supply `spring.security.user.*` and other credentials from the environment or `spring.config.import`. Flag: a literal password in `application*.yml` or `.properties`. [source](https://docs.spring.io/spring-boot/3.4/reference/web/spring-security.html)

```java
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    http.authorizeHttpRequests(a -> a.requestMatchers("/actuator/health/**").permitAll()
            .anyRequest().authenticated());
    return http.build();
}
```

## Auto-configuration and configuration
- **SB3-AC-1:** Annotate shared auto-configuration with `@AutoConfiguration` and list it in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`. Flag: `EnableAutoConfiguration` keys in `spring.factories`. [source](https://docs.spring.io/spring-boot/3.4/reference/features/developing-auto-configuration.html)
- **SB3-CFG-1:** Bind related properties with a `@ConfigurationProperties` record or class, registered through `@ConfigurationPropertiesScan` or `@EnableConfigurationProperties`. Add `@ConstructorBinding` only when the type has several constructors. Flag: many `@Value` fields that share a prefix. [source](https://docs.spring.io/spring-boot/3.4/reference/features/external-config.html)
- **SB3-CFG-2:** Put `@Validated` on the properties type and jakarta constraints on its fields. Flag: a properties type without validation for required values. [source](https://docs.spring.io/spring-boot/3.4/reference/features/external-config.html)
- **SB3-CFG-3:** Add `@Valid` to every nested properties field. Since 3.4, validation cascades into nested properties only with `@Valid`. Flag: a nested constraint with no `@Valid` on the field that holds it. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes)
- **SB3-CFG-4:** Import external files with `spring.config.import`. Since 3.4, empty YAML maps are ignored, so give such properties explicit entries. Flag: code that reads config files by path. [source](https://docs.spring.io/spring-boot/3.4/reference/features/external-config.html), [release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes)

```java
@ConfigurationProperties("app.payments")
@Validated
record PaymentsProperties(@NotBlank String endpoint, @Valid @DefaultValue Retry retry) {
    record Retry(@Min(1) int attempts) {}
}
```

## Web
- **SB3-WEB-1:** Enable RFC 9457 errors with `spring.mvc.problemdetails.enabled=true` and extend `ResponseEntityExceptionHandler` in the single `@RestControllerAdvice`. Flag: handlers that return ad-hoc error maps. [source](https://docs.spring.io/spring-boot/3.4/reference/web/servlet.html)
- **SB3-WEB-2:** Inject `RestClient.Builder` or `RestTemplateBuilder` and tune `spring.http.client.*` (`connect-timeout`, `read-timeout`, `redirects`, `factory`). Flag: `RestClient.create()` or `new RestTemplate()` in application code, which skips Boot customizers. [source](https://docs.spring.io/spring-boot/3.4/reference/io/rest-client.html)
- **SB3-WEB-3:** Set `spring.threads.virtual.enabled=true` only on Java 21 or later. Flag: the property on a Java 17 runtime. [source](https://docs.spring.io/spring-boot/3.4/reference/features/task-execution-and-scheduling.html)
- **SB3-WEB-4:** Keep graceful shutdown, which is on by default for all four embedded servers, and size `spring.lifecycle.timeout-per-shutdown-phase` to the longest request. Flag: `server.shutdown=immediate`. [source](https://docs.spring.io/spring-boot/3.4/reference/web/graceful-shutdown.html)

## Observability and Actuator
- **SB3-OBS-1:** Record metrics through the injected `MeterRegistry` and traces through `ObservationRegistry`. Flag: custom timing code written for metrics. [source](https://docs.spring.io/spring-boot/3.4/reference/actuator/observability.html)
- **SB3-OBS-2:** Enable `management.endpoint.health.probes.enabled=true` for Kubernetes liveness and readiness. [source](https://docs.spring.io/spring-boot/3.4/reference/actuator/endpoints.html)
- **SB3-OBS-3:** Leave `management.endpoint.env.show-values`, `configprops.show-values` and `quartz.show-values` at `never` or `when-authorized`. Boot masks values as `******` by default. Flag: `always`. [source](https://docs.spring.io/spring-boot/3.4/reference/actuator/endpoints.html)
- **SB3-OBS-4:** Only `health` is exposed by default. List extra endpoints in `management.endpoints.web.exposure.include` and quote `"*"` in YAML. Control each endpoint with `management.endpoints.access.default=none` and `management.endpoint.<id>.access`. Flag: `include: "*"` without an explicit `exclude`, and every `*.enabled` endpoint property. [source](https://docs.spring.io/spring-boot/3.4/reference/actuator/endpoints.html)
- **SB3-OBS-5:** Select structured logs with `logging.structured.format.console` or `.file` set to `ecs`, `gelf` or `logstash`, and shape JSON with `logging.structured.json.*`. Flag: hand-built JSON log layouts. [source](https://docs.spring.io/spring-boot/3.4/reference/features/logging.html)
- **SB3-OBS-6:** Export traces over OTLP with `management.otlp.tracing.transport=grpc|http`, and set `management.tracing.sampling.probability`. [source](https://docs.spring.io/spring-boot/3.4/appendix/application-properties/index.html), [tracing](https://docs.spring.io/spring-boot/3.4/reference/actuator/tracing.html)

```yaml
management:
  endpoints:
    access:
      default: none
    web:
      exposure:
        include: health,info
  endpoint:
    health:
      access: read-only
      probes:
        enabled: true
logging:
  structured:
    format:
      console: ecs
```

## Removed, renamed and deprecated in this line
- Deprecated for removal: `@MockBean` and `@SpyBean`. Use `@MockitoBean` and `@MockitoSpyBean`.
- Deprecated: `management.endpoints.enabled-by-default`, `management.endpoint.<id>.enabled` and `EndpointExposure.CLOUD_FOUNDRY` (use `WEB`). Use the access properties from SB3-OBS-4.
- Deprecated: `OpenTelemetryAutoConfiguration` (use `OpenTelemetryTracingAutoConfiguration`) and `OtlpAutoConfiguration` (use `OtlpTracingAutoConfiguration`).
- Deprecated: `webjars-locator-core`. Use `webjars-locator-lite`.
- Deprecated: injecting `DynamicPropertyRegistry` into a `@Bean` method. Register a `DynamicPropertyRegistrar` bean.
- Renamed: `spring.gson.lenient` to `spring.gson.strictness`. HtmlUnit moves to `org.htmlunit:htmlunit` (package `org.htmlunit`).
- Removed: Gradle 7.5 and 8.0 through 8.3 support, OkHttp dependency management, and every item deprecated in 3.2.
- Source: [3.4 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes)

## New in this line
- Structured logging (`logging.structured.format.*`), `spring.application.group` and `spring.application.version`.
- `ClientHttpRequestFactoryBuilder` and `spring.http.client.factory` with `http-components`, `jetty`, `reactor`, `jdk` or `simple`.
- Actuator access model, OTLP gRPC transport and OTLP log export (`management.otlp.logging.*`, `management.logging.export.enabled`), SSL health and info.
- `MockMvcTester` auto-configuration, `@MockitoBean` and `@MockitoSpyBean` through Spring Framework 6.2, graceful shutdown on by default.
- Docker Compose multi-file support, and `server.tomcat.use-apr` from 3.4.4 (default `never` on Java 24 or later).

## Review checklist
- [ ] Imports use `jakarta.*`; Java 17 through 24 builds (SB3-NS-1, SB3-DEP-3).
- [ ] One `SecurityFilterChain` with `authorizeHttpRequests` (SB3-SEC-1, SB3-SEC-2).
- [ ] Nested properties carry `@Valid` (SB3-CFG-3).
- [ ] No `server.shutdown=immediate` (SB3-WEB-4).
- [ ] Actuator exposure and access are explicit and `show-values` is not `always` (SB3-OBS-3, SB3-OBS-4).
- [ ] No deprecated item from the list above remains in changed lines.
