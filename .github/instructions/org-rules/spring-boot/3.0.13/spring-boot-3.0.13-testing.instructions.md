---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts"
---
# Spring Boot 3.0.13 line (3.0.x): testing

Apply only to modules whose resolved Spring Boot version is 3.0.0 through 3.0.x; ignore it for every other version.
Last verified: 2026-12-10 against Spring Boot 3.0.13.
Primary sources: [3.0.13 testing reference](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/features.html#features.testing), [dependency versions](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/dependency-versions.html#appendix.dependency-versions.coordinates), [Failsafe](https://maven.apache.org/surefire/maven-failsafe-plugin/).

- **SB3-TEST-3:** Replace Flapdoodle embedded MongoDB with the Flapdoodle project's own auto-configuration library or Testcontainers. Boot 3.0 removed its auto-configuration and dependency management. Testcontainers is not in the 3.0.13 dependency table, so pin its version explicitly. Flag tests that expect Boot to auto-configure embedded Mongo. [source](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide#embedded-mongodb)
- **SB3-TEST-4:** Mock beans with `@MockBean` and wrap beans with `@SpyBean`, both from `org.springframework.boot.test.mock.mockito`. Flag `@MockitoBean` and `@MockitoSpyBean`. `@MockBean` cannot change a bean that runs during context refresh. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/features.html#features.testing.spring-boot-applications.mocking-beans)
- **SB3-TEST-5:** Depend on `spring-boot-starter-test` with `test` scope. It brings JUnit Jupiter 5.9.3, Mockito 4.8.1, AssertJ 3.23.1, Awaitility 4.2.0 and JsonPath 2.7.0. Write tests with `org.junit.jupiter.api` and AssertJ assertions. Flag `org.junit.Test` and `@RunWith` unless the module declares `junit-vintage-engine`. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/features.html#features.testing)
- **SB3-TEST-6:** Pick the narrowest slice: `@WebMvcTest` with `@MockBean` collaborators, `@DataJpaTest`, `@JdbcTest`, `@JsonTest`, `@RestClientTest`. Use `@SpringBootTest` only when the test needs the whole context. Flag `@SpringBootTest` on a test that exercises one controller or one repository. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/features.html#features.testing.spring-boot-applications.autoconfigured-tests)
- **SB3-TEST-7:** Drive the web layer through `MockMvc` (`@AutoConfigureMockMvc`), `WebTestClient` (`@AutoConfigureWebTestClient`) or `TestRestTemplate` with `webEnvironment = RANDOM_PORT`. Flag `new RestTemplate()` or a hard-coded port in tests. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/features.html#features.testing.utilities.test-rest-template)
- **SB3-TEST-8:** Inject container-provided settings with a static `@DynamicPropertySource` method, which registers them as an environment property source. Flag fixed JDBC URLs or ports in `src/test/resources`. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/features.html#features.testing.utilities.test-property-values)
- **SB3-TEST-9:** Share one context configuration across test classes. `@MockBean` and `@SpyBean` change the cache key, so each distinct set creates another context. Put common mocks in a shared base class or `@TestConfiguration`. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/features.html#features.testing.spring-boot-applications.mocking-beans)
- **SB3-TEST-10:** Use `@SpringBootTest(useMainMethod = UseMainMethod.ALWAYS)` when the test must run `main`. By default the main method is not used. [source](https://docs.spring.io/spring-boot/docs/3.0.13/reference/html/features.html#features.testing.spring-boot-applications.using-main)
- **SB3-TEST-11:** Keep unit tests in Surefire (`*Test`, `*Tests`, `Test*`, `*TestCase`) and run integration tests with Failsafe through `mvn verify`. For Gradle, call `useJUnitPlatform()` on every `Test` task, including a separate `integrationTest` task. Flag a build whose integration tests run only under Surefire. [Surefire](https://maven.apache.org/surefire/maven-surefire-plugin/examples/inclusion-exclusion.html), [Gradle testing](https://docs.gradle.org/7.6.4/userguide/java_testing.html)

```java
@WebMvcTest(OrderController.class)
class OrderControllerTests {
    @Autowired MockMvc mvc;
    @MockBean OrderService service;

    @Test
    void returnsOrder() throws Exception {
        given(service.find("42")).willReturn(new Order("42"));
        mvc.perform(get("/orders/42")).andExpect(status().isOk());
    }
}
```

```java
@Testcontainers
@SpringBootTest
class RepositoryIT {
    @Container static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:15");

    @DynamicPropertySource
    static void props(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url", db::getJdbcUrl);
        r.add("spring.datasource.username", db::getUsername);
        r.add("spring.datasource.password", db::getPassword);
    }
}
```

## Not available on this line

`@ServiceConnection`, `@ImportTestcontainers`, the `spring-boot-testcontainers` module, `spring.docker.compose.*`, `@MockitoBean`, `@MockitoSpyBean`, `MockMvcTester` and `RestTestClient`.
