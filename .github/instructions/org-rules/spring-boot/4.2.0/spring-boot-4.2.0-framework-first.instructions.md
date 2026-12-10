---
applyTo: "**/*.java,**/*.kt"
---
# Spring Boot 4.2.0 line (4.2.x): framework-first

Apply only to modules whose resolved Spring Boot version is 4.2.0 through 4.2.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 4.2.0 and Spring Framework 7.1.
Primary sources: [Boot 4.2 reference](https://docs.spring.io/spring-boot/4.2/reference/using/build-systems.html), [Framework resilience](https://docs.spring.io/spring-framework/reference/core/resilience.html), [4.2 Release Notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.2-Release-Notes).

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| SB-FW-1 cache | `spring-boot-starter-cache`, `@EnableCaching` on a `@Configuration` class, `@Cacheable`/`@CachePut`/`@CacheEvict`, `spring.cache.type`, `spring.cache.cache-names`, `spring.cache.caffeine.spec`, `spring.cache.caffeine.cache-mode` | `Map`/`ConcurrentHashMap` caches, a Caffeine `Cache` field, `@EnableCaching` on the main class |
| SB-FW-2 scheduling | `@EnableScheduling`, `@Scheduled`, `spring.task.scheduling.*` | `Timer`, `ScheduledExecutorService`, sleep loops |
| SB-FW-3 async | `@EnableAsync`, `@Async`, the auto-configured `applicationTaskExecutor`, `spring.task.execution.*`, `spring.threads.virtual.enabled=true` on Java 21+ | `new Thread`, `Executors.new...`, own thread pools |
| SB-FW-4 retry | Framework 7.1 resilience: `@EnableResilientMethods`, `@Retryable`, `@ConcurrencyLimit` (`org.springframework.resilience.annotation`), or `RetryTemplate` with `RetryPolicy` (`org.springframework.core.retry`) | retry loops, hand-rolled backoff, `@EnableRetry` in new code |
| SB-FW-5 HTTP client | `spring-boot-starter-restclient`; `RestClient` from the injected `RestClient.Builder`, tuned through `RestClientCustomizer`; `@HttpExchange` interfaces with `@ImportHttpServices`; `WebClient` from `WebClient.Builder` (`spring-boot-starter-webclient`); `spring.http.clients.*`, `spring.http.serviceclient.*`, `spring.ssl.bundle.*` | `RestTemplateBuilder`, `new RestTemplate()`, `HttpURLConnection`, `java.net.http.HttpClient`, OkHttp |
| SB-FW-6 configuration | `@ConfigurationProperties` (register with `@ConfigurationPropertiesScan` or `@EnableConfigurationProperties`), `@Value`, `spring.config.import` | `System.getenv`, `System.getProperty`, own file loading |
| SB-FW-7 validation | `spring-boot-starter-validation`, `jakarta.validation` constraints, `@Validated` on the class for method validation, `ValidationConfigurationCustomizer` | manual null/format checks for constraints Bean Validation expresses |
| SB-FW-8 persistence | `spring-boot-starter-data-jpa` or `-jdbc`, `JdbcClient`, `JdbcTemplate`, the auto-configured `DataSource` (HikariCP), `@Transactional`, `TransactionTemplate`, `spring-boot-starter-flyway` or `-liquibase` | `DriverManager`, own pools, manual commit/rollback |
| SB-FW-9 messaging and events | `ApplicationEventPublisher`, `@EventListener`, `@TransactionalEventListener`; `spring-boot-starter-kafka` with `KafkaTemplate`/`@KafkaListener`; `spring-boot-starter-rabbitmq` (AMQP 0.9), `spring-boot-starter-amqp-rabbitmq` (RabbitMQ over AMQP 1.0) or `spring-boot-starter-amqp` (generic AMQP 1.0) | custom event buses, raw broker clients |
| SB-FW-10 JSON | injected Jackson 3 `JsonMapper`, `JsonMapperBuilderCustomizer`, `@JacksonComponent`, `spring.jackson.*` | `new ObjectMapper()`, `JsonMapper.builder().build()` beans, Gson or another mapper added beside Jackson |
| SB-FW-11 security | `spring-boot-starter-security`, `SecurityFilterChain`, `@EnableMethodSecurity`, `spring-boot-starter-security-oauth2-resource-server` or `-client`, `PasswordEncoder` | custom filters that decide access, token parsing, own crypto |
| SB-FW-12 beans | constructor injection of Spring beans | static singletons, `ApplicationContext.getBean` in business code |
| SB-FW-13 metrics and logging | SLF4J, `logging.level.*`, `logging.structured.format.console`/`.file`, injected `MeterRegistry`, `ObservationRegistry`, `spring-boot-starter-actuator` with `HealthIndicator` and `@Endpoint`, `spring-boot-starter-opentelemetry` | `System.out`, `printStackTrace`, own registries, health controllers |
| SB-FW-14 errors | one `@RestControllerAdvice` returning `ProblemDetail`; `spring.mvc.problemdetails.enabled` (servlet) or `spring.webflux.problemdetails.enabled` (reactive) | per-controller try/catch that builds error responses |
| SB-FW-15 dependencies | Boot-managed versions and starters from the [starter list](https://docs.spring.io/spring-boot/4.2/reference/using/build-systems.html) | a second library for a capability above |

## Retry and concurrency (SB-FW-4, SB4-FW-1, SB4-FW-2)

- **SB4-FW-1:** Keep existing Spring Retry code until a planned migration and write new retries with Framework 7.1 resilience. Boot 4 dropped Spring Retry dependency management. Do not mix both in one class. [resilience](https://docs.spring.io/spring-framework/reference/core/resilience.html)
- **SB4-FW-2:** Do not copy 2.7 or 3.x examples into a 4.2 module; check starters (SB4-MOD-*) and packages first.

Use:

```java
@Configuration
@EnableResilientMethods
class ResilienceConfig {}

@Retryable(includes = IOException.class, maxRetries = 4)
@ConcurrencyLimit(10)
Quote fetch(String id) { return quoteClient.get(id); }
```

Defaults: three retries after the first attempt with a one-second delay. Retry advice runs outside `@Transactional` and `@Cacheable` advice. Programmatic form: `new RetryTemplate(RetryPolicy.withMaxRetries(4)).invoke(() -> call())`.

Do not: `for (int i = 0; i < 3; i++) { try { ... } catch (IOException e) { Thread.sleep(1000); } }`.

## HTTP clients (SB-FW-5)

Boot 4.2.0 deprecates its `RestTemplate` support (`RestTemplateBuilder`, `RestTemplateCustomizer`, `TestRestTemplate`) for removal in 4.4.0, and Framework 7.1 deprecates `RestTemplate` for removal. Write every new HTTP call with `RestClient`.

Use:

```java
@Service
class QuoteClient {
    private final RestClient rest;
    QuoteClient(RestClient.Builder builder) { this.rest = builder.baseUrl("https://quotes.example").build(); }
}

@HttpExchange("/quotes")
interface QuoteApi { @GetExchange("/{id}") Quote get(@PathVariable String id); }

@Configuration
@ImportHttpServices(basePackages = "com.example.clients")
class Clients {}
```

Do not: `new RestTemplate()`, `restTemplateBuilder.build()`, `HttpClient.newHttpClient()`, or `RestClient.create()`; the injected builder carries timeouts, SSL bundles, converters and observability. Set timeouts with `spring.http.clients.connect-timeout` and `spring.http.clients.read-timeout`.

## Cache, scheduling, async (SB-FW-1..3)

Use:

```java
@Configuration @EnableCaching @EnableScheduling @EnableAsync
class InfraConfig {}

@Cacheable("prices") Price price(String sku) { return repo.load(sku); }
@Scheduled(fixedDelayString = "${jobs.sync.delay}") void sync() { }
@Async CompletableFuture<Report> build() { return CompletableFuture.completedFuture(report()); }
```

Do not: `private final Map<String, Price> cache = new ConcurrentHashMap<>();`, `Executors.newFixedThreadPool(4)`, `new Timer()`.

## Configuration, validation, persistence (SB-FW-6..8)

Use:

```java
@ConfigurationProperties("quotes")
record QuoteProperties(URI baseUrl, Duration timeout) {}

record NewOrder(@NotBlank String sku, @Positive int qty) {}

jdbcClient.sql("select name from customer where id = :id").param("id", id).query(String.class).optional();
```

Do not: `System.getenv("QUOTES_URL")`, `if (sku == null || sku.isBlank()) throw ...` for constraints annotations express, `DriverManager.getConnection(...)`.

## JSON, errors, metrics (SB-FW-10, 13, 14)

Use:

```java
@Bean
JsonMapperBuilderCustomizer jsonCustomizer() { return builder -> { /* configure JsonMapper.Builder */ }; }

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(OrderNotFound.class)
    ProblemDetail notFound(OrderNotFound e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
}

meterRegistry.counter("orders.created").increment();
```

Do not: `new ObjectMapper()`, `System.out.println`, a controller method that catches an exception and builds its own error body.

## Not available on this line

- 3.x and earlier: `@EnableRetry` with Spring Retry as Boot-managed support, `@MockBean`, `@SpyBean`, `com.fasterxml.jackson.databind.ObjectMapper` auto-configuration, `spring-boot-starter-web` as the primary web starter, `management.tracing.enabled`, Undertow.
- Classes, methods and properties that Boot 4.0 deprecated are removed in 4.2.0.
- `spring-boot-starter-amqp` no longer selects RabbitMQ over AMQP 0.9; use `spring-boot-starter-rabbitmq`.
