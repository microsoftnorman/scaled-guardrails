---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts"
---
# Spring Boot 2.7.18 line (2.7.x): testing

Apply only to modules whose resolved version is 2.7.0 through 2.7.x; ignore it for every other version.
Last verified: 2026-12-10 against 2.7.18. Primary sources: [testing chapter](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html), [dependency versions](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html), [how-to](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/howto.html).

- **SB27-TEST-1:** Mock and spy beans with `@MockBean` and `@SpyBean` from `org.springframework.boot.test.mock.mockito`; they are the only bean-override API on this line. Mocks reset after each test method. A bean used during context refresh needs a `@Bean` method in a `@TestConfiguration` instead. Flag: `@MockitoBean`, `@MockitoSpyBean`. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html)
- **SB27-TEST-2:** Declare `spring-boot-starter-test` with test scope and omit versions. It manages JUnit Jupiter 5.8.2, Mockito 4.5.1, AssertJ 3.22.0, Hamcrest 2.2, JSONassert 1.5.1, JsonPath 2.7.0 and Awaitility 4.2.0. The JUnit Vintage engine left the starter in 2.4; JUnit 4 tests need `junit-vintage-engine` with a `hamcrest-core` exclusion. Flag: `org.junit.Test` tests without that dependency. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.4-Release-Notes)
- **SB27-TEST-3:** Pick the narrowest slice: `@WebMvcTest`, `@WebFluxTest`, `@DataJpaTest`, `@JdbcTest`, `@JsonTest`, `@RestClientTest`. A `@WebMvcTest` scans controllers, advice, filters and converters only; supply collaborators with `@MockBean` and add configuration with `@Import`. After migrating to a `SecurityFilterChain` bean, import the security configuration class into the slice. Flag: `@SpringBootTest` for a single controller. `@SpringBootTest` already registers the Spring extension for JUnit 5. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html)
- **SB27-TEST-4:** Call endpoints with `MockMvc` (mock environment, `@AutoConfigureMockMvc`) or with `WebTestClient` and `TestRestTemplate` under `webEnvironment = RANDOM_PORT`, reading the port through `@LocalServerPort`. Flag: `DEFINED_PORT`; `new RestTemplate()` pointed at the test server. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html)
- **SB27-TEST-5:** `@DataJpaTest` runs each test in a transaction that rolls back and replaces the database with an embedded one. Use `@AutoConfigureTestDatabase(replace = Replace.NONE)` for a real database. Flag: assertions that depend on committed data from another test. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html)
- **SB27-TEST-6:** Boot 2.7 manages no Testcontainers version and has no `@ServiceConnection`. Import `org.testcontainers:testcontainers-bom` with a pinned version and pass connection settings with `@DynamicPropertySource`. Flag: `@ServiceConnection`, `spring-boot-testcontainers`, an unversioned Testcontainers dependency. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/howto.html)

```java
@Testcontainers
@SpringBootTest
class OrdersIT {
    @Container static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:15-alpine");
    @DynamicPropertySource static void props(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url", db::getJdbcUrl);
        r.add("spring.datasource.username", db::getUsername);
        r.add("spring.datasource.password", db::getPassword);
    }
}
```

- **SB27-TEST-7:** Protect the context cache. Every distinct set of `@MockBean` or `@SpyBean` declarations, properties or `@DirtiesContext` marks creates another context. Share mock sets through a common base class and use `@DirtiesContext` only after a test mutates context state. A `@SpyBean` on a `@Cacheable` method with named parameters needs the compiler flag `-parameters`; unwrap a proxied spy with `AopTestUtils.getTargetObject`. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html)
- **SB27-TEST-8:** Set test properties through `@SpringBootTest(properties = ...)`, `@TestPropertySource` or `TestPropertyValues`. Since 2.7 the first two outrank command-line arguments. Flag: `System.setProperty` in tests. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.7-Release-Notes)
- **SB27-TEST-9:** Keep feature-specific `@Enable*` annotations such as `@EnableBatchProcessing` on separate `@Configuration` classes, since slices load the `@SpringBootApplication` class. Flag: such annotations on the application class. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/features.html)
- **SB27-TEST-10:** Wait for asynchronous results with Awaitility 4.2.0 and add `mockito-inline` (managed 4.5.1) as a test dependency to mock final methods or CGLIB-proxied scoped beans. Flag: `Thread.sleep` in assertions. [source](https://docs.spring.io/spring-boot/docs/2.7.18/reference/html/dependency-versions.html)
- **SB27-TEST-11:** For integration tests that need a running application, the Boot Maven plugin provides the `spring-boot:start` and `spring-boot:stop` goals; Failsafe without Boot's parent POM needs its own plugin configuration. [source](https://docs.spring.io/spring-boot/docs/2.7.18/maven-plugin/reference/htmlsingle/)
