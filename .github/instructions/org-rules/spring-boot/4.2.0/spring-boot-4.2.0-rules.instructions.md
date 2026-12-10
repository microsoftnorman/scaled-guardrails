---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 4.2.0 line (4.2.x): rules

Apply only to modules whose resolved Spring Boot version is 4.2.0 through 4.2.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 4.2.0.
Primary sources: [4.2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes), [4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide), [starters](https://docs.spring.io/spring-boot/4.2/reference/using/build-systems.html).

## Namespace and dependencies

- **SB4-MOD-1:** Depend on the technology's starter and import from the modular package `org.springframework.boot.<technology>` (for example `org.springframework.boot.jackson`). Flag: imports of 3.x Boot technology packages. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-MOD-2:** Add `spring-boot-starter-flyway` or `spring-boot-starter-liquibase` for schema migration. Flag: a bare `flyway-core` or `liquibase-core` dependency. [starters](https://docs.spring.io/spring-boot/4.2/reference/using/build-systems.html)
- **SB4-MOD-3:** Use `spring-boot-starter-webmvc` for servlet web, `spring-boot-starter-restclient` for `RestClient`, `spring-boot-starter-webclient` for `WebClient` and `spring-boot-starter-webflux` for reactive web. The starter page lists `spring-boot-starter-web` as deprecated in favor of `webmvc`. Flag: `spring-boot-starter-web` in new modules. [starters](https://docs.spring.io/spring-boot/4.2/reference/using/build-systems.html)
- **SB4-MOD-5:** Treat `spring-boot-starter-classic` and `spring-boot-starter-test-classic` as an upgrade bridge. Flag: classic starters in new modules. [starters](https://docs.spring.io/spring-boot/4.2/reference/using/build-systems.html)
- **SB4-DEP-1:** Use `spring-boot-starter-security-oauth2-client`, `-resource-server` and `-authorization-server`, and `spring-boot-starter-webservices`. The starter page marks the old names deprecated. Flag: `spring-boot-starter-oauth2-*` and `spring-boot-starter-web-services`. [starters](https://docs.spring.io/spring-boot/4.2/reference/using/build-systems.html)
- **SB4-DEP-2:** Inherit versions of artifacts the Boot BOM manages (Hibernate, Jackson 3 `tools.jackson.core`, Tomcat, Jetty, Logback, Flyway, Liquibase, Testcontainers, Kotlin). Flag: a literal `<version>` or `version =` on a managed artifact. [coordinates](https://docs.spring.io/spring-boot/4.2/appendix/dependency-versions/coordinates.html)
- **SB4-MSG-1:** Pick the AMQP starter by protocol: `spring-boot-starter-rabbitmq` for RabbitMQ over AMQP 0.9 (`org.springframework.boot.rabbitmq`, `spring.rabbitmq.*`), `spring-boot-starter-amqp-rabbitmq` for RabbitMQ over AMQP 1.0 and `spring-boot-starter-amqp` for generic AMQP 1.0 (`spring.amqp.*`). Flag: `spring-boot-starter-amqp` in a module that uses AMQP 0.9 classes, and imports from `org.springframework.boot.amqp`. [4.2 notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes)
- **SB4-REM-1:** Run on Tomcat or Jetty. Undertow is unsupported in Boot 4. Flag: `spring-boot-starter-undertow` or `server.undertow.*`. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-REM-2:** Start jars with `java -jar` or a service manager. Embedded launch scripts for fully executable jars are removed. Flag: Boot plugin settings that embed a launch script. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-REM-3:** Take Spring Session Hazelcast and Spring Session MongoDB from their owning projects; Boot 4 removed these integrations along with Pulsar reactive support. Flag: Boot starters or properties for them. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-REM-4:** Write code against the 4.2 API. Classes, methods and properties deprecated in Boot 4.0 are removed in this release; Jackson 2 support remains deprecated. Flag: compile errors on names deprecated in 4.0. [4.2 notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes)

## Auto-configuration and properties

- **SB4-AC-1:** Annotate auto-configuration classes with `@AutoConfiguration` and list them in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`. Flag: an auto-configuration class missing from the imports file. [source](https://docs.spring.io/spring-boot/4.2/reference/features/developing-auto-configuration.html)
- **SB4-AC-2:** Import `@EntityScan` from `org.springframework.boot.persistence.autoconfigure`. Flag: an import from a 3.x package. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-CFG-1:** Set `spring.persistence.exceptiontranslation.enabled` for persistence exception translation; the 4.2.0 appendix contains no `spring.dao.exceptiontranslation.enabled`. Flag: the `spring.dao.*` name. [properties](https://docs.spring.io/spring-boot/4.2/appendix/application-properties/index.html)
- **SB4-CFG-2:** Set `management.tracing.export.enabled` to control trace export; the appendix contains no `management.tracing.enabled`. Flag: the old key. [properties](https://docs.spring.io/spring-boot/4.2/appendix/application-properties/index.html)
- **SB4-NULL-1:** Annotate nullability with `org.jspecify.annotations.Nullable` (JSpecify 1.0.1 is managed). Flag: `org.springframework.lang.Nullable` on new code. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)

## JSON

- **SB4-JSON-1:** Write JSON code against Jackson 3 (`tools.jackson.databind`, `tools.jackson.core`). Boot auto-configures a `JsonMapper` through `spring-boot-starter-jackson` or `-json`. `jackson-annotations` keeps `com.fasterxml.jackson.annotation`. Flag: `com.fasterxml.jackson.databind` or `ObjectMapper` imports in new code, mixed Jackson 2 and 3 types. [JSON](https://docs.spring.io/spring-boot/4.2/reference/features/json.html)
- **SB4-JSON-2:** Customize Jackson 3 with `JsonMapperBuilderCustomizer` (package `org.springframework.boot.jackson.autoconfigure`) and `spring.jackson.*`. Flag: a hand-built `JsonMapper` bean that bypasses the customizer. [Javadoc](https://docs.spring.io/spring-boot/4.2/api/java/org/springframework/boot/jackson/autoconfigure/JsonMapperBuilderCustomizer.html)
- **SB4-JSON-3:** Register serializers with `@JacksonComponent` and mix-ins with `@JacksonMixin` (package `org.springframework.boot.jackson`). Flag: `@JsonComponent`, `@JsonMixin`. [Javadoc](https://docs.spring.io/spring-boot/4.2/api/java/org/springframework/boot/jackson/JacksonComponent.html)
- **SB4-JSON-4:** Use Jackson 2 only through the deprecated `spring-boot-jackson2` module with `spring.jackson2.*` and `Jackson2ObjectMapperBuilderCustomizer`. The page says the module will be removed in a future 4.x release. Flag: new `spring-boot-jackson2` dependencies and `spring.jackson2.*` keys. [JSON](https://docs.spring.io/spring-boot/4.2/reference/features/json.html)

## Web and HTTP clients

- **SB4-WEB-1:** Customize message converters with `ClientHttpMessageConvertersCustomizer` and `ServerHttpMessageConvertersCustomizer` beans (package `org.springframework.boot.http.converter.autoconfigure`). Flag: a bean method returning `HttpMessageConverters`. [servlet web](https://docs.spring.io/spring-boot/4.2/reference/web/servlet.html)
- **SB4-WEB-2:** Build blocking clients from the injected `RestClient.Builder` and customize every builder with `RestClientCustomizer` beans (`org.springframework.boot.restclient`). With Framework 7.1 deprecating `RestTemplate` for removal, Boot deprecated its `RestTemplate` support in 4.2.0 for removal in 4.4.0. Flag: `RestTemplateBuilder`, `RestTemplateCustomizer` and new `RestTemplate` code. [REST clients](https://docs.spring.io/spring-boot/4.2/reference/io/rest-client.html)
- **SB4-WEB-3:** Configure proxy headers with `server.request.header.forwarded.strategy` (`web-server`, `framework` or `none`), `.naming` (`rfc-7239` selects the standard `Forwarded` header; `X-Forwarded-*` is the default) and `.use-prefix` (`X-Forwarded-Prefix` is ignored unless `true`). Setting the old and new strategy properties together fails startup, and Tomcat needs the `framework` strategy for `rfc-7239` or `use-prefix`. Flag: `server.forward-headers-strategy`. [4.2 notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes)

## Security

- **SB4-SEC-1:** Define a `SecurityFilterChain` bean to replace the default configuration and add `@EnableMethodSecurity` for method security. The generated password suits development only. Flag: a web application with `spring-boot-starter-security` and no `SecurityFilterChain`, and a literal `spring.security.user.password`. [security](https://docs.spring.io/spring-boot/4.2/reference/web/spring-security.html)

## Observability and actuator

- **SB4-OBS-1:** Expose web endpoints through an explicit list in `management.endpoints.web.exposure.include`. Flag: `include: "*"` outside local profiles. [endpoints](https://docs.spring.io/spring-boot/4.2/reference/actuator/endpoints.html)
- **SB4-OBS-2:** Restrict endpoint operations with `management.endpoints.access.default` (`none` makes access opt-in), `management.endpoint.<id>.access` (`none`, `read-only`, `unrestricted`) and `management.endpoints.access.max-permitted`. Flag: `shutdown` set to `unrestricted`. [endpoints](https://docs.spring.io/spring-boot/4.2/reference/actuator/endpoints.html)
- **SB4-OBS-3:** Drop `management.metrics.observations.ignored-meters` (removed). A `LongTaskTimer` for active observations needs `management.metrics.observations.include-active-long-task-timer=true`. Flag: the removed key. [4.2 notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes)

## Removed, renamed and deprecated in this line

- Deprecated in 4.2.0 in favor of `RestClient.Builder`, `RestClientCustomizer` and `@RestClientTest`: `RestTemplateAutoConfiguration`, `RestTemplateObservationAutoConfiguration`, `RestTemplateBuilderConfigurer`, `RestTemplateRequestCustomizer`, `MockRestServiceServerAutoConfiguration`, `MockServerRestTemplateCustomizer`.
- Deprecated: Apache Pulsar support including `spring-boot-starter-pulsar`; `server.tomcat.additional-tld-skip-patterns`, `redirect-context-root` and `use-relative-redirects` (use `server.tomcat.servlet.*`); `spring.mvc.pathmatch.matching-strategy` (no replacement); `KafkaProperties.buildProperties` (use `KafkaConfigBuilder`); AppOptics export; Maven `useTestClasspath` (use `testClasspath`).
- Behavior: `server.tomcat.servlet.use-relative-redirects` defaults to `true`; the default Buildpacks builder is `paketobuildpacks/ubuntu-resolute-builder`; `spring.data.redis.database` applies to master/replica connections; embedded LDAP needs an SSL bundle.

## New in this line

- 4.2.0: AMQP 1.0 support; `@DefaultValue` placeholders; `spring.ldap.ssl.bundle`; `management.observations.conventions=open-telemetry`; `management.opentelemetry.otlp.{endpoint,headers,compression}`; `management.tracing.mdc.{trace-id-key,span-id-key}`; `spring.cache.caffeine.cache-mode=async`; dedicated `KafkaAdmin` settings (`spring.kafka.template.admin`, `spring.kafka.listener.admin`).

## Review checklist

- BOM and plugin resolve to 4.2.x, Framework to 7.1.x; starters use modular names (no `-web`, `-oauth2-*`, classic or Undertow).
- Imports use `tools.jackson.*` and `org.jspecify.annotations.Nullable`; no `new ObjectMapper()`, `@JsonComponent`, `RestTemplateBuilder`.
- `SecurityFilterChain` present; actuator exposure is an explicit list.
- No `spring.dao.*`, `management.tracing.enabled`, `server.forward-headers-strategy` or `executable` jar settings.
