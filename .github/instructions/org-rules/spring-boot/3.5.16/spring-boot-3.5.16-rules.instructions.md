---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 3.5.16 line (3.5.x): rules

Apply only to modules whose resolved Spring Boot version is 3.5.0 through 3.5.x; ignore it for every other version.
Last verified: 2026-12-10 against 3.5.16.
Primary sources: [3.5 external configuration](https://docs.spring.io/spring-boot/3.5/reference/features/external-config.html), [3.5 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.5-Release-Notes), [Spring Security 6.5.x API](https://docs.spring.io/spring-security/site/docs/6.5.x/api/org/springframework/security/config/annotation/web/builders/HttpSecurity.html).

## Namespace and dependencies
- **SB3-NS-1:** Import `jakarta.servlet`, `jakarta.persistence`, `jakarta.validation` and `jakarta.annotation` types. This line uses Jakarta EE 10. Flag: any `javax.servlet`, `javax.persistence` or `javax.validation` import. [source](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html)
- **SB3-NS-2:** Target Servlet 6.0 containers: Tomcat 10.1, Jetty 12.0 or Undertow 2.3. Flag: `javax.servlet-api` and older container pins. [source](https://docs.spring.io/spring-boot/3.5/system-requirements.html)
- **SB3-DEP-1:** Inherit versions from `spring-boot-starter-parent` or the `spring-boot-dependencies` BOM. Flag: a `<version>` on a managed artifact, or overrides of Spring Framework, Spring Security or Jackson versions without an ADR. [source](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html)
- **SB3-DEP-2:** Add capabilities through starters (`spring-boot-starter-validation`, `-cache`, `-aop`, `-actuator`, `-json`, `-oauth2-resource-server`). Flag: a direct `hibernate-validator`, `caffeine` or `aspectj` dependency in place of its starter. [source](https://docs.spring.io/spring-boot/3.5/reference/using/build-systems.html)
- **SB3-DEP-3:** Build with Java 17 through 25, Maven 3.6.3 or later, and Gradle 7.6.4+ or 8.4+. Flag: a toolchain above Java 25 or a lower Gradle wrapper. [source](https://docs.spring.io/spring-boot/3.5/system-requirements.html)

## Security
- **SB3-SEC-1:** Declare a `SecurityFilterChain` bean that takes `HttpSecurity`. Boot backs off its default chain when the bean exists. Flag: a class that extends `WebSecurityConfigurerAdapter`. [source](https://docs.spring.io/spring-boot/3.5/reference/web/spring-security.html)
- **SB3-SEC-2:** Write authorization with `authorizeHttpRequests(...)` and `requestMatchers(...)`. Flag: `authorizeRequests(...)`, which Spring Security 6.5 marks deprecated for removal in 7.0. [source](https://docs.spring.io/spring-security/reference/6.5/servlet/authorization/authorize-http-requests.html)
- **SB3-SEC-3:** Supply `spring.security.user.*` and other credentials from the environment or `spring.config.import`. Flag: a literal password in `application*.yml` or `.properties`. [source](https://docs.spring.io/spring-boot/3.5/reference/web/spring-security.html)

## Auto-configuration and configuration
- **SB3-AC-1:** Annotate shared auto-configuration with `@AutoConfiguration` and list it in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`. Flag: `EnableAutoConfiguration` keys in `spring.factories`. [source](https://docs.spring.io/spring-boot/3.5/reference/features/developing-auto-configuration.html)
- **SB3-CFG-1:** Bind related properties with a `@ConfigurationProperties` record or class, registered through `@ConfigurationPropertiesScan` or `@EnableConfigurationProperties`; `@ConstructorBinding` is needed only with several constructors. Flag: many `@Value` fields that share a prefix. [source](https://docs.spring.io/spring-boot/3.5/reference/features/external-config.html)
- **SB3-CFG-2:** Put `@Validated` on the properties type and jakarta constraints on its fields. [source](https://docs.spring.io/spring-boot/3.5/reference/features/external-config.html)
- **SB3-CFG-3:** Add `@Valid` to every nested properties field; validation cascades only through that annotation. Flag: a nested constraint with no `@Valid` on the field that holds it. [source](https://docs.spring.io/spring-boot/3.5/reference/features/external-config.html)
- **SB3-CFG-4:** Import external files with `spring.config.import`, and a multiline environment variable with `spring.config.import=env:MY_CONFIGURATION`. Flag: code that reads config files by path. [source](https://docs.spring.io/spring-boot/3.5/reference/features/external-config.html)
- **SB3-CFG-5:** Name profiles with letters, digits, `-` and `_` (3.5.1 also allows `.`, `+`, `@`); Boot validates names. Flag: `spring.profiles.validate=false` set to silence an invalid name. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.5-Release-Notes)

```java
@ConfigurationProperties("app.payments")
@Validated
record PaymentsProperties(@NotBlank String endpoint, @Valid @DefaultValue Retry retry) {
    record Retry(@Min(1) int attempts) {}
}
```

## Web
- **SB3-WEB-1:** Enable RFC 9457 errors with `spring.mvc.problemdetails.enabled=true` and extend `ResponseEntityExceptionHandler` in the single `@RestControllerAdvice`. Flag: ad-hoc error maps. [source](https://docs.spring.io/spring-boot/3.5/reference/web/servlet.html)
- **SB3-WEB-2:** Inject `RestClient.Builder` or `RestTemplateBuilder` and tune `spring.http.client.*` (`connect-timeout`, `read-timeout`, `redirects`, `factory`); `WebClient` uses `spring.http.reactiveclient.*`. Flag: `RestClient.create()` or `new RestTemplate()`, which skip Boot customizers. [source](https://docs.spring.io/spring-boot/3.5/reference/io/rest-client.html)
- **SB3-WEB-3:** Set `spring.threads.virtual.enabled=true` only on Java 21 or later. Flag: it on Java 17. [source](https://docs.spring.io/spring-boot/3.5/reference/features/task-execution-and-scheduling.html)
- **SB3-WEB-4:** Keep graceful shutdown (on by default for all four embedded servers) and size `spring.lifecycle.timeout-per-shutdown-phase` to the longest request. Flag: `server.shutdown=immediate`. [source](https://docs.spring.io/spring-boot/3.5/reference/web/graceful-shutdown.html)
- **SB3-WEB-5:** Name a custom executor `applicationTaskExecutor` and make it an `AsyncTaskExecutor`; MVC, WebFlux and GraphQL require that bean name, and a custom `Executor` makes Boot's own back off. Flag: a differently named executor that MVC must use. [source](https://docs.spring.io/spring-boot/3.5/reference/features/task-execution-and-scheduling.html)

## Observability and Actuator
- **SB3-OBS-1:** Record metrics through the injected `MeterRegistry` and traces through `ObservationRegistry`; enable `@Observed` with `management.observations.annotations.enabled`. Flag: custom timing code written for metrics. [source](https://docs.spring.io/spring-boot/3.5/reference/actuator/observability.html)
- **SB3-OBS-2:** Enable `management.endpoint.health.probes.enabled=true` for Kubernetes liveness and readiness. [source](https://docs.spring.io/spring-boot/3.5/reference/actuator/endpoints.html)
- **SB3-OBS-3:** Leave `management.endpoint.env.show-values`, `configprops.show-values` and `quartz.show-values` at `never` or `when-authorized`; Boot masks values by default. Flag: `always`. [source](https://docs.spring.io/spring-boot/3.5/reference/actuator/endpoints.html)
- **SB3-OBS-4:** Only `health` is exposed by default. List extra endpoints in `management.endpoints.web.exposure.include` (quote `"*"` in YAML). Set `management.endpoints.access.default=none` and `management.endpoint.<id>.access` per endpoint; `shutdown` and `heapdump` default to `none`. Flag: `include: "*"` without an `exclude`, and any `*.enabled` endpoint property. [source](https://docs.spring.io/spring-boot/3.5/reference/actuator/endpoints.html)
- **SB3-OBS-5:** Select structured logs with `logging.structured.format.console` or `.file` set to `ecs`, `gelf` or `logstash`, and shape JSON with `logging.structured.json.*`. Flag: hand-built JSON log layouts. [source](https://docs.spring.io/spring-boot/3.5/reference/features/logging.html)
- **SB3-OBS-6:** Export traces over OTLP with `management.otlp.tracing.transport=grpc|http`, and set `management.tracing.sampling.probability`. [source](https://docs.spring.io/spring-boot/3.5/appendix/application-properties/index.html), [tracing](https://docs.spring.io/spring-boot/3.5/reference/actuator/tracing.html)
- **SB3-OBS-7:** Watch certificate expiry with the `ssl` health indicator (`management.health.ssl.certificate-validity-warning-threshold`) and the `ssl.chain.expiry` metric. Pushgateway export needs `io.prometheus:prometheus-metrics-exporter-pushgateway`. [source](https://docs.spring.io/spring-boot/3.5/reference/actuator/endpoints.html)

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
      probes:
        enabled: true
```

## Removed, renamed and deprecated in this line
- Removed: the `taskExecutor` alias, `micrometer.observations.annotations.enabled`, Zipkin `URLConnectionSender`, the published `spring-boot-parent` module, and every item deprecated in 3.3.
- Renamed: `spring.graphql.path` to `spring.graphql.http.path`; Pushgateway `base-url` to `address`.
- Changed: `.enabled` Actuator properties accept only `true` or `false`; bean conditions consider generic return types, so use `@ConditionalOnMissingBean(Converter.class)` to match any generics. [3.5 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.5-Release-Notes)

## Deprecated now and blocking a move to Boot 4.0
Deprecated code is removed in 4.0. Upgrade to the latest 3.5.x and clear this list first ([4.0 migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide), [3.5 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.5-Release-Notes)).
- `spring.mvc.converters.preferred-json-mapper` becomes `spring.http.converters.preferred-json-mapper`; `spring.codec.log-request-details` and `spring.codec.max-in-memory-size` become `spring.http.codecs.*`.
- `ConditionOutcome.inverse(...)`, `ClientsConfiguredCondition`, `IssuerUriCondition`, `KeyValueCondition` and `OnEnabledDevToolsCondition` (use the matching `@ConditionalOn...` annotations).
- `org.springframework.boot.autoconfigure.security.servlet.RequestMatcherProvider` (moved to the actuate package) and the servlet `OAuth2ClientAutoConfiguration`.
- `LoggingSystemProperties.getDefaultCharset()`, the multi-argument `ThreadPoolTaskSchedulerBuilder` constructor, `KafkaConnectionDetails` bootstrap-server methods, the `ConnectionDetailsFactories` default constructor.
- `spring.groovy.template.configuration.*`, `HttpOption.ENABLE_REDIRECTS`, SignalFX support, and the `service.group` OTel attribute (use `service.namespace` through `spring.application.group`).
- Still deprecated: `@MockBean`/`@SpyBean` ([API](https://docs.spring.io/spring-boot/3.5/api/java/org/springframework/boot/test/mock/mockito/MockBean.html)) and the Actuator `enabled` properties.

## New in this line
- OTel resource attributes from `OTEL_RESOURCE_ATTRIBUTES` and `OTEL_SERVICE_NAME`; SSL bundle metrics; SSL support for service connections.
- `logging.structured.json.stacktrace.*` and `context.*`; `@ServletRegistration`, `@FilterRegistration`, `@ConditionalOnBooleanProperty`.
- `spring.task.execution.mode=force`, `bootstrapExecutor`, `ClientHttpConnectorBuilder` for `WebClient`; `env:` config import.

## Review checklist
- [ ] `jakarta.*` imports; Java 17 through 25 (SB3-NS-1, SB3-DEP-3).
- [ ] `SecurityFilterChain` with `authorizeHttpRequests` (SB3-SEC-1, SB3-SEC-2).
- [ ] Nested properties carry `@Valid` (SB3-CFG-3); executors follow SB3-WEB-5.
- [ ] Actuator exposure and access are explicit (SB3-OBS-3, SB3-OBS-4).
- [ ] No 4.0-blocking deprecation in changed lines.
