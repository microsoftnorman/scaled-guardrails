---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 4.0.10 line (4.0.x): rules

Apply only to modules whose resolved Spring Boot version is 4.0.0 through 4.0.x; ignore it for every other version.
Last verified: 2026-12-10 against 4.0.10.
Primary sources: [4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide), [4.0 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes), [Framework 7.0 release notes](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.0-Release-Notes).

## Namespace and dependencies

- **SB4-MOD-1:** Depend on the starter of each Boot technology (`spring-boot-starter-<tech>`). Boot 4 modules are named `spring-boot-<tech>` with root package `org.springframework.boot.<tech>`, and each starter brings that module's auto-configuration. Flag: a technology library without its starter. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-MOD-2:** Use `spring-boot-starter-flyway` or `spring-boot-starter-liquibase` for schema migrations. A bare `flyway-core` or `liquibase-core` no longer activates them. Flag: either library without its starter. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-MOD-3:** Use `spring-boot-starter-webmvc` for servlet web, `-webflux` for reactive web, `-restclient` for `RestClient`/`RestTemplate` and `-webclient` for `WebClient`. Flag: the deprecated `-web`, `-oauth2-*`, `-web-services` names. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-MOD-4:** Add `spring-boot-starter-<tech>-test` for each technology under test; each brings `spring-boot-starter-test`. `@WithMockUser` and `@WithUserDetails` need `spring-boot-starter-security-test`. Flag: a test using a technology slice without its test starter. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-MOD-5:** Use the classic starters (`spring-boot-starter-classic`, `-test-classic`) only as an upgrade bridge. Flag: a classic starter in a new module. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-NS-1:** Use `jakarta.annotation` and `jakarta.inject`. Framework 7 dropped `javax.annotation` and `javax.inject` support. Flag: those `javax.*` imports (JDK packages such as `javax.net.ssl` are fine). [source](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.0-Release-Notes)
- **SB4-DEP-1:** Declare an explicit version for Spring Retry and REST Assured; the Boot BOM no longer manages them. Flag: either without a version. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-DEP-2:** Use `spring-boot-starter-aspectj` for AspectJ support. Flag: `spring-boot-starter-aop`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)

## Removed features

- **SB4-REM-1:** Run on Tomcat or Jetty. Undertow is unsupported because it lacks Servlet 6.1 support. Flag: `spring-boot-starter-undertow` or Undertow server customizers. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-REM-2:** Start uber jars with `java -jar`. Embedded launch scripts for fully executable jars and the classic uber-jar loader are removed. Flag: launch-script configuration for executable jars. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes)
- **SB4-REM-3:** Use the Spring Session modules that Hazelcast and MongoDB now maintain. Boot dropped Spring Session Hazelcast and MongoDB, Pulsar reactive and the Spock integration. Flag: Boot starters or properties for those. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes)
- **SB4-REM-4:** Remove every API and property that 3.x deprecated; 4.0 deletes them. Flag: `PropertyMapper.alwaysApplyingWhenNonNull()` (use `.always()`), `StreamBuilderFactoryBeanCustomizer`, `RabbitRetryTemplateCustomizer`, `MockitoTestExecutionListener`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)

## Auto-configuration and properties

- **SB4-AC-1:** Use `@EntityScan` from `org.springframework.boot.persistence.autoconfigure` (module `spring-boot-persistence`). Flag: `org.springframework.boot.autoconfigure.domain.EntityScan`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-AC-2:** Use `spring-boot-starter-batch-jdbc` when Spring Batch must store metadata in the database; `spring-boot-starter-batch` runs in memory. Flag: `spring-boot-starter-batch` in a job that relies on persisted job state. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-CFG-1:** Use the 4.0 property names: `spring.mongodb.*` for connection settings (host, port, uri, database, credentials), `management.tracing.export.enabled`, `spring.persistence.exceptiontranslation.enabled`, `spring.kafka.retry.topic.backoff.jitter` and `spring.jackson.json.read.*`/`json.write.*`. Flag: `spring.data.mongodb.uri` and siblings, `management.tracing.enabled`, `spring.dao.exceptiontranslation.enabled`, `backoff.random`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-CFG-2:** Add `spring-boot-properties-migrator` (runtime scope) only while migrating and remove it before merging the finished upgrade. Flag: the migrator in a release. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)

## Web

- **SB4-WEB-1:** Customize message converters with `ClientHttpMessageConvertersCustomizer` or `ServerHttpMessageConvertersCustomizer` beans. Boot's `HttpMessageConverters` is deprecated and plain `HttpMessageConverter` beans are no longer collected. Flag: new `HttpMessageConverter` beans or `HttpMessageConverters` use. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-WEB-2:** Version APIs with Framework 7 API versioning: `spring.mvc.apiversion.*` (or `spring.webflux.apiversion.*`) or `WebMvcConfigurer.configureApiVersioning`, then map with `@GetMapping(version = "1.2+")`. Flag: hand-written header checks or duplicated path prefixes for versions. [source](https://docs.spring.io/spring-boot/4.0/reference/web/servlet.html), [mapping](https://docs.spring.io/spring-framework/reference/7.0/web/webmvc/mvc-controller/ann-requestmapping.html)

## Security

- **SB4-SEC-1:** Express authorization with `authorizeHttpRequests((authorize) -> ...)` on a `SecurityFilterChain` bean. Spring Security 7 moves `AccessDecisionManager` and `AccessDecisionVoter` to the legacy `spring-security-access` module. Flag: new voters or `AccessDecisionManager` beans. [source](https://docs.spring.io/spring-security/reference/7.0/migration/servlet/authorization.html)
- **SB4-SEC-2:** Configure Spring Security serialization on a Jackson 3 `JsonMapper.Builder` with `SecurityJacksonModules`. Flag: `SecurityJackson2Modules` on a new `ObjectMapper`. [source](https://docs.spring.io/spring-security/reference/7.0/migration/index.html)

## Observability and actuator

- **SB4-OBS-1:** Expose only named endpoints: list ids in `management.endpoints.web.exposure.include` and set `management.endpoints.access.default=none` for opt-in access. Flag: `include: "*"` outside local profiles. [source](https://docs.spring.io/spring-boot/4.0/reference/actuator/endpoints.html)
- **SB4-OBS-2:** Enable `@Observed`, `@Timed`, `@Counted` and `@NewSpan` with `spring-boot-starter-aspectj` and `management.observations.annotations.enabled=true`. Skip beans Boot already observes (controllers, Spring Data repositories) to avoid duplicate observations. Flag: those annotations on instrumented types. [source](https://docs.spring.io/spring-boot/4.0/reference/actuator/observability.html)

## JSON and nullability

- **SB4-JSON-1:** Write new code against Jackson 3 (`tools.jackson.*`). `jackson-annotations` keeps `com.fasterxml.jackson.annotation`. Mixing Jackson 2 and 3 types in one module needs a documented reason. Flag: `com.fasterxml.jackson.databind` imports. [source](https://docs.spring.io/spring-boot/4.0/reference/features/json.html)
- **SB4-JSON-2:** Customize through `JsonMapperBuilderCustomizer` or a single `JsonMapper` bean. A custom `ObjectMapper` bean no longer replaces the auto-configured mappers. Flag: `Jackson2ObjectMapperBuilderCustomizer`, an `ObjectMapper` `@Bean`. [source](https://docs.spring.io/spring-boot/4.0/api/java/org/springframework/boot/jackson/autoconfigure/JsonMapperBuilderCustomizer.html)
- **SB4-JSON-3:** Use `@JacksonComponent` and `@JacksonMixin` from `org.springframework.boot.jackson`, with `ValueSerializer`/`ValueDeserializer` from `tools.jackson.databind`. Flag: `@JsonComponent`, `@JsonMixin`, `JsonSerializer`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-JSON-4:** Reach Jackson 2 only through the deprecated `spring-boot-jackson2` module (properties under `spring.jackson2.*`; Jersey needs it) and set the `preferred-json-mapper` properties to `jackson2`. Flag: Jackson 2 without that module. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-NULL-1:** Annotate with `org.jspecify.annotations.Nullable` and `@NullMarked`. Spring uses JSpecify, and Actuator endpoint parameters ignore `org.springframework.lang.Nullable`. Flag: `org.springframework.lang.Nullable` in new code. [source](https://docs.spring.io/spring-framework/reference/7.0/core/null-safety.html)

## Framework-first notes

- **SB4-FW-1:** Keep existing Spring Retry code only until a planned migration, with its version declared (SB4-DEP-1); write new retry logic with Framework 7 resilience. Do not mix both in one class. Flag: a new `@Retryable` from `org.springframework.retry`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-FW-2:** Check examples from 2.7 or 3.x against SB4-MOD-*, SB4-JSON-* and SB4-NULL-1 before copying. Flag: `javax`, `@MockBean` or Jackson 2 imports. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)

## Removed, renamed and deprecated in this line

- Starters: `-aop` → `-aspectj`, `-web` → `-webmvc`, `-oauth2-*` → `-security-oauth2-*`, `-web-services` → `-webservices`. A WAR on an external Tomcat needs `spring-boot-starter-tomcat-runtime`.
- Jackson 2 era types → Jackson 3 types (SB4-JSON-2, SB4-JSON-3); `@MockBean`/`@SpyBean` → `@MockitoBean`/`@MockitoSpyBean`; `TestRestTemplate` now lives in `org.springframework.boot.resttestclient`.
- `BootstrapRegistry` moved to `org.springframework.boot.bootstrap`; `EnvironmentPostProcessor` moved to `org.springframework.boot`.
- Logback defaults to UTF-8; DevTools live reload is off by default; optional dependencies leave uber jars unless `includeOptional` is set.

## New in this line

- Since 4.0.0: HTTP service clients (`spring.http.serviceclient.*`), API versioning auto-configuration, `RestTestClient` support, `JmsClient`, multiple `TaskDecorator` beans, `spring-boot-starter-opentelemetry`, `@ConfigurationPropertiesSource`, `logging.console.enabled`.
- Since 4.0.4: `spring-boot-starter-restdocs`.

## Review checklist

- Starters follow SB4-MOD-1..5; no Undertow, `javax.*` or `spring-boot-starter-aop`.
- JSON code imports `tools.jackson.*` with no `ObjectMapper` bean or `@JsonComponent`.
- Property names match SB4-CFG-1 and the migrator is absent.
- Retry, HTTP and async code follows the framework-first file; tests follow the testing file.
