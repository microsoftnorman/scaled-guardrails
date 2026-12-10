---
applyTo: "**/*.java,**/*.kt"
---
# Spring Boot 3.2.12 line (3.2.x): framework-first

Apply only to modules whose resolved Spring Boot version is 3.2.0 through 3.2.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.2.12 (Spring Framework 6.1.15).
Primary sources: [3.2.12 reference][ref], [Framework 6.1.15 javadoc][fwdoc], [Retry README][retry]. Use the framework API in the middle column. A homegrown replacement is a blocking violation unless an approved ADR and a `framework-exception: <RULE-ID> <ADR path>` comment exist.

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| SB-FW-1 caching | `spring-boot-starter-cache`, `@EnableCaching`, `@Cacheable`/`@CachePut`/`@CacheEvict`, `spring.cache.type`, `spring.cache.cache-names`, `spring.cache.caffeine.spec` | `ConcurrentHashMap` caches, Guava, hand-built `Caffeine.newBuilder()` |
| SB-FW-2 scheduling | `@EnableScheduling`, `@Scheduled`, `spring.task.scheduling.*` | `Timer`, `ScheduledExecutorService` |
| SB-FW-3 async | `@EnableAsync`, `@Async`, injected `TaskExecutor` or `ThreadPoolTaskExecutorBuilder`, `spring.task.execution.*`, `spring.threads.virtual.enabled=true` on Java 21+ | `new Thread`, `Executors.new*` |
| SB-FW-4 retry | Spring Retry 2.0.x: `spring-retry` plus `spring-boot-starter-aop`, `@EnableRetry`, `@Retryable(retryFor=...)`, `@Recover`; or the repository's approved Resilience4j integration | Retry loops with `Thread.sleep` |
| SB-FW-5 HTTP clients | `RestClient` from the injected `RestClient.Builder`; `WebClient` from `WebClient.Builder`; `@HttpExchange` interfaces through `HttpServiceProxyFactory.builderFor(RestClientAdapter.create(restClient))`; TLS through `RestClientSsl` and SSL bundles | `HttpURLConnection`, `java.net.http.HttpClient`, OkHttp, Unirest, `new RestTemplate()`, `RestClient.create()` |
| SB-FW-6 configuration | `@ConfigurationProperties` with `@ConfigurationPropertiesScan`, `@Value`, `Environment` | `System.getenv`, `System.getProperty`, hand-loaded `Properties` |
| SB-FW-7 validation | `spring-boot-starter-validation`, jakarta constraints, `@Valid`, type-level `@Validated` | Manual `if` checks that duplicate constraints |
| SB-FW-8 persistence | Spring Data repositories, `JdbcClient`, `JdbcTemplate`, `@Transactional`, `TransactionTemplate` | `DriverManager`, hand-built `DataSource`, manual commit |
| SB-FW-9 events and messaging | `ApplicationEventPublisher`, `@EventListener`, `@TransactionalEventListener`, `spring-kafka` (`KafkaTemplate`, `@KafkaListener`), `spring-boot-starter-amqp` (`RabbitTemplate`, `@RabbitListener`), `spring-boot-starter-activemq` or `-artemis` (`JmsTemplate`) | Raw broker clients, home-grown event buses |
| SB-FW-10 JSON | Injected `ObjectMapper`, `Jackson2ObjectMapperBuilderCustomizer`, `@JsonComponent`, `spring.jackson.*` | `new ObjectMapper()` |
| SB-FW-11 security | `spring-boot-starter-security`, `SecurityFilterChain`, `@EnableMethodSecurity` | Hand-written authentication or authorization filters |
| SB-FW-12 beans and lifecycle | Constructor injection, `@Component`/`@Bean`, `ApplicationRunner` or `CommandLineRunner` for startup tasks | Static singletons, static `ApplicationContext` holders, startup work in `@PostConstruct` |
| SB-FW-13 logging and metrics | SLF4J `LoggerFactory`, `logging.*`, `MeterRegistry`, `ObservationRegistry`, `@Timed`, `HealthIndicator`, `@Endpoint` | `System.out`, `printStackTrace`, hand-built counters |
| SB-FW-14 errors | One `@RestControllerAdvice` extending `ResponseEntityExceptionHandler`, `ProblemDetail`, `spring.mvc.problemdetails.enabled` | Per-controller error maps |
| SB-FW-15 dependencies | `spring-boot-starter-*` with Boot-managed versions | A second library for a capability a starter covers; pinned versions that override the BOM |

## SB-FW-1 caching ([docs][io])

Use:
```java
@Configuration @EnableCaching class CacheConfig {}
@Cacheable("prices") BigDecimal price(String sku) { return load(sku); }
```
```properties
spring.cache.type=caffeine
spring.cache.caffeine.spec=maximumSize=500,expireAfterWrite=10m
```
Do not: `private final Map<String, BigDecimal> prices = new ConcurrentHashMap<>();`

## SB-FW-2 and SB-FW-3 scheduling and async ([docs][feat])

Use:
```java
@Configuration @EnableScheduling @EnableAsync class TaskConfig {}
@Scheduled(fixedDelay = 30_000) void poll() { }
@Async CompletableFuture<Report> build() { return CompletableFuture.completedFuture(report()); }
@Bean ThreadPoolTaskExecutor reports(ThreadPoolTaskExecutorBuilder b) { return b.threadNamePrefix("report-").build(); }
```
```properties
spring.task.execution.pool.max-size=16
spring.task.scheduling.pool.size=2
```
Do not: `Executors.newScheduledThreadPool(1)`, `new Timer()`, `new Thread(task).start()`.

## SB-FW-4 retry ([Retry README][retry])

Use:
```java
@Configuration @EnableRetry class RetryConfig {}
@Retryable(retryFor = IOException.class, maxAttempts = 3, backoff = @Backoff(delay = 200))
String fetch() throws IOException { return remote.call(); }
@Recover String fallback(IOException e) { return "n/a"; }
```
Do not: `for (int i = 0; i < 3; i++) { try { return call(); } catch (IOException e) { Thread.sleep(200); } }`

## SB-FW-5 HTTP clients ([docs][io])

Use:
```java
@Service class Billing {
    private final RestClient client;
    Billing(RestClient.Builder builder, RestClientSsl ssl) {
        this.client = builder.baseUrl("https://billing.example.org").apply(ssl.fromBundle("billing")).build();
    }
    Invoice get(String id) { return client.get().uri("/invoices/{id}", id).retrieve().body(Invoice.class); }
}
@HttpExchange("/invoices") interface InvoiceApi { @GetExchange("/{id}") Invoice get(@PathVariable String id); }
@Bean InvoiceApi invoiceApi(RestClient.Builder b) {
    RestClientAdapter adapter = RestClientAdapter.create(b.baseUrl("https://billing.example.org").build());
    return HttpServiceProxyFactory.builderFor(adapter).build().createClient(InvoiceApi.class);
}
```
Do not: `new RestTemplate()`, `RestClient.create()`, `HttpClient.newHttpClient()`, `new OkHttpClient()`, or `HttpServiceProxyFactory.builder(...)`, which Framework 6.1 deprecates for removal. Keep existing `RestTemplate` code built from `RestTemplateBuilder` until a task covers it.

## SB-FW-6 and SB-FW-7 configuration and validation ([docs][io])

Use:
```java
@ConfigurationProperties("billing") @Validated
record BillingProperties(@NotBlank String baseUrl, @DefaultValue("5s") Duration timeout) {}
@PostMapping("/orders") Order create(@Valid @RequestBody OrderRequest r) { return service.place(r); }
record OrderRequest(@NotBlank String sku, @Positive int qty) {}
```
Constraints directly on controller method parameters need no class-level `@Validated` because Framework 6.1 applies method validation in MVC and raises `HandlerMethodValidationException` ([source][fwval]); other beans need type-level `@Validated`.
Do not: `System.getenv("BILLING_URL")`, `if (r.sku() == null || r.sku().isBlank()) throw ...`.

## SB-FW-8 persistence ([docs][data])

Use:
```java
interface OrderRepository extends JpaRepository<Order, Long> {}
String name(JdbcClient jdbc, long id) {
    return jdbc.sql("select name from customer where id = :id").param("id", id).query(String.class).single();
}
@Transactional public Order place(OrderRequest r) { return orders.save(new Order(r)); }
```
Do not: `DriverManager.getConnection(url)`, `connection.setAutoCommit(false)` in service code.

## SB-FW-10 JSON ([docs][howto])

Use:
```java
@Bean Jackson2ObjectMapperBuilderCustomizer jackson() {
    return b -> b.featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
}
```
```properties
spring.jackson.serialization.write-dates-as-timestamps=false
```
Do not: `new ObjectMapper()` in application code; inject the auto-configured `ObjectMapper`.

## SB-FW-13 logging and metrics ([docs][act])

Use:
```java
private static final Logger log = LoggerFactory.getLogger(Orders.class);
registry.counter("orders.placed", "channel", "web").increment();
```
`@Timed` and `@Counted` scanning needs `management.observations.annotations.enabled=true`.
Do not: `System.out.println(...)`, `e.printStackTrace()`.

## SB-FW-14 errors ([docs][web])

Use:
```java
@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {
    @ExceptionHandler(OrderNotFound.class)
    ProblemDetail notFound(OrderNotFound e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
}
```
Do not: per-controller `@ExceptionHandler` methods that return `Map<String, Object>`.

## Not available on this line

Flag each of these in a 3.2 module.
- **SB3-FW-1:** Check every import, annotation and property against this folder; anything below must not appear.
- The `/actuator/sbom` endpoint, CDS through `-Djarmode=tools`, `@SpanTag`, `management.info.process.enabled`, `ZipkinHttpClientBuilderCustomizer`, an Artemis service connection and `JwtAuthenticationConverter` properties under `spring.security.oauth2.resourceserver.jwt` belong to Boot 3.3 ([3.3 notes][n33]).
- `@MockitoBean`, `@MockitoSpyBean`, `MockMvcTester`, `ClientHttpRequestFactoryBuilder`, `spring.http.client.*`, `logging.structured.format.*` and graceful shutdown on by default belong to Boot 3.4 ([3.4 notes][n34]).
- `RestTestClient`, `tools.jackson` with `JsonMapperBuilderCustomizer`, and `spring-boot-starter-webmvc` belong to Boot 4.0 ([4.0 notes][n40]).
- `org.springframework.resilience` retry annotations and `@ImportHttpServices` come from newer Framework releases than 6.1.

[ref]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/
[feat]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/features.html
[io]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/io.html
[data]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/data.html
[web]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/web.html
[act]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/actuator.html
[howto]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/howto.html
[fwdoc]: https://docs.spring.io/spring-framework/docs/6.1.15/javadoc-api/
[retry]: https://raw.githubusercontent.com/spring-projects/spring-retry/v2.0.10/README.md
[fwval]: https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/framework-docs/modules/ROOT/pages/web/webmvc/mvc-controller/ann-validation.adoc
[n33]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.3-Release-Notes
[n34]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes
[n40]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes
