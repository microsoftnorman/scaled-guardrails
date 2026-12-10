---
applyTo: "**/*.java,**/*.kt"
---
# Spring Boot 3.5.16 line (3.5.x): framework-first

Apply only to modules whose resolved Spring Boot version is 3.5.0 through 3.5.x; ignore it for every other version.
Last verified: 2026-12-10 against 3.5.16.
Primary sources: [3.5 caching](https://docs.spring.io/spring-boot/3.5/reference/io/caching.html), [3.5 REST clients](https://docs.spring.io/spring-boot/3.5/reference/io/rest-client.html), [Spring Framework 6.2.x API](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/allclasses-index.html), [3.5 dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html).

**SB3-FW-1:** Every row below names the capability that 3.5 ships. Code that reimplements the capability, or adds a library that duplicates it, is a blocking violation of the cited SB-FW rule. An exception needs an approved ADR and a `framework-exception: <RULE-ID> <path-to-ADR>` comment at the point of use.

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| Caching (SB-FW-1) | `spring-boot-starter-cache`, `@EnableCaching`, `@Cacheable`/`@CachePut`/`@CacheEvict`, `spring.cache.*` | `Map`/`ConcurrentHashMap` caches, direct `Caffeine.newBuilder()`, Guava caches |
| Scheduling (SB-FW-2) | `@EnableScheduling`, `@Scheduled`, `spring.task.scheduling.*` | `java.util.Timer`, `ScheduledExecutorService` |
| Async work (SB-FW-3) | `@EnableAsync`, `@Async`, auto-configured `AsyncTaskExecutor`, `spring.task.execution.*` | `new Thread(...)`, `Executors.new...` |
| Retry (SB-FW-4) | Spring Retry (2.0.13 managed): `@EnableRetry`, `@Retryable`, `RetryTemplate`, plus `spring-boot-starter-aop`; an existing Resilience4j setup stays | Retry loops with `Thread.sleep`, a second retry library |
| HTTP client (SB-FW-5) | Injected `RestClient.Builder` or `RestTemplateBuilder`, `spring.http.client.*`; `WebClient` through `spring.http.reactiveclient.*` | `HttpURLConnection`, hand-built `java.net.http.HttpClient`, OkHttp, `RestClient.create()`, `new RestTemplate()` |
| Configuration (SB-FW-6) | `@ConfigurationProperties`, `@Value`, injected `Environment` | `System.getenv`, `System.getProperty`, hand-parsed property files |
| Validation (SB-FW-7) | `spring-boot-starter-validation`, `@Validated`, `jakarta.validation` constraints | Manual `if` checks on request DTOs |
| Persistence and transactions (SB-FW-8) | Spring Data repositories, `JdbcClient`, `JdbcTemplate`, `@Transactional`, `TransactionTemplate` | `DriverManager`, manual `commit()`/`rollback()` |
| Events and messaging (SB-FW-9) | `ApplicationEventPublisher`, `@EventListener`, `@TransactionalEventListener`, broker starters | Home-made observer registries, raw broker clients next to a starter |
| JSON (SB-FW-10) | Injected Jackson 2 `ObjectMapper`, `spring.jackson.*`, `Jackson2ObjectMapperBuilderCustomizer`, `@JsonComponent`, `@JsonMixin` | `new ObjectMapper()`, Gson or another JSON library |
| Security (SB-FW-11) | Spring Security: `SecurityFilterChain`, `PasswordEncoder` bean, `spring-boot-starter-oauth2-resource-server` | Hand-written auth filters, hand-parsed JWTs |
| Beans and lifecycle (SB-FW-12) | Constructor injection, `@Bean`, `@PostConstruct`/`@PreDestroy` from `jakarta.annotation`; `@ServletRegistration`/`@FilterRegistration` for servlet components | Static singletons, `ApplicationContext.getBean` lookups |
| Logging and metrics (SB-FW-13) | SLF4J, `MeterRegistry`, `ObservationRegistry`, `HealthIndicator`, `@Endpoint` | `System.out`, metrics kept in maps or counters outside the registry |
| Errors (SB-FW-14) | One `@RestControllerAdvice` extending `ResponseEntityExceptionHandler`, `ProblemDetail` | Per-controller `try/catch` returning ad-hoc bodies, several advices |
| Dependencies (SB-FW-15) | Boot-managed starters and BOM versions | A second library for caching, HTTP, JSON or retry |

## Caching, scheduling and async
Sources: [caching](https://docs.spring.io/spring-boot/3.5/reference/io/caching.html), [task execution](https://docs.spring.io/spring-boot/3.5/reference/features/task-execution-and-scheduling.html).
Place `@EnableCaching` on a dedicated `@Configuration`, since Boot advises against adding it to the main application class (caching would become mandatory in tests). Pick the provider with `spring.cache.type` and tune it with `spring.cache.caffeine.spec` or `CacheManagerCustomizer`. The scheduler runs one thread by default; raise `spring.task.scheduling.pool.size`. A custom `Executor` bean makes Boot's executor back off, and MVC, WebFlux and GraphQL require a bean named `applicationTaskExecutor`. Build executors with `ThreadPoolTaskExecutorBuilder` and `SimpleAsyncTaskExecutorBuilder`; `spring.task.execution.mode=force` keeps the auto-configured executor next to your own.
```java
@Cacheable("prices") Price find(String sku) { ... }      // Use
private final Map<String, Price> cache = new ConcurrentHashMap<>();   // Do not
@Scheduled(fixedDelayString = "${app.sync.delay}") void sync() { ... } // Use
new Thread(this::sync).start();                                         // Do not
```

## Retry
Source: [Spring Retry](https://github.com/spring-projects/spring-retry), version in [dependency versions](https://docs.spring.io/spring-boot/3.5/appendix/dependency-versions/coordinates.html).
Declarative retry needs `@EnableRetry` and the AOP starter. Use `RetryTemplate` for programmatic retry.
```java
@Retryable(retryFor = IOException.class, maxAttempts = 3) Quote fetch() { ... }   // Use
for (int i = 0; i < 3; i++) { try { return call(); } catch (IOException e) { Thread.sleep(200); } } // Do not
```

## HTTP client
Source: [REST clients](https://docs.spring.io/spring-boot/3.5/reference/io/rest-client.html).
Inject the builder and use `ClientHttpRequestFactoryBuilder` with `ClientHttpRequestFactorySettings.ofSslBundle(...)` or `RestClientSsl` for TLS. `RestClientCustomizer` beans apply to the builder. `WebClient` takes `ClientHttpConnectorBuilder` and `ClientHttpConnectorBuilderCustomizer` beans, with redirects followed by default.
```java
RestClient client = builder.baseUrl(props.endpoint()).build();   // Use
RestClient bad = RestClient.create();                            // Do not
```

## Validation, persistence and transactions
Sources: [validation](https://docs.spring.io/spring-boot/3.5/reference/io/validation.html), [SQL data](https://docs.spring.io/spring-boot/3.5/reference/data/sql.html).
`JdbcClient` is auto-configured on top of `NamedParameterJdbcTemplate`. Keep `spring.jpa.open-in-view=false` (SB-DATA-2).
```java
jdbcClient.sql("select name from item where id = :id").param("id", id).query(String.class).optional(); // Use
DriverManager.getConnection(url).prepareStatement(sql);                                               // Do not
```

## JSON
Sources: [JSON](https://docs.spring.io/spring-boot/3.5/reference/features/json.html), [Spring MVC how-to](https://docs.spring.io/spring-boot/3.5/how-to/spring-mvc.html).
Jackson 2 (`com.fasterxml.jackson`) is the only supported JSON stack. Shape the shared mapper through `spring.jackson.*` or a `Jackson2ObjectMapperBuilderCustomizer` bean. With several JSON libraries on the classpath, `spring.http.converters.preferred-json-mapper` picks one.
```java
@Bean Jackson2ObjectMapperBuilderCustomizer lenient() { return b -> b.featuresToEnable(...); } // Use
ObjectMapper m = new ObjectMapper();                                                          // Do not
```

## Errors, metrics and logging
Sources: [Spring MVC](https://docs.spring.io/spring-boot/3.5/reference/web/servlet.html), [metrics](https://docs.spring.io/spring-boot/3.5/reference/actuator/metrics.html), [logging](https://docs.spring.io/spring-boot/3.5/reference/features/logging.html).
```java
@RestControllerAdvice class Errors extends ResponseEntityExceptionHandler { ... }   // Use
meterRegistry.counter("orders.created").increment();                                // Use
System.out.println("order created");                                               // Do not
```

## Not available on this line
- Spring Framework 7 resilience annotations `@Retryable`, `@EnableResilientMethods` and `@ConcurrencyLimit` (package `org.springframework.resilience`). Framework 6.2 has no such package.
- Jackson 3 (`tools.jackson`), `@JacksonComponent`, `@JacksonMixin` and `JsonMapperBuilderCustomizer`.
- `RestTestClient`, `@ImportHttpServices` and `BeanRegistrar`, which Framework 6.2 omits.
- Modular `spring-boot-starter-<tech>-test` starters.
- Sources: [Spring Boot 4.0 migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide), [Spring Framework 6.2.x API](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/allclasses-index.html).
