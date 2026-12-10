---
applyTo: "**/*.java,**/*.kt"
---
# Spring Boot 2.7.18 line (2.7.x): framework-first

Apply only to modules whose resolved version is 2.7.0 through 2.7.x; ignore it for every other version.
Last verified: 2026-12-10 against 2.7.18. Primary sources: [2.7.18 reference](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/), [Spring Framework 5.3.31 reference](https://docs.spring.io/spring-framework/docs/5.3.31/reference/html/integration.html), [Spring Retry 1.3.4](https://raw.githubusercontent.com/spring-projects/spring-retry/v1.3.4/README.md).

Every row names the API that exists on this line (Framework 5.3.31, `javax.*`). A violation in changed lines is blocking.

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| SB-FW-1 cache | `spring-boot-starter-cache`, `@EnableCaching`, `@Cacheable`/`@CachePut`/`@CacheEvict`, `spring.cache.type`, `CacheManagerCustomizer`; Caffeine 2.9.3 via `spring.cache.caffeine.spec` | `ConcurrentHashMap` memoization; hand-built cache beans beside `CacheManager` |
| SB-FW-2 scheduling | `@EnableScheduling`, `@Scheduled`, `spring.task.scheduling.pool.size` (default 1), `TaskSchedulerBuilder` | `Timer`, `ScheduledExecutorService`, sleep loops |
| SB-FW-3 async | `@EnableAsync`, `@Async("name")`, auto-configured `ThreadPoolTaskExecutor`, `spring.task.execution.pool.*`, `TaskExecutorBuilder` | `new Thread`, `Executors.new*`, `CompletableFuture.supplyAsync` without the injected executor |
| SB-FW-4 retry | `spring-retry` 1.3.4 (BOM-managed) plus `spring-boot-starter-aop`, `@EnableRetry`, `@Retryable`, `@Recover`, `RetryTemplate.builder()` | handwritten retry loops; a second resilience library without an ADR |
| SB-FW-5 HTTP client | injected `RestTemplateBuilder` or `WebClient.Builder` (`spring-boot-starter-webflux`), `RestTemplateCustomizer`, `WebClientCustomizer` | `new RestTemplate()`, `WebClient.create()`, `HttpURLConnection`, raw Apache or OkHttp clients, `RestClient` |
| SB-FW-6 configuration | `@ConfigurationProperties` with `@ConstructorBinding` (SB27-CFG-2), `@Value`, `Environment` | `System.getenv`, `System.getProperty`, hand-parsed property files |
| SB-FW-7 validation | `spring-boot-starter-validation`, `javax.validation.constraints.*`, `@Valid`, `@Validated` | manual payload `if` checks; `jakarta.validation` imports |
| SB-FW-8 persistence | `spring-boot-starter-data-jpa` or `-jdbc`, Spring Data repositories, auto-configured `JdbcTemplate` and `NamedParameterJdbcTemplate`, `@Transactional`, `TransactionTemplate`, `spring.datasource.hikari.*` | `DriverManager`, manual `commit`/`rollback`, `JdbcClient` |
| SB-FW-9 events and messaging | `ApplicationEventPublisher`, `@EventListener`, `@TransactionalEventListener`, `KafkaTemplate`, `RabbitTemplate`, `JmsTemplate` | handwritten event bus; raw broker clients |
| SB-FW-10 JSON | injected `ObjectMapper`, `spring.jackson.*`, `Jackson2ObjectMapperBuilderCustomizer`, `Module` beans | `new ObjectMapper()`; a second JSON library |
| SB-FW-11 security | `spring-boot-starter-security`, `SecurityFilterChain`, `PasswordEncoder` bean, `spring.security.user.*` | `WebSecurityConfigurerAdapter`; homemade auth filters; unsalted hashes |
| SB-FW-12 beans and lifecycle | constructor injection, `@Configuration(proxyBeanMethods = false)`, `@PostConstruct` from `javax.annotation`, `SmartLifecycle`, `ApplicationRunner` | static singletons; `getBean` lookups in business code |
| SB-FW-13 logging and metrics | SLF4J loggers, `logging.level.<logger>`, `MeterRegistry`, `MeterBinder`, `HealthIndicator`, `@Endpoint` | `System.out`, `printStackTrace`, static counter maps, hand-rolled `/health` controllers |
| SB-FW-14 errors | one `@RestControllerAdvice` with `@ExceptionHandler`, `ResponseStatusException`, `server.error.*` | per-controller `try`/`catch` response builders; `ProblemDetail` |
| SB-FW-15 dependencies | one BOM-managed library per capability | a second HTTP, JSON, cache or logging library |

## Snippets

SB-FW-1 cache
```java
@EnableCaching @Configuration class CacheConfig {}
@Cacheable("prices") public Price find(String sku) { return repo.load(sku); }
// Do not: private final Map<String, Price> cache = new ConcurrentHashMap<>();
```

SB-FW-2 scheduling
```java
@EnableScheduling @Configuration class SchedulingConfig {}
@Scheduled(fixedDelayString = "${app.sync.delay:PT5M}") void sync() { }
// Do not: new Timer().schedule(task, 0, 300_000);
```

SB-FW-3 async
```java
@EnableAsync @Configuration class AsyncConfig {}
@Async public CompletableFuture<Report> build() { return CompletableFuture.completedFuture(r); }
// Do not: new Thread(() -> build()).start();
```
`@Async` runs through a proxy, so a call from the same class stays synchronous.

SB-FW-4 retry (needs `org.springframework.retry:spring-retry` and `spring-boot-starter-aop`)
```java
@EnableRetry @Configuration class RetryConfig {}
@Retryable(value = IOException.class, maxAttempts = 3, backoff = @Backoff(delay = 200))
public String call() throws IOException { return client.get(); }
@Recover String fallback(IOException e) { return "n/a"; }
// Do not: for (int i = 0; i < 3; i++) { try { ... } catch (Exception e) { } }
```

SB-FW-5 HTTP client
```java
RestTemplate rest(RestTemplateBuilder b) { return b.setConnectTimeout(Duration.ofSeconds(2)).build(); }
// Do not: new RestTemplate(); WebClient.create(); RestClient.create();
```
Boot registers `RestTemplateBuilder` and `WebClient.Builder` and no `RestTemplate` bean. Clone the injected `WebClient.Builder` per client because it is stateful.

SB-FW-6 configuration
```java
@Value("${app.region}") String region;      // single value
// Do not: String region = System.getenv("APP_REGION");
```

SB-FW-7 validation
```java
record Create(@NotBlank String name) {}     // Java 16+; otherwise a class with javax.validation constraints
@PostMapping ResponseEntity<Void> add(@Valid @RequestBody Create body) { ... }
```

SB-FW-8 persistence and transactions
```java
@Transactional public void rename(long id, String n) { repo.findById(id).orElseThrow().setName(n); }
// Do not: DriverManager.getConnection(url); con.setAutoCommit(false);
```
`@Transactional` rolls back on unchecked exceptions and errors only; list checked exceptions in `rollbackFor`. Self-invocation bypasses the proxy.

SB-FW-9 events
```java
publisher.publishEvent(new OrderPlaced(id));
@TransactionalEventListener void on(OrderPlaced e) { mail.send(e); }
// Do not: a static List<Listener> notified by hand
```

SB-FW-10 JSON
```java
MyService(ObjectMapper mapper) { this.mapper = mapper; }
// Do not: new ObjectMapper();
```

SB-FW-11 security
```java
@Bean PasswordEncoder encoder() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }
// Do not: MessageDigest.getInstance("MD5") for passwords; extends WebSecurityConfigurerAdapter
```

SB-FW-13 logging and metrics
```java
private static final Logger log = LoggerFactory.getLogger(Orders.class);
Counter c = registry.counter("orders.created");
// Do not: System.out.println(msg); e.printStackTrace();
```

SB-FW-14 errors
```java
@RestControllerAdvice class Errors {
  @ExceptionHandler(NotFound.class) ResponseEntity<ApiError> nf(NotFound e) { return ResponseEntity.status(404).body(new ApiError(e.getMessage())); }
}
// Do not: return ProblemDetail.forStatus(404);   // class absent in Framework 5.3.31
```

## Not available on this line

Do not use an API from this list; each is absent in Framework 5.3.31, Security 5.7.11, Micrometer 1.9 or the Boot 2.7.18 reference.

- `RestClient` and `JdbcClient`: Framework 6.1 and Boot 3.2.
- `ProblemDetail`, `ErrorResponse`, `@HttpExchange` interfaces and `spring.mvc.problemdetails.*`: Framework 6.0 and Boot 3.0.
- `ObservationRegistry`, `@Observed` and `micrometer-tracing`: Micrometer 1.10 and Boot 3.0. Use Spring Cloud Sleuth.
- `spring.data.redis.*`: Boot 3.0. Use `spring.redis.*`.
- `requestMatchers(String...)`: a later Spring Security line. Use `antMatchers` or `mvcMatchers`.
- `@ServiceConnection`: Boot 3.1.
- `@MockitoBean`, `@MockitoSpyBean` and `MockMvcTester`: Framework 6.2 and Boot 3.4. Use `@MockBean` and `@SpyBean`.
- The `@Retryable` and `@EnableResilientMethods` of Framework 7: Boot 4. Use Spring Retry.
