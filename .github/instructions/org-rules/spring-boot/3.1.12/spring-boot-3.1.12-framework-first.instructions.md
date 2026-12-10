---
applyTo: "**/*.java,**/*.kt"
---
# Spring Boot 3.1.12 line (3.1.x): framework-first

Apply only to modules whose resolved Spring Boot version is 3.1.0 through 3.1.x; ignore it for every other version. Rule IDs `SB-FW-n` come from `spring-boot-standards.instructions.md`.
Last verified: 2026-12-10 against Spring Boot 3.1.12 and Spring Framework 6.0.23.
Primary sources: [3.1.12 features](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html), [io](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/io.html), [data](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/data.html), [Framework 6.0.23 REST clients](https://github.com/spring-projects/spring-framework/blob/v6.0.23/framework-docs/modules/ROOT/pages/integration/rest-clients.adoc).

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| Caching (SB-FW-1) | `spring-boot-starter-cache`, `@EnableCaching`, `@Cacheable`, `spring.cache.*` | `ConcurrentHashMap` or Guava `CacheBuilder` used as a cache |
| Scheduling (SB-FW-2) | `@EnableScheduling`, `@Scheduled`, `spring.task.scheduling.*` | `Timer`, `ScheduledExecutorService` |
| Async (SB-FW-3) | `@EnableAsync`, `@Async`, injected `TaskExecutor` or `TaskExecutorBuilder`, `spring.task.execution.*` | `new Thread`, `Executors.new...` |
| Retry (SB-FW-4) | Spring Retry 2.0.6 (managed): `@EnableRetry`, `@Retryable(retryFor = Ex.class)`, `@Recover` | hand-written retry loop or backoff |
| HTTP client (SB-FW-5) | `RestTemplate` from `RestTemplateBuilder`; `WebClient` from `WebClient.Builder`; `@HttpExchange` interface over a WebClient-backed proxy factory; TLS through `SslBundles` or `WebClientSsl` | `HttpURLConnection`, hand-built `HttpClient`, `new RestTemplate()`, hand-built `SSLContext` |
| Configuration (SB-FW-6) | `@ConfigurationProperties`, `@Value` for one value | `System.getenv`, `System.getProperty` |
| Validation (SB-FW-7) | `spring-boot-starter-validation` (Hibernate Validator 8.0.1), `jakarta.validation` annotations | manual null and format checks |
| Persistence (SB-FW-8) | Spring Data, `JdbcTemplate`, `NamedParameterJdbcTemplate`, `@Transactional` | `DriverManager`, manual `commit` or `rollback` |
| Events (SB-FW-9) | `ApplicationEventPublisher`, `@EventListener`, `@TransactionalEventListener` | custom event bus |
| JSON (SB-FW-10) | injected `ObjectMapper`, `Jackson2ObjectMapperBuilderCustomizer`, `spring.jackson.*` | `new ObjectMapper()` |
| Security (SB-FW-11) | `SecurityFilterChain`, method security, `PasswordEncoder` | servlet filter that decides authorization |
| Beans (SB-FW-12) | constructor injection | `ApplicationContext.getBean` in business code |
| Logging, metrics (SB-FW-13) | SLF4J, injected `MeterRegistry`, `ObservationRegistry`, `management.tracing.*` | `System.out`, custom registry |
| Errors (SB-FW-14) | `ProblemDetail` in one `@RestControllerAdvice` | per-controller `try/catch` building responses |
| Dependencies (SB-FW-15) | Boot-managed versions; check the dependency table before adding a library | a library that duplicates a starter |

## Caching, scheduling, async

```java
@Configuration @EnableCaching @EnableScheduling @EnableAsync
class InfraConfig {}

@Cacheable("prices")
public Price find(String sku) { return repo.load(sku); }
```

Use: `spring.cache.type`, `spring.cache.caffeine.spec`, `spring.task.scheduling.pool.size`, `spring.task.execution.pool.core-size`. Boot auto-configures a `ThreadPoolTaskExecutor` and a `ThreadPoolTaskScheduler`. Inject `TaskExecutorBuilder` for a named pool. Do not create `Executors.newFixedThreadPool(...)`. [caching](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/io.html#io.caching), [task execution](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.task-execution-and-scheduling)

## Retry

```java
@EnableRetry
@Configuration class RetryConfig {}

@Retryable(retryFor = RemoteAccessException.class, maxAttempts = 4, backoff = @Backoff(delay = 200, maxDelay = 2000))
public Quote fetch(String id) { return remote.get(id); }

@Recover
Quote fallback(RemoteAccessException e, String id) { return Quote.unavailable(id); }
```

Spring Retry 2.0.6 is managed. The declarative form needs Spring AOP classes on the classpath. Do not write `for (int i = 0; i < 3; i++)` loops or `Thread.sleep` backoff. [Spring Retry 2.0.6](https://github.com/spring-projects/spring-retry/blob/v2.0.6/README.md)

## HTTP clients and TLS

```java
@Bean
RestTemplate partnerClient(RestTemplateBuilder builder, SslBundles sslBundles) {
    return builder.rootUri("https://partner.example.com")
        .setSslBundle(sslBundles.getBundle("partner"))
        .setConnectTimeout(Duration.ofSeconds(2))
        .setReadTimeout(Duration.ofSeconds(5)).build();
}

interface PartnerApi {
    @GetExchange("/orders/{id}") Order order(@PathVariable String id);
}
@Bean
PartnerApi partnerApi(WebClient.Builder b, WebClientSsl ssl) {
    var client = b.baseUrl("https://partner.example.com").apply(ssl.fromBundle("partner")).build();
    return HttpServiceProxyFactory.builder(WebClientAdapter.forClient(client)).build()
        .createClient(PartnerApi.class);
}
```

The `@HttpExchange` proxy factory on 6.0 is backed by `WebClient`. Add `spring-boot-starter-webflux` for it; `RestTemplate` stays the blocking client. Define the `partner` bundle under `spring.ssl.bundle.*`. Do not call `new RestTemplate()`; it skips Boot's customizers. [RestTemplate SSL](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/io.html#io.rest-client.resttemplate.ssl), [WebClient SSL](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/io.html#io.rest-client.webclient.ssl), [Framework HTTP interface](https://github.com/spring-projects/spring-framework/blob/v6.0.23/framework-docs/modules/ROOT/pages/integration/rest-clients.adoc)

## Configuration and validation

```java
@ConfigurationProperties("app.partner")
@Validated
public record PartnerProperties(@NotBlank String baseUrl, @NotNull Duration timeout) {}
```

Register with `@EnableConfigurationProperties` or `@ConfigurationPropertiesScan`. Do not read `System.getenv("PARTNER_URL")`. Annotate request bodies with `@Valid` and constraints from `jakarta.validation.constraints`. [typesafe properties](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.external-config.typesafe-configuration-properties), [validation](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/io.html#io.validation)

## Persistence and transactions

Put `@Transactional` on service methods. Use Spring Data repositories or the auto-configured `JdbcTemplate` against the Boot `DataSource` (HikariCP 5.0.1). Do not call `DriverManager.getConnection`. [data](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/data.html#data.sql.datasource), [@Transactional](https://github.com/spring-projects/spring-framework/blob/v6.0.23/framework-docs/modules/ROOT/pages/data-access/transaction/declarative/annotations.adoc)

## JSON, errors, metrics and logging

```java
@Bean
Jackson2ObjectMapperBuilderCustomizer jsonCustomizer() {
    return b -> b.featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
}

@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {
    @ExceptionHandler(OrderNotFound.class)
    ProblemDetail notFound(OrderNotFound e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }
}
```

Inject `MeterRegistry` and `ObservationRegistry` for custom metrics and spans, and set `logging.level.*` in properties. Do not create a second `ObjectMapper` or a hand-built `Counter` registry. [JSON](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.json), [error handling](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/web.html#web.servlet.spring-mvc.error-handling), [Framework REST exceptions](https://github.com/spring-projects/spring-framework/blob/v6.0.23/framework-docs/modules/ROOT/pages/web/webmvc/mvc-ann-rest-exceptions.adoc)

## Not available on this line

- **SB3-FW-1:** Check every Spring import, annotation and property against this line before use. An API in the list below is a blocking violation. Treat it as a framework gap: propose a supported alternative from this file, and use an approved ADR for any exception.

- `RestClient`, `JdbcClient` and `spring.threads.virtual.enabled` (virtual-thread properties).
- `@MockitoBean`, `@MockitoSpyBean`, `MockMvcTester`, `RestTestClient`.
- Structured logging properties, Jackson 3 (`tools.jackson`) and the Framework 7 resilience annotations.
