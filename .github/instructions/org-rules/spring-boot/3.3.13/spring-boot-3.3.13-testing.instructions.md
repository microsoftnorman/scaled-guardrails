---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts"
---
# Spring Boot 3.3.13 line (3.3.x): testing

Apply only to modules whose resolved Spring Boot version is 3.3.0 through 3.3.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.3.13 (Spring Framework 6.1.21).
Primary sources: [Boot applications testing][sbt], [Testcontainers][tc], [test-scope dependencies][dep], [dev services][dev]. Managed baselines: JUnit Jupiter 5.10.5, Mockito 5.11.0, AssertJ 3.25.3, Awaitility 4.2.2, Testcontainers 1.19.8 ([coordinates][coords]).

## Rules

- **SB3-TEST-2:** Declare Testcontainers with `@ServiceConnection` on a `static` container field or on a `@Bean` method, and add `spring-boot-testcontainers` to `test` scope. Group shared containers in one class and pull them in with `@ImportTestcontainers`. Connection details take precedence over connection properties. Flag: `@DynamicPropertySource` that sets connection properties for a service with a connection-details factory (ActiveMQ, Artemis, Cassandra, Couchbase, Elasticsearch, JDBC, Kafka, Mongo, Neo4j, Pulsar, R2DBC, Rabbit, Redis, Zipkin and others in the docs). Use `@DynamicPropertySource` only for services outside that list. For a custom image set `@ServiceConnection(name = "redis")`. [source][tc]
- **SB3-TEST-3:** Use Testcontainers for MongoDB tests. Boot removed Flapdoodle embedded MongoDB auto-configuration and dependency management. Flag: `de.flapdoodle` dependencies resolved through the Boot BOM. [source][mig30]
- **SB3-TEST-4:** Use `@MockBean` and `@SpyBean` from `org.springframework.boot.test.mock.mockito` to put mocks and spies in the `ApplicationContext`. Every distinct set of mock beans changes the context cache key and adds a context load, so keep the set small and shared. `@MockBean` cannot mock a bean used during context refresh. Compile with `-parameters` when spying on `@Cacheable` methods. Flag: hand-registered `Mockito.mock(...)` beans, one-off mock sets per test class. [source][sbt]
- **SB3-TEST-5:** Test one layer with the slice that targets it and fall back to `@SpringBootTest` for end-to-end paths. Slices: `@WebMvcTest` (pair with `@MockBean` collaborators), `@WebFluxTest`, `@DataJpaTest`, `@JdbcTest`, `@JsonTest`, `@RestClientTest`. Slices scan only their own components, so other beans need `@Import`. Flag: `@SpringBootTest` for a controller, repository or JSON test with no cross-layer assertion. [source][sbt]
- **SB3-TEST-6:** Pick the HTTP test client by scenario. Use `MockMvc` (`@WebMvcTest` or `@AutoConfigureMockMvc`) for mock-environment MVC tests. Use `@SpringBootTest(webEnvironment = RANDOM_PORT)` with `WebTestClient` (needs `spring-webflux` on the test classpath) or `TestRestTemplate` for real-server tests. Use `@RestClientTest` with `MockRestServiceServer` for classes that use `RestClient` or `RestTemplate`. Tests over a real server run in separate threads and transactions, so test-managed `@Transactional` rollback does not apply. Flag: `DEFINED_PORT` in shared CI. [source][sbt]
- **SB3-TEST-7:** Take JUnit Jupiter, Spring Test, AssertJ, Hamcrest, Mockito, JSONassert, JsonPath and Awaitility from `spring-boot-starter-test` in `test` scope, at the BOM-managed versions. Write assertions with AssertJ and wait for async results with Awaitility. Flag: `compile`-scope test starter, versions that override the BOM, `Thread.sleep` in async assertions. [source][dep]
- **SB3-TEST-8:** Keep application contexts cacheable. Share one configuration across test classes, reserve `@DirtiesContext` for tests that change shared state, and place `@TestConfiguration` on a top-level class (not scanned) when several tests import it. Flag: `@DirtiesContext` on a whole class, a distinct `@MockBean` set per class. [source][sbt]
- **SB3-TEST-9:** Run repository tests in integration tests against the production engine. `@DataJpaTest` and `@JdbcTest` use an embedded database when one is on the classpath; add `@AutoConfigureTestDatabase(replace = Replace.NONE)` with a `@ServiceConnection` container. Flag: H2 tests of vendor-specific SQL. [source][sbt]
- **SB3-TEST-10:** Docker Compose support is off in tests. To enable it set `spring.docker.compose.skip.in-tests=false` and, on Gradle, declare `spring-boot-docker-compose` as `testAndDevelopmentOnly`. [source][dev]
- **SB3-TEST-11:** On Maven, run unit tests with Surefire and integration tests with Failsafe. Bind the Boot Maven plugin `start` goal to `pre-integration-test` and `stop` to `post-integration-test` when tests need a running application. [source][mvn]

## Example

```java
@Testcontainers
@SpringBootTest
class OrderRepositoryIT {
    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16");

    @Test
    void savesOrder(@Autowired OrderRepository repo) {
        assertThat(repo.save(new Order("sku-1")).getId()).isNotNull();
    }
}
```

## Not available on this line

- `@MockitoBean`, `@MockitoSpyBean` and `MockMvcTester` (Boot 3.4 line); `RestTestClient` (Boot 4.0 line). Use `@MockBean`, `@SpyBean`, `MockMvc` and `WebTestClient`. [3.4 notes][n34] · [4.0 notes][n40]

[sbt]: https://docs.spring.io/spring-boot/3.3/reference/testing/spring-boot-applications.html
[tc]: https://docs.spring.io/spring-boot/3.3/reference/testing/testcontainers.html
[dep]: https://docs.spring.io/spring-boot/3.3/reference/testing/test-scope-dependencies.html
[dev]: https://docs.spring.io/spring-boot/3.3/reference/features/dev-services.html
[mvn]: https://docs.spring.io/spring-boot/3.3/maven-plugin/integration-tests.html
[coords]: https://docs.spring.io/spring-boot/3.3/appendix/dependency-versions/coordinates.html
[mig30]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide
[n34]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes
[n40]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes
