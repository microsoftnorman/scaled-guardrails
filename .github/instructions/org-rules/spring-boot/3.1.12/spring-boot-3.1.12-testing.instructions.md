---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts"
---
# Spring Boot 3.1.12 line (3.1.x): testing

Apply only to modules whose resolved Spring Boot version is 3.1.0 through 3.1.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.1.12.
Primary sources: [3.1.12 testing reference](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing), [dependency versions](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates), [Failsafe](https://maven.apache.org/surefire/maven-failsafe-plugin/).

- **SB3-TEST-2:** Declare a container with `@ServiceConnection` on a static `@Container` field of a `@Testcontainers` test, and add `org.springframework.boot:spring-boot-testcontainers` and `org.testcontainers:junit-jupiter` with `test` scope. The annotation creates the matching `ConnectionDetails` bean, which overrides connection properties. Flag a `@DynamicPropertySource` that copies the address of a container `@ServiceConnection` supports. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing.testcontainers.service-connections)
- **SB3-TEST-3:** Replace Flapdoodle embedded MongoDB with a Testcontainers `MongoDBContainer` annotated `@ServiceConnection`. Boot 3.x removed Flapdoodle auto-configuration. Flag tests that expect Boot to start an embedded Mongo. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#embedded-mongodb)
- **SB3-TEST-4:** Mock beans with `@MockBean` and wrap beans with `@SpyBean`, both from `org.springframework.boot.test.mock.mockito`. Flag `@MockitoBean` and `@MockitoSpyBean`. `@MockBean` cannot change a bean that runs during context refresh. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing.spring-boot-applications.mocking-beans)
- **SB3-TEST-5:** Depend on `spring-boot-starter-test` with `test` scope. It brings JUnit Jupiter 5.9.3, Mockito 5.3.1, AssertJ 3.24.2, Awaitility 4.2.1 and JsonPath 2.9.0. Write tests with `org.junit.jupiter.api` and AssertJ assertions. Flag `org.junit.Test` and `@RunWith` unless the module declares `junit-vintage-engine`. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing)
- **SB3-TEST-6:** Pick the narrowest slice: `@WebMvcTest` with `@MockBean` collaborators, `@DataJpaTest`, `@JdbcTest`, `@JsonTest`, `@RestClientTest`. Use `@SpringBootTest` only when the test needs the whole context. Flag `@SpringBootTest` on a test that exercises one controller or one repository. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing.spring-boot-applications.autoconfigured-tests)
- **SB3-TEST-7:** Drive the web layer through `MockMvc` (`@AutoConfigureMockMvc`), `WebTestClient` (`@AutoConfigureWebTestClient`) or `TestRestTemplate` with `webEnvironment = RANDOM_PORT`. Flag `new RestTemplate()` or a hard-coded port in tests. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing.utilities.test-rest-template)
- **SB3-TEST-8:** Inject settings of a container without service-connection support with a static `@DynamicPropertySource` method, which registers them as an environment property source. Flag fixed JDBC URLs or ports in `src/test/resources`. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing.testcontainers.dynamic-properties)
- **SB3-TEST-9:** Share one context configuration across test classes. `@MockBean` and `@SpyBean` change the cache key, so each distinct set creates another context. Put common mocks in a shared base class or `@TestConfiguration`. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing.spring-boot-applications.mocking-beans)
- **SB3-TEST-10:** Use `@SpringBootTest(useMainMethod = UseMainMethod.ALWAYS)` when the test must run `main`. By default the main method is not used. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.testing.spring-boot-applications.using-main)
- **SB3-TEST-11:** Keep unit tests in Surefire (`*Test`, `*Tests`, `Test*`, `*TestCase`) and run integration tests with Failsafe through `mvn verify`. For Gradle, call `useJUnitPlatform()` on every `Test` task, including a separate `integrationTest` task. Flag a build whose integration tests run only under Surefire. [Surefire](https://maven.apache.org/surefire/maven-surefire-plugin/examples/inclusion-exclusion.html), [Gradle testing](https://docs.gradle.org/7.6.4/userguide/java_testing.html)
- **SB3-TEST-12:** Docker Compose support is skipped in tests. Set `spring.docker.compose.skip.in-tests=false` only for a test that needs it. Flag a test that expects Compose services to start by default. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/features.html#features.docker-compose.skipping)
- **SB3-TEST-13:** Omit versions on `org.testcontainers` artifacts; Boot manages 1.18.3. Override it through the `testcontainers.version` property. Flag mixed Testcontainers versions. [source](https://docs.spring.io/spring-boot/docs/3.1.12/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates)

```java
@Testcontainers
@SpringBootTest
class RepositoryIT {
    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:15");
}
```

```java
@WebMvcTest(OrderController.class)
class OrderControllerTests {
    @Autowired MockMvc mvc;
    @MockBean OrderService service;

    @Test
    void returnsOrder() throws Exception {
        mvc.perform(get("/orders/42")).andExpect(status().isOk());
    }
}
```

## Not available on this line

`@MockitoBean`, `@MockitoSpyBean`, `MockMvcTester` and `RestTestClient`.
