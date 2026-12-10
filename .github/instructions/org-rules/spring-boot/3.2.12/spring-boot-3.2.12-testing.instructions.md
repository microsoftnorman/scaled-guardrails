---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts"
---
# Spring Boot 3.2.12 line (3.2.x): testing

Apply only to modules whose resolved Spring Boot version is 3.2.0 through 3.2.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.2.12 (Spring Framework 6.1.15).
Primary sources: [features reference][feat], [Maven plugin][mvn], [managed versions][dv]. Managed baselines: JUnit Jupiter 5.10.5, Mockito 5.7.0, AssertJ 3.24.2, Awaitility 4.2.2, Testcontainers 1.19.8.

## Rules

- **SB3-TEST-2:** Declare Testcontainers with `@ServiceConnection` on a `static` container field or on a `@Bean` method in a `@TestConfiguration`, and add `spring-boot-testcontainers` to `test` scope. Share containers through `@ImportTestcontainers`. Connection details override connection properties. For a custom image on a `@Bean` method set `@ServiceConnection(name = "redis")`. Flag: `@DynamicPropertySource` that sets connection properties for a service with a connection-details factory (ActiveMQ, Cassandra, Couchbase, Elasticsearch, JDBC, Kafka, Mongo, Neo4j, Pulsar, R2DBC, Rabbit, Redis, Zipkin and others in the docs). Keep `@DynamicPropertySource` for services outside that list. [source][feat]
- **SB3-TEST-3:** Use Testcontainers for MongoDB tests. Boot removed Flapdoodle embedded MongoDB auto-configuration. Flag: `de.flapdoodle` dependencies resolved through the Boot BOM. [source][mig30]
- **SB3-TEST-4:** Use `@MockBean` and `@SpyBean` from `org.springframework.boot.test.mock.mockito` to put mocks and spies in the `ApplicationContext`. Every distinct set of mock beans changes the context cache key and adds a context load, so keep the set small and shared. Compile with `-parameters` when spying on `@Cacheable` methods. Flag: hand-registered `Mockito.mock(...)` beans, one-off mock sets per test class. [source][feat]
- **SB3-TEST-5:** Test one layer with its slice and use `@SpringBootTest` for end-to-end paths. Slices: `@WebMvcTest` (pair with `@MockBean` collaborators), `@WebFluxTest`, `@DataJpaTest`, `@JdbcTest` (both include `JdbcClient`), `@JsonTest`, `@RestClientTest`. Slices scan only their own components, so other beans need `@Import`. Flag: `@SpringBootTest` for a controller, repository or JSON test with no cross-layer assertion. [source][feat]
- **SB3-TEST-6:** Pick the HTTP test client by scenario. Use `MockMvc` (`@WebMvcTest` or `@AutoConfigureMockMvc`) for mock-environment MVC tests. Use `@SpringBootTest(webEnvironment = RANDOM_PORT)` with `WebTestClient` (needs `spring-webflux` on the test classpath) or `TestRestTemplate` for real-server tests. Use `@RestClientTest` with `MockRestServiceServer` for classes built on `RestClient.Builder` or `RestTemplateBuilder`. Client and server run in separate threads and transactions over a real server, so test-managed `@Transactional` rollback has no effect. Flag: `DEFINED_PORT` in shared CI. [source][feat]
- **SB3-TEST-7:** Take JUnit Jupiter, Spring Test, AssertJ, Hamcrest, Mockito, JSONassert, JsonPath and Awaitility from `spring-boot-starter-test` in `test` scope at BOM-managed versions. Assert with AssertJ and wait for async results with Awaitility. Flag: `compile`-scope test starter, versions that override the BOM, `Thread.sleep` in async assertions. [source][feat]
- **SB3-TEST-8:** Keep application contexts cacheable. Share one configuration across test classes, reserve `@DirtiesContext` for tests that change shared state, and put a `@TestConfiguration` imported by several tests on its own top-level class. Flag: `@DirtiesContext` on whole classes, a distinct `@MockBean` set per class. [source][feat]
- **SB3-TEST-9:** Run repository tests against the production engine. `@DataJpaTest` and `@JdbcTest` swap in an embedded database when one is on the classpath; add `@AutoConfigureTestDatabase(replace = Replace.NONE)` with a `@ServiceConnection` container. Flag: H2 tests of vendor-specific SQL. [source][feat]
- **SB3-TEST-10:** Docker Compose support is off in tests. Set `spring.docker.compose.skip.in-tests=false` to enable it and declare `spring-boot-docker-compose` as `testAndDevelopmentOnly` on Gradle. [source][feat]
- **SB3-TEST-11:** On Maven, run unit tests with Surefire and integration tests with Failsafe. Bind the Boot plugin `start` goal to `pre-integration-test` and `stop` to `post-integration-test` when tests need a running application. [source][mvn]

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

- `@MockitoBean`, `@MockitoSpyBean` and `MockMvcTester` (Boot 3.4 line); `RestTestClient` (Boot 4.0 line). Use `@MockBean`, `@SpyBean`, `MockMvc` and `WebTestClient`. [3.4 notes][n34], [4.0 notes][n40]

[feat]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/features.html
[mvn]: https://docs.spring.io/spring-boot/docs/3.2.12/maven-plugin/reference/htmlsingle/
[dv]: https://docs.spring.io/spring-boot/docs/3.2.12/reference/html/dependency-versions.html
[mig30]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide
[n34]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes
[n40]: https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Release-Notes
