---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot 4.1.3 line (4.1.x): rules

Apply only to modules whose resolved Spring Boot version is 4.1.0 through 4.1.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 4.1.3.
Primary sources: [4.1 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes), [4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide), [starters](https://docs.spring.io/spring-boot/4.1/reference/using/build-systems.html).

## Namespace and dependencies

- **SB4-MOD-1:** Depend on the technology's starter and import from the modular package `org.springframework.boot.<technology>` (for example `org.springframework.boot.jackson`, `org.springframework.boot.http.converter.autoconfigure`). Boot 4 ships small `spring-boot-<technology>` modules. Flag: imports of 3.x Boot technology packages. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-MOD-2:** Add `spring-boot-starter-flyway` or `spring-boot-starter-liquibase` for schema migration. Flyway and Liquibase auto-configuration lives in these starters. Flag: a bare `flyway-core` or `liquibase-core` dependency. [starters](https://docs.spring.io/spring-boot/4.1/reference/using/build-systems.html)
- **SB4-MOD-3:** Use `spring-boot-starter-webmvc` for servlet web, `spring-boot-starter-restclient` for `RestClient`, `spring-boot-starter-webclient` for `WebClient` and `spring-boot-starter-webflux` for reactive web. The starter page lists `spring-boot-starter-web` as deprecated in favor of `webmvc`. Flag: `spring-boot-starter-web` in new modules. [starters](https://docs.spring.io/spring-boot/4.1/reference/using/build-systems.html)
- **SB4-MOD-4:** Test each technology with its `spring-boot-starter-<technology>-test` starter. `@WithMockUser` needs `spring-boot-starter-security-test`. Flag: test code without the matching test starter. [starters](https://docs.spring.io/spring-boot/4.1/reference/using/build-systems.html)
- **SB4-MOD-5:** Treat `spring-boot-starter-classic` and `spring-boot-starter-test-classic` as an upgrade bridge. They exist to ease migration from 3.x. Flag: classic starters in new modules. [starters](https://docs.spring.io/spring-boot/4.1/reference/using/build-systems.html)
- **SB4-DEP-1:** Use `spring-boot-starter-security-oauth2-client`, `-resource-server` and `-authorization-server`, and `spring-boot-starter-webservices`. The starter page marks `spring-boot-starter-oauth2-*` and `spring-boot-starter-web-services` as deprecated in favor of these names. Flag: the deprecated names. [starters](https://docs.spring.io/spring-boot/4.1/reference/using/build-systems.html)
- **SB4-DEP-2:** Inherit versions of artifacts the Boot BOM manages (Hibernate, Jackson 3 `tools.jackson.core`, Tomcat, Jetty, Flyway, Liquibase, Testcontainers, Kotlin). Overrides drift from the tested combination. Flag: a literal `<version>` or `version =` on a managed artifact. [coordinates](https://docs.spring.io/spring-boot/4.1/appendix/dependency-versions/coordinates.html)
- **SB4-REM-1:** Run on Tomcat or Jetty. Undertow is unsupported in Boot 4. Flag: `spring-boot-starter-undertow` or `server.undertow.*`. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-REM-2:** Start jars with `java -jar` or a service manager. Embedded launch scripts for fully executable jars are removed. Flag: Boot plugin settings that embed a launch script. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-REM-3:** Take Spring Session Hazelcast and Spring Session MongoDB from their owning projects, and do not look for Pulsar reactive support in Boot. Boot 4 removed these integrations. Flag: Boot starters or properties for them. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-REM-4:** Write code against the 4.1 API. Classes, methods and properties deprecated in 4.0 are removed in 4.1; Jackson 2 support remains. Flag: compile errors on 4.0-deprecated names. [4.1 notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes)

## Auto-configuration and properties

- **SB4-AC-1:** Annotate auto-configuration classes with `@AutoConfiguration` and list them in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`; Boot reads that file from published jars. Flag: an auto-configuration class missing from the imports file. [source](https://docs.spring.io/spring-boot/4.1/reference/features/developing-auto-configuration.html)
- **SB4-AC-2:** Import `@EntityScan` from `org.springframework.boot.persistence.autoconfigure`. The annotation moved with the modular split. Flag: an import from a 3.x package. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-CFG-1:** Set `spring.persistence.exceptiontranslation.enabled` for persistence exception translation; the 4.1.3 appendix contains no `spring.dao.exceptiontranslation.enabled`. Flag: the `spring.dao.*` name. [properties](https://docs.spring.io/spring-boot/4.1/appendix/application-properties/index.html)
- **SB4-CFG-2:** Set `management.tracing.export.enabled` to control trace export; the appendix contains no `management.tracing.enabled`. Flag: the old key. [properties](https://docs.spring.io/spring-boot/4.1/appendix/application-properties/index.html)
- **SB4-NULL-1:** Annotate nullability with `org.jspecify.annotations.Nullable` (JSpecify 1.0.1 is managed). Spring Framework 7 and Boot 4 use JSpecify, and Actuator no longer accepts `org.springframework.lang.Nullable`. Flag: `org.springframework.lang.Nullable` on new code. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)

## JSON

- **SB4-JSON-1:** Write JSON code against Jackson 3 (`tools.jackson.databind`, `tools.jackson.core`; groups `tools.jackson.*`). Boot 4.1 auto-configures a `JsonMapper` through `spring-boot-starter-jackson` or `spring-boot-starter-json`. `jackson-annotations` keeps `com.fasterxml.jackson.annotation`. Flag: `com.fasterxml.jackson.databind` or `ObjectMapper` imports in new code, and mixed Jackson 2 and 3 types. [JSON](https://docs.spring.io/spring-boot/4.1/reference/features/json.html)
- **SB4-JSON-2:** Customize Jackson 3 with `JsonMapperBuilderCustomizer` (package `org.springframework.boot.jackson.autoconfigure`) and `spring.jackson.*`. Flag: a hand-built `JsonMapper` bean that bypasses the customizer. [Javadoc](https://docs.spring.io/spring-boot/4.1/api/java/org/springframework/boot/jackson/autoconfigure/JsonMapperBuilderCustomizer.html)
- **SB4-JSON-3:** Register serializers with `@JacksonComponent` (package `org.springframework.boot.jackson`) and mix-ins with `@JacksonMixin`. These replace `@JsonComponent` and `@JsonMixin`. Flag: `@JsonComponent`, `@JsonMixin`. [JSON](https://docs.spring.io/spring-boot/4.1/reference/features/json.html)
- **SB4-JSON-4:** Use Jackson 2 only through the deprecated `spring-boot-jackson2` module with `spring.jackson2.*` and `Jackson2ObjectMapperBuilderCustomizer` (`org.springframework.boot.jackson2.autoconfigure`). The page says the module exists to ease migration and will be removed in a future 4.x release. Flag: new `spring-boot-jackson2` dependencies and `spring.jackson2.*` keys. [JSON](https://docs.spring.io/spring-boot/4.1/reference/features/json.html)

## Web and HTTP clients

- **SB4-WEB-1:** Customize message converters with `ClientHttpMessageConvertersCustomizer` and `ServerHttpMessageConvertersCustomizer` beans (package `org.springframework.boot.http.converter.autoconfigure`). Flag: a bean method returning `HttpMessageConverters`. [servlet web](https://docs.spring.io/spring-boot/4.1/reference/web/servlet.html)
- **SB4-WEB-2:** Build blocking clients from the injected `RestClient.Builder` and customize every builder with `RestClientCustomizer` beans; `RestTemplate` code keeps working on 4.1 through the auto-configured `RestTemplateBuilder`. `RestTemplateBuilder.rootUri` is deprecated since 4.1.0 for removal in 4.3.0 in favor of `baseUri(String)`. Flag: `rootUri(` calls and new `RestTemplate` code. [REST clients](https://docs.spring.io/spring-boot/4.1/reference/io/rest-client.html)

## Security

- **SB4-SEC-1:** Define a `SecurityFilterChain` bean to replace the default configuration and add `@EnableMethodSecurity` for method security. The generated password is for development use only. Flag: a web application with `spring-boot-starter-security` and no `SecurityFilterChain`, and a literal `spring.security.user.password`. [security](https://docs.spring.io/spring-boot/4.1/reference/web/spring-security.html)

## Observability and actuator

- **SB4-OBS-1:** Expose web endpoints through an explicit list in `management.endpoints.web.exposure.include`. The reference warns to check sensitivity and to secure exposed endpoints. Flag: `include: "*"` outside local profiles. [endpoints](https://docs.spring.io/spring-boot/4.1/reference/actuator/endpoints.html)
- **SB4-OBS-2:** Restrict endpoint operations with `management.endpoints.access.default` (`none` makes access opt-in), `management.endpoint.<id>.access` (`none`, `read-only`, `unrestricted`) and `management.endpoints.access.max-permitted`. Flag: `management.endpoint.shutdown.access=unrestricted`. [endpoints](https://docs.spring.io/spring-boot/4.1/reference/actuator/endpoints.html)

## Removed, renamed and deprecated in this line

- Everything deprecated in 4.0 is removed; Jackson 2 support stays and is deprecated.
- The layertools jar mode is removed; use `jarmode=tools`.
- Maven plugin: `-DskipTests` no longer skips test AOT processing; only `-Dmaven.test.skip=true` does.
- `spring.data.jpa.repositories.bootstrap-mode=deferred` throws without a suitable `AsyncTaskExecutor`; `lazy` no longer sets one.
- The Tomcat temp dir is cleaned on context close; set `server.tomcat.basedir` to keep it.
- Constructor-bound `Optional` parameters bind to `Optional.empty()`; empty YAML objects are retained.
- `ReactorClientHttpRequestFactoryBuilder` and `ReactorClientHttpConnectorBuilder` call `proxyWithSystemProperties()`.
- Deprecated in 4.1: Apache Derby support, the Dynatrace V1 API and DevTools LiveReload (no replacement).

## New in this line

- 4.1.0: Spring gRPC support; `spring.jackson.read.*`, `spring.jackson.write.*`, `spring.jackson.factory.*` with `JsonFactoryBuilderCustomizer`; `HandlerInstantiator` backed by beans.
- 4.1.0: `spring.config.import=classpath:x.properties[encoding=utf-8]`; `spring.http.clients.cookie-handling`; `InetAddressFilter` for SSRF protection in blocking and reactive clients; `@Async` context propagation.
- 4.1.0: `management.opentelemetry.*`, OTLP exemplars, SSL bundles on OTLP exporters; `spring.datasource.connection-fetch=lazy`; `@RedisListener` auto-configuration (`spring.data.redis.listener.*`).
- 4.1.0: `spring.security.oauth2.resourceserver.jwt.authorities-claim-expressions` (mutually exclusive with `authorities-claim-name` and `-delimiter`) and `authority-prefix`; `spring.jpa.bootstrap`; Spock 2.4 with Groovy 5 supported again.

## Review checklist

- Boot BOM and plugin both resolve to 4.1.x, Framework to 7.0.x.
- Starters use modular names; no `spring-boot-starter-web`, `-oauth2-*`, classic starters or Undertow.
- Imports use `tools.jackson.*` and `org.jspecify.annotations.Nullable`.
- No `new ObjectMapper()`, `@JsonComponent`, `@MockBean` or `@SpyBean`.
- `SecurityFilterChain` present; actuator exposure is an explicit list.
- No `spring.dao.*`, `management.tracing.enabled`, `executable` jar settings or `layertools`.
