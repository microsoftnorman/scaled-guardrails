---
applyTo: "**/*.java,**/*.kt"
---
# Spring Boot 4.0.10 line (4.0.x): framework-first

Apply only to modules whose resolved Spring Boot version is 4.0.0 through 4.0.x; ignore it for every other version.
Last verified: 2026-12-10 against 4.0.10.
Primary sources: [Framework 7.0 resilience](https://docs.spring.io/spring-framework/reference/7.0/core/resilience.html), [Framework 7.0 REST clients](https://docs.spring.io/spring-framework/reference/7.0/integration/rest-clients.html), [Boot 4.0 REST clients](https://docs.spring.io/spring-boot/4.0/reference/io/rest-client.html), [4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide).

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| Caching (SB-FW-1) | `spring-boot-starter-cache`; `@EnableCaching` on a configuration class; `@Cacheable`/`@CachePut`/`@CacheEvict`; `spring.cache.type`, `spring.cache.cache-names`; `CacheManagerCustomizer` | `Map`/`ConcurrentHashMap`/static caches, Guava `CacheBuilder`, a Caffeine `Cache` bean, `@EnableCaching` on the main class |
| Scheduling (SB-FW-2) | `@EnableScheduling`, `@Scheduled`; `spring.task.scheduling.*` | `Timer`, `ScheduledExecutorService`, sleep loops, a second scheduler library |
| Async (SB-FW-3) | `@EnableAsync`, `@Async`; injected `AsyncTaskExecutor`; `spring.task.execution.*`; `spring.threads.virtual.enabled=true` on Java 21+ | `new Thread`, `Executors.new…`, private thread pools |
| Retry (SB-FW-4) | `@EnableResilientMethods` with `@Retryable`/`@ConcurrencyLimit` (`org.springframework.resilience.annotation`); `RetryTemplate`/`RetryPolicy` (`org.springframework.core.retry`); or the repository's Resilience4j | New `org.springframework.retry` code, retry loops, hand-rolled backoff or circuit breakers |
| HTTP client (SB-FW-5) | `RestClient` from the injected `RestClient.Builder` (`spring-boot-starter-restclient`); `@HttpExchange` interfaces with `@ImportHttpServices`; `WebClient` from `WebClient.Builder` (`spring-boot-starter-webclient`); `spring.http.clients.*`, `spring.http.serviceclient.<group>.*` | New `RestTemplate`, `HttpURLConnection`, a hand-built `java.net.http.HttpClient`, OkHttp, Unirest |
| Configuration (SB-FW-6) | `@ConfigurationProperties` records with `@ConfigurationPropertiesScan`; `@Value` for one value; `spring.config.import` | `System.getenv`, `System.getProperty`, private property loaders |
| Validation (SB-FW-7) | `spring-boot-starter-validation`; `jakarta.validation.constraints`; `@Valid`, `@Validated` | Manual null or format checks that a constraint expresses |
| Persistence (SB-FW-8) | `spring-boot-starter-data-jpa` or `-jdbc`; Spring Data repositories; `JdbcClient`; `@Transactional` or `TransactionTemplate`; `spring.datasource.*` | `DriverManager`, hand-built pools, manual commit, a private `EntityManagerFactory` |
| Messaging and events (SB-FW-9) | `ApplicationEventPublisher` with `@EventListener`/`@TransactionalEventListener`; `spring-boot-starter-kafka` or `-amqp`; `JmsClient` | Event buses, raw broker clients |
| JSON (SB-FW-10) | Injected `tools.jackson.databind.json.JsonMapper`; `JsonMapperBuilderCustomizer`; `spring.jackson.*` | `new ObjectMapper()`, `new JsonMapper()`, an `ObjectMapper` bean, another JSON library |
| Security (SB-FW-11) | `spring-boot-starter-security`; `SecurityFilterChain`; method security; `spring-boot-starter-security-oauth2-resource-server` or `-client`; `PasswordEncoder` | Filters or token parsers that decide access, custom cryptography |
| Beans (SB-FW-12) | Constructor injection of beans | Static singletons, `ApplicationContext.getBean` in business code, `new` on a bean class |
| Logging and metrics (SB-FW-13) | SLF4J; `logging.level.*`; `logging.structured.format.console`/`.file`; `spring-boot-starter-actuator`; `MeterRegistry`; `ObservationRegistry`; `HealthIndicator`; `@Endpoint` | `System.out`, `printStackTrace`, private registries, hand-written health controllers |
| Errors (SB-FW-14) | `@RestControllerAdvice` returning `ProblemDetail`; `spring.mvc.problemdetails.enabled=true` | Per-controller exception-to-response mapping |
| Dependencies (SB-FW-15) | Starters from SB4-MOD-1..5 | A library that duplicates a starter capability |

## Retry and concurrency (SB-FW-4)

Framework 7 resilience retries 3 times after the first attempt with a 1-second delay by default. `@Retryable` wraps `@Transactional` and `@Cacheable` advice, so each retry opens a new transaction. [source](https://docs.spring.io/spring-framework/reference/7.0/core/resilience.html)

Use:
```java
@Configuration
@EnableResilientMethods
class ResilienceConfig {}

@Retryable(includes = IOException.class, maxRetries = 4, delay = 500, multiplier = 2)
public String fetch() throws IOException { ... }

@ConcurrencyLimit(5)
public Report render() { ... }

var template = new RetryTemplate(RetryPolicy.withMaxRetries(4));
template.invoke(() -> broker.send(message));
```
`RetryTemplate.invoke` needs Spring Framework 7.0.3 or later; earlier 4.0 patches use `execute(Retryable)`.

Do not:
```java
import org.springframework.retry.annotation.Retryable;   // Spring Retry

for (int i = 0; i < 3; i++) { try { return call(); } catch (Exception e) { Thread.sleep(1000); } }
```

## HTTP clients (SB-FW-5)

The Framework 7.0 reference documents `RestTemplate` as deprecated in favor of `RestClient`, so new `RestTemplate` code is a violation. [source](https://docs.spring.io/spring-framework/reference/7.0/integration/rest-clients.html)

Use:
```java
@Service
class PriceClient {
    private final RestClient client;
    PriceClient(RestClient.Builder builder) { this.client = builder.baseUrl("https://prices.example.com").build(); }
}

@HttpExchange("/prices")
interface PriceApi { @GetExchange("/{sku}") Price price(@PathVariable String sku); }

@Configuration
@ImportHttpServices(types = PriceApi.class)
class ClientsConfig {}
```
```properties
spring.http.clients.read-timeout=5s
spring.http.serviceclient.default.base-url=https://prices.example.com
```
Do not: `RestClient.create()` for service calls (it skips the Boot-configured builder), `new RestTemplate()`.

## Configuration and validation (SB-FW-6, SB-FW-7)

Use:
```java
@ConfigurationProperties("app.pricing")
@Validated
record PricingProperties(@NotBlank String currency, @DefaultValue("5s") Duration timeout) {}
```
Do not: `System.getenv("PRICING_CURRENCY")` or `if (currency == null || currency.isBlank())` for a bound property. [source](https://docs.spring.io/spring-boot/4.0/reference/features/external-config.html), [validation](https://docs.spring.io/spring-boot/4.0/reference/io/validation.html)

## Caching, scheduling and async (SB-FW-1, SB-FW-2, SB-FW-3)

Use:
```java
@Configuration
@EnableCaching
@EnableScheduling
@EnableAsync
class InfrastructureConfig {}

@Cacheable("prices") Price price(String sku) { ... }
@Scheduled(fixedDelayString = "${app.sync.delay}") void sync() { ... }
@Async CompletableFuture<Report> build() { ... }
```
Do not: `private static final Map<String, Price> CACHE = new ConcurrentHashMap<>();`, `Executors.newFixedThreadPool(4)`, `new Timer()`. [source](https://docs.spring.io/spring-boot/4.0/reference/features/task-execution-and-scheduling.html), [caching](https://docs.spring.io/spring-boot/4.0/reference/io/caching.html)

## Persistence (SB-FW-8)

Use `JdbcClient` or a Spring Data repository inside `@Transactional` methods:
```java
Optional<Price> find(String sku) {
    return jdbc.sql("select sku, amount from price where sku = :sku").param("sku", sku).query(Price.class).optional();
}
```
Do not: `DriverManager.getConnection(...)`, `connection.commit()`. [source](https://docs.spring.io/spring-boot/4.0/reference/data/sql.html)

## JSON (SB-FW-10)

Use an injected `JsonMapper` and `JsonMapperBuilderCustomizer` beans (package `org.springframework.boot.jackson.autoconfigure`):
```java
@Bean
JsonMapperBuilderCustomizer jsonCustomizer() {
    return (JsonMapper.Builder builder) -> { /* adjust the builder */ };
}
```
```properties
spring.jackson.find-and-add-modules=false
```
Do not: `new ObjectMapper()` from `com.fasterxml.jackson.databind`. [source](https://docs.spring.io/spring-boot/4.0/reference/features/json.html)

## Errors, logging and metrics (SB-FW-14, SB-FW-13)

Use:
```java
@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {
    @ExceptionHandler(OrderNotFoundException.class)
    ProblemDetail notFound(OrderNotFoundException ex) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage()); }
}
```
```java
meters.counter("checkout.completed").increment();   // injected MeterRegistry
```
```properties
logging.structured.format.console=ecs
```
Do not: `catch (OrderNotFoundException e) { return ResponseEntity.status(404).build(); }` in each controller, `System.out.println`, `new SimpleMeterRegistry()` in application code. [source](https://docs.spring.io/spring-boot/4.0/reference/features/logging.html)

## Not available on this line

- Spring Retry dependency management and auto-configuration: removed in 4.0; declare a version if kept (SB4-DEP-1).
- `com.fasterxml.jackson.databind` defaults, `Jackson2ObjectMapperBuilderCustomizer`, `@JsonComponent`: 3.x line.
- `@MockBean`, `@SpyBean`, `spring-boot-starter-undertow`, `spring-boot-starter-web`, `spring-boot-starter-aop`: 3.x line.
- Any API documented only for Boot 4.1 or later, or Spring Framework 7.1.
