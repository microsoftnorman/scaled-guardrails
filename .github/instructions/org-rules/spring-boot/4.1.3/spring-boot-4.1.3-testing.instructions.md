---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts"
---
# Spring Boot 4.1.3 line (4.1.x): testing

Apply only to modules whose resolved Spring Boot version is 4.1.0 through 4.1.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 4.1.3 and Spring Framework 7.0.11.
Primary sources: [test starters](https://docs.spring.io/spring-boot/4.1/reference/testing/test-scope-dependencies.html), [testing applications](https://docs.spring.io/spring-boot/4.1/reference/testing/spring-boot-applications.html), [Testcontainers](https://docs.spring.io/spring-boot/4.1/reference/testing/testcontainers.html).

- **SB4-MOD-4:** Add `spring-boot-starter-test` plus `spring-boot-starter-<technology>-test` for each technology under test (`spring-boot-starter-security-test` for `@WithMockUser`). The test starter brings JUnit Jupiter 6.0.3, Spring Test, AssertJ 3.27.7, Hamcrest, Mockito 5.23.0, JSONassert, JsonPath and Awaitility. Flag: test code using a technology's test support without its test starter. [source](https://docs.spring.io/spring-boot/4.1/reference/testing/test-scope-dependencies.html)
- **SB4-TEST-1:** Mock beans with `@MockitoBean` and `@MockitoSpyBean` from `org.springframework.test.context.bean.override.mockito`. `@MockBean` and `@SpyBean` are removed in Boot 4. Flag: `@MockBean`, `@SpyBean`; use `MockitoExtension` for plain Mockito tests. [source](https://docs.spring.io/spring-boot/4.1/reference/testing/spring-boot-applications.html)
- **SB4-TEST-2:** Add `@AutoConfigureMockMvc` (`org.springframework.boot.webmvc.test.autoconfigure`), `@AutoConfigureRestTestClient` or `@AutoConfigureTestRestTemplate` (both in `org.springframework.boot.resttestclient.autoconfigure`) or `@AutoConfigureWebTestClient` (`org.springframework.boot.webtestclient.autoconfigure`, module `spring-boot-webflux-test`) to a `@SpringBootTest` that needs the client. `@SpringBootTest` provides none of them on its own, and `TestRestTemplate` also needs `spring-boot-resttestclient`. Flag: an `@Autowired MockMvc` or `TestRestTemplate` without its annotation. [source](https://docs.spring.io/spring-boot/4.1/reference/testing/spring-boot-applications.html)
- **SB4-TEST-3:** Configure HtmlUnit through `@AutoConfigureMockMvc(htmlUnit = @HtmlUnit(...))`. Flag: HtmlUnit attributes set directly on `@AutoConfigureMockMvc`. [migration](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-TEST-4:** Import slice annotations from modular packages: `org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest`, `...data.jpa.test.autoconfigure.DataJpaTest`, `...jdbc.test.autoconfigure.JdbcTest`, `...webflux.test.autoconfigure.WebFluxTest`, `...restclient.test.autoconfigure.RestClientTest`. Flag: slice imports from the 3.x `org.springframework.boot.test.autoconfigure.*` packages. [source](https://docs.spring.io/spring-boot/4.1/reference/testing/spring-boot-applications.html)
- **SB4-TEST-5:** Test HTTP with `MockMvcTester` (`org.springframework.test.web.servlet.assertj`), `RestTestClient` (`org.springframework.test.web.servlet.client`), `WebTestClient` or `TestRestTemplate`. Customize `RestTestClient` through a `RestTestClientBuilderCustomizer` bean and inject the port of a `RANDOM_PORT` test with `@LocalServerPort`. Flag: a hard-coded port in a `RANDOM_PORT` test. [source](https://docs.spring.io/spring-boot/4.1/reference/testing/spring-boot-applications.html)
- **SB4-TEST-6:** Start dependencies with Testcontainers 2.x and `@ServiceConnection` (`org.springframework.boot.testcontainers.service.connection`), with `spring-boot-testcontainers` as a test dependency. Containers import from module packages such as `org.testcontainers.mongodb.MongoDBContainer`. Flag: connection URLs copied by hand from a container `@ServiceConnection` supports. [source](https://docs.spring.io/spring-boot/4.1/reference/testing/testcontainers.html)
- **SB4-TEST-7:** Share application contexts. Spring's test framework caches them, so each distinct set of configuration, properties and mock beans adds a context. Reserve `@DirtiesContext` for contexts that must not be shared, such as `@SpringBootTest(properties = "spring.jmx.enabled=true")`. Flag: class-level `@DirtiesContext` by default. [source](https://docs.spring.io/spring-boot/4.1/reference/testing/spring-boot-applications.html)
- **SB4-TEST-8:** Share test beans through a top-level `@TestConfiguration` imported with `@Import`. A top-level `@TestConfiguration` is skipped by scanning and a nested one adds to the primary configuration. Flag: a nested `@Configuration` in a test that replaces the application configuration. [source](https://docs.spring.io/spring-boot/4.1/reference/testing/spring-boot-applications.html)

```java
@WebMvcTest(OrderController.class)
class OrderControllerTests {
    @Autowired MockMvcTester mvc;
    @MockitoBean OrderService orders;
}

@Container @ServiceConnection
static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17");
```

## Build tool notes

- Maven runs unit tests with Surefire and integration tests with Failsafe. `spring-boot-starter-parent` sets Failsafe's `<classesDirectory>` to `${project.build.outputDirectory}`; set it manually under another parent or Failsafe cannot load application classes. [Maven plugin](https://docs.spring.io/spring-boot/4.1/maven-plugin/integration-tests.html)
- The Boot Maven plugin runs test AOT processing; `-DskipTests` no longer skips it and `-Dmaven.test.skip=true` does (4.1.0). [4.1 notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.1-Release-Notes)
- Spock 2.4 with Groovy 5 is supported again (4.1.0).

## Not available on this line

The `TestRestTemplate` deprecation (4.2.0), the opt-out of the global `MeterRegistry` for tests that use `spring-boot-micrometer-metrics-test` (4.2.0, `@AutoConfigureMetrics(useGlobalRegistry = true)` opts back in); `@MockBean` and `@SpyBean` (3.x and earlier).
