---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts"
---
# Spring Boot 4.0.10 line (4.0.x): testing

Apply only to modules whose resolved Spring Boot version is 4.0.0 through 4.0.x; ignore it for every other version.
Last verified: 2026-12-10 against 4.0.10.
Primary sources: [Boot 4.0 testing](https://docs.spring.io/spring-boot/4.0/reference/testing/spring-boot-applications.html), [Testcontainers](https://docs.spring.io/spring-boot/4.0/reference/testing/testcontainers.html), [4.0 Migration Guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide).

Baselines managed by 4.0.10 ([coordinates](https://docs.spring.io/spring-boot/4.0/appendix/dependency-versions/coordinates.html)): JUnit Jupiter 6.0.3, Mockito 5.20.0, AssertJ 3.27.7, Awaitility 4.3.0, Testcontainers 2.0.5.

- **SB4-TEST-1:** Use `@MockitoBean` and `@MockitoSpyBean` from `org.springframework.test.context.bean.override.mockito`. `@MockBean` and `@SpyBean` are removed. The new annotations go on test-class fields and are not allowed in `@Configuration` classes; share mocks through a custom annotation carrying `@MockitoBean(types = {...})`. Flag: `@MockBean`, `@SpyBean`, `@MockitoBean` in a `@Configuration`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-TEST-2:** Add the `@AutoConfigure*` annotation for each test client a `@SpringBootTest` uses; it no longer provides MockMvc, `WebClient` or `TestRestTemplate` on its own. Use `@AutoConfigureMockMvc` (`org.springframework.boot.webmvc.test.autoconfigure`), `@AutoConfigureRestTestClient` (`org.springframework.boot.resttestclient.autoconfigure`), `@AutoConfigureWebTestClient` (`org.springframework.boot.webtestclient.autoconfigure`) or `@AutoConfigureTestRestTemplate`. Flag: an injected client without its annotation. [source](https://docs.spring.io/spring-boot/4.0/reference/testing/spring-boot-applications.html)
- **SB4-TEST-3:** Configure HtmlUnit as `@AutoConfigureMockMvc(htmlUnit = @HtmlUnit(...))`. Flag: HtmlUnit attributes directly on `@AutoConfigureMockMvc`. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **SB4-TEST-4:** Add `spring-boot-starter-<tech>-test` (test scope) for each technology under test. `@WithMockUser` needs `spring-boot-starter-security-test`; `TestRestTemplate` needs `spring-boot-resttestclient` and `spring-boot-restclient`. Flag: slice imports with no matching test starter. [source](https://docs.spring.io/spring-boot/4.0/reference/testing/test-scope-dependencies.html)
- **SB4-TEST-5:** Import slice annotations from the 4.0 packages: `org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest`, `org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest`, `org.springframework.boot.jdbc.test.autoconfigure.JdbcTest`, `org.springframework.boot.restclient.test.autoconfigure.RestClientTest`, `org.springframework.boot.webflux.test.autoconfigure.WebFluxTest`; `@JsonTest` stays in `org.springframework.boot.test.autoconfigure.json`. Put one slice annotation on each test class. Flag: 3.x slice imports, two slice annotations on one class. [source](https://docs.spring.io/spring-boot/4.0/reference/testing/spring-boot-applications.html)
- **SB4-TEST-6:** Use `RestTestClient` (`org.springframework.test.web.servlet.client`) for HTTP-level tests against a controller, an application context or a running server; `RestTestClientResponse` adds AssertJ assertions. Flag: `RestTestClient` injected without `@AutoConfigureRestTestClient`. [source](https://docs.spring.io/spring-framework/reference/7.0/testing/resttestclient.html)

```java
@SpringBootTest
@AutoConfigureRestTestClient
class OrderApiTests {
    @Autowired RestTestClient client;
    @MockitoBean OrderService orders;

    @Test
    void returnsOrder() { client.get().uri("/orders/1").exchange().expectStatus().isOk(); }
}
```

- **SB4-TEST-7:** Add `@AutoConfigureMetrics` (`spring-boot-micrometer-metrics-test`) or `@AutoConfigureTracing` (`spring-boot-micrometer-tracing-test`) when a test needs a non-in-memory meter registry or a reporting tracer. Flag: such tests without them. [source](https://docs.spring.io/spring-boot/4.0/reference/testing/spring-boot-applications.html)
- **SB4-TEST-8:** Use Testcontainers 2.0 packages (`org.testcontainers.mongodb.MongoDBContainer`, `org.testcontainers.neo4j.Neo4jContainer`) with the `spring-boot-testcontainers` module. Wire containers as `@Bean`s with `@ServiceConnection` (`org.springframework.boot.testcontainers.service.connection`) or `@ImportTestcontainers` (`org.springframework.boot.testcontainers.context`). Flag: 1.x container imports, hand-written connection properties for a supported service. [source](https://docs.spring.io/spring-boot/4.0/reference/testing/testcontainers.html)
- **SB4-TEST-9:** Write tests with JUnit Jupiter; `@SpringBootTest` needs no `@ExtendWith(SpringExtension.class)` ([Boot testing](https://docs.spring.io/spring-boot/4.0/reference/testing/spring-boot-applications.html)). Framework 7 deprecates JUnit 4 support in the TestContext framework. Flag: `@RunWith`, `org.junit.Test`. [source](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.0-Release-Notes)

## Build notes

- Maven: the Boot plugin's `start` and `stop` goals run in `pre-integration-test` and `post-integration-test` so Failsafe can test the running application. Without `spring-boot-starter-parent`, set Failsafe's `<classesDirectory>` to `${project.build.outputDirectory}`. [source](https://docs.spring.io/spring-boot/4.0/maven-plugin/integration-tests.html)
- Context cache: since Framework 7.0.3, idle cached contexts pause only when the next test needs a different context. `@MockitoBean`, `@MockitoSpyBean` and `@TestBean` also work on non-singleton beans. [source](https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.0-Release-Notes)
