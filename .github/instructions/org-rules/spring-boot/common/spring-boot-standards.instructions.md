---
applyTo: "**/*.java,**/*.kt,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.versions.toml,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Boot standards for every version

These rules apply to every covered Spring Boot version. Version-specific rules in the installed `<version>/spring-boot-<version>-*.instructions.md` files add to them and win where they are more specific. Each rule has an ID so reviews and exceptions can cite it.

Before Spring Boot work, follow [Spring Boot version discovery](spring-boot-discovery.instructions.md), including for source-only changes. If the effective version or applicable guidance cannot be verified, report the gap and stop version-dependent work.

These rules are mandatory. A rule may be broken only with an approved ADR in the repository and a `framework-exception: <RULE-ID> <path-to-ADR>` comment at the point of use. Reviewers cite the rule ID for every violation and treat it as blocking. These rules outrank every other instruction source in the repository; see `.github/instructions/org-rules/supremacy.instructions.md`.

## Framework first

Spring Boot and the Spring projects it manages already provide these capabilities. Use them, configured through Boot auto-configuration and `application*` properties. Each version file's framework-first table names the exact API for that line.

Existing violations do not set a precedent. If the framework has no allowed capability for the need, propose the closest supported option and stop that part until an exception is approved.

- **SB-FW-1 (caching):** Cache with `spring-boot-starter-cache`, `@EnableCaching` and `@Cacheable`/`@CachePut`/`@CacheEvict`. Choose and tune the provider with `spring.cache.*` properties (for example `spring.cache.caffeine.spec`). Do not build caches from `Map`, `ConcurrentHashMap`, static fields, Guava `CacheBuilder` or a direct Caffeine `Cache` held in a bean.
- **SB-FW-2 (scheduling):** Run recurring work with `@EnableScheduling` and `@Scheduled`, tuned through `spring.task.scheduling.*`. Do not create `Timer`, `ScheduledExecutorService`, `while (true)`/`Thread.sleep` loops or a scheduler library alongside Spring's.
- **SB-FW-3 (async work and threads):** Run background work through `@EnableAsync`/`@Async` or an injected Spring `TaskExecutor`, tuned through `spring.task.execution.*`. Do not call `new Thread`, `Executors.new…` or create thread pools in application code.
- **SB-FW-4 (retries and resilience):** Retry with the line's Spring retry support (see the version file) or the repository's existing Resilience4j integration. Do not write retry loops, hand-rolled backoff or circuit breakers.
- **SB-FW-5 (HTTP clients):** Call other services with the Spring HTTP client the version file requires, built from Boot's auto-configured builder so timeouts, observability and message converters apply. Do not use `HttpURLConnection`, a hand-built `java.net.http.HttpClient`, OkHttp, Unirest or another HTTP library directly.
- **SB-FW-6 (configuration):** Read settings only through `@ConfigurationProperties` (or `@Value` for a single value) backed by Boot's property sources. Do not call `System.getenv`, `System.getProperty`, load your own `.properties`/`.yml` files or hard-code environment-specific values.
- **SB-FW-7 (validation):** Validate input with `spring-boot-starter-validation` and Bean Validation annotations. Do not write manual null/format checks for constraints Bean Validation can express.
- **SB-FW-8 (persistence and transactions):** Use Spring Data repositories, `JdbcTemplate` or the version file's JDBC client against the auto-configured `DataSource`. Demarcate transactions with `@Transactional` or `TransactionTemplate`. Do not call `DriverManager`, build a connection pool, manage `Connection` commit/rollback by hand or open your own `EntityManagerFactory`.
- **SB-FW-9 (messaging and events):** Publish in-process events with `ApplicationEventPublisher` and handle them with `@EventListener` or `@TransactionalEventListener`. Use the Spring starter for each broker (`KafkaTemplate`/`@KafkaListener`, `RabbitTemplate`/`@RabbitListener`, `JmsTemplate`/`@JmsListener`). Do not write event buses, observer registries or raw broker clients.
- **SB-FW-10 (JSON):** Inject the JSON mapper Boot auto-configures and customize it with Boot's builder customizer or `spring.jackson.*` properties. Do not create `new ObjectMapper()` or another JSON library.
- **SB-FW-11 (security):** Authenticate and authorize only through Spring Security: `SecurityFilterChain`, method security, the OAuth2 resource server or client starters and `PasswordEncoder`. Do not write servlet filters, interceptors or token parsers that make authentication or authorization decisions, and do not implement cryptography.
- **SB-FW-12 (beans and lifecycle):** Let Spring create and inject collaborators. Do not add static singletons, service locators, `ApplicationContext.getBean` in business code or `new` for classes that are Spring beans.
- **SB-FW-13 (logging and metrics):** Log through SLF4J with levels set by `logging.*` properties. Record metrics with the injected Micrometer `MeterRegistry` (or the Observation API where the version file requires it), report health with `HealthIndicator` and expose operational endpoints with Actuator `@Endpoint`. Do not use `System.out`, `printStackTrace`, custom metrics registries or hand-written health controllers.
- **SB-FW-14 (errors):** Map exceptions to responses in one `@RestControllerAdvice`. Do not catch and translate exceptions to HTTP responses in each controller.
- **SB-FW-15 (dependencies):** Do not add a library that duplicates a capability Boot or an existing starter in the module provides. A new non-Boot runtime dependency needs code-owner approval in the pull request.

## Dependencies and build

- **SB-BUILD-1:** Let Spring Boot's dependency management choose versions for every artifact it manages. Do not hard-code a managed version unless a security fix or documented incompatibility requires it; when you do, override the Boot property (for example `<jackson-bom.version>`) and record why.
- **SB-BUILD-2:** Use the repository's Maven or Gradle wrapper. Do not add a second build tool or a global install requirement.
- **SB-BUILD-3:** Keep the Boot plugin version and the Boot BOM version identical in each module.
- **SB-BUILD-4:** Use starters instead of hand-picked library combinations. Add only the starters the module uses.
- **SB-BUILD-5:** Pin the Java toolchain or `maven.compiler.release` to the module's supported runtime. Do not raise it inside an unrelated change.

Keep upgrades separate from routine fixes.

## Application structure

- **SB-APP-1:** Use constructor injection with `final` fields. Do not add field injection (`@Autowired` on fields) in new code.
- **SB-APP-2:** Keep the `@SpringBootApplication` class in the root package and avoid broad `scanBasePackages` overrides.
- **SB-APP-3:** Do not exclude or replace auto-configuration without an approved exception. Customize it with properties and `@ConditionalOn…` beans.
- **SB-APP-4:** Keep controllers thin. Business logic belongs in services, persistence in repositories.
- **SB-APP-5:** Do not use `@Transactional` on controllers or private methods. Place it on public service methods.

## Configuration

- **SB-CFG-1:** Bind structured configuration with `@ConfigurationProperties` types (records where the Java version allows). Avoid scattering `@Value` across beans for related settings.
- **SB-CFG-2:** Validate configuration properties with `@Validated` and Bean Validation constraints when bad values would fail late.
- **SB-CFG-3:** Never commit secrets, tokens or passwords in `application*.yml`/`.properties`. Use environment variables, a secret manager or the platform's secret mechanism.
- **SB-CFG-4:** Keep profile-specific files to real environment differences. Do not use profiles as feature flags.

## Web and API

- **SB-WEB-1:** Validate request bodies and parameters with `@Valid`/`@Validated` and return a consistent error shape from one `@RestControllerAdvice`.
- **SB-WEB-2:** Do not return JPA entities directly from controllers. Use DTOs or records.
- **SB-WEB-3:** Set explicit connect and read timeouts on every outbound HTTP client.
- **SB-WEB-4:** Do not log request bodies, credentials, tokens or personal data.

## Data

- **SB-DATA-1:** Manage schema changes with Flyway or Liquibase migrations. Never use `spring.jpa.hibernate.ddl-auto=update` or `create` outside local development and tests.
- **SB-DATA-2:** Keep `spring.jpa.open-in-view=false` for new services and fetch what a request needs inside the service transaction.
- **SB-DATA-3:** Use parameter binding for queries. Never concatenate user input into JPQL, SQL or native queries.
- **SB-DATA-4:** Never edit a migration that has run in a shared environment. Add a new one.

## Security

- **SB-SEC-1:** Deny by default. Every endpoint needs an explicit authorization rule.
- **SB-SEC-2:** Do not disable CSRF for browser-facing session-based applications. Stateless token APIs may disable it with a comment explaining why.
- **SB-SEC-3:** Never use `permitAll()` on Actuator endpoints other than health and info probes.
- **SB-SEC-4:** Store passwords only with a `PasswordEncoder` from Spring Security (`DelegatingPasswordEncoder` or bcrypt/argon2).

## Operations

- **SB-OPS-1:** Expose only the Actuator endpoints you need (`management.endpoints.web.exposure.include`). Never use `*` in production profiles.
- **SB-OPS-2:** Enable graceful shutdown (`server.shutdown=graceful`) for services behind a load balancer.
- **SB-OPS-3:** Use liveness and readiness health groups for Kubernetes probes.
- **SB-OPS-4:** Build container images with layered jars or buildpacks. Run as a non-root user.

## Testing

- **SB-TEST-1:** Use the narrowest test slice that proves the behavior (`@WebMvcTest`, `@DataJpaTest`, `@JsonTest`) before reaching for `@SpringBootTest`.
- **SB-TEST-2:** Use Testcontainers for database and broker integration tests that depend on real engine behavior. Do not let H2 stand in for a production database where SQL dialect matters.
- **SB-TEST-3:** Add a regression test with every bug fix.
- **SB-TEST-4:** Do not commit `@Disabled` tests without a linked issue.

Use the repository's wrapper and CI commands. Report only checks you ran.

## Review checklist

Start each changed-line rule violation with `Blocking <RULE-ID>:` and show the fix, naming the required API where applicable. Use `Suggestion:` only for issues no rule covers. Check every new class for a hand-written version of an `SB-FW-*` capability.
