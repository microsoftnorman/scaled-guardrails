---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts"
---
# Spring Boot 3.4.13 line (3.4.x): testing

Apply only to modules whose resolved Spring Boot version is 3.4.0 through 3.4.x; ignore it for every other version.
Last verified: 2026-12-10 against 3.4.13.
Primary sources: [3.4 testing reference](https://docs.spring.io/spring-boot/3.4/reference/testing/spring-boot-applications.html), [3.4 release notes](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes), [Spring Framework 6.2.x API](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/allclasses-index.html).

- **SB3-TEST-1:** Replace beans with `@MockitoBean` and `@MockitoSpyBean` from `org.springframework.test.context.bean.override.mockito`. Boot 3.4 deprecates `@MockBean` and `@SpyBean` for removal. Declare them on test fields or at type level with `types`. Only singleton beans can be mocked, and `@MockitoBean` is unsupported on `@Configuration` classes. Flag: `org.springframework.boot.test.mock.mockito.MockBean` or `SpyBean` in changed test code. [source](https://docs.spring.io/spring-boot/3.4/api/java/org/springframework/boot/test/mock/mockito/MockBean.html), [Javadoc](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/test/context/bean/override/mockito/MockitoBean.html)
- **SB3-TEST-2:** Start real infrastructure with `@Testcontainers` and `@ServiceConnection` on a container field, with `spring-boot-testcontainers` as a test dependency. Use `@DynamicPropertySource` for properties a service connection cannot cover, and a `DynamicPropertyRegistrar` bean for shared containers. Flag: `DynamicPropertyRegistry` injected into a `@Bean` method (it fails by default in 3.4), and hard-coded JDBC URLs that target a developer database. [source](https://docs.spring.io/spring-boot/3.4/reference/testing/testcontainers.html)
- **SB3-TEST-3:** Pick the narrowest slice: `@WebMvcTest`, `@DataJpaTest`, `@JdbcTest`, `@JsonTest`, `@RestClientTest`, `@DataMongoTest` and the rest of the slice family. Use `@SpringBootTest` for end-to-end wiring. Add test-only beans with a nested `@TestConfiguration`, which extends the primary configuration. Flag: `@SpringBootTest` on a test that only exercises a controller or repository. [source](https://docs.spring.io/spring-boot/3.4/reference/testing/spring-boot-applications.html)
- **SB3-TEST-4:** Test MVC endpoints with `MockMvcTester` (AssertJ style, auto-configured when AssertJ is on the classpath), `MockMvc` or `WebTestClient` under `@AutoConfigureMockMvc`, and use `webEnvironment = RANDOM_PORT` with `TestRestTemplate` or `WebTestClient` for a running server. Flag: a fixed `server.port` in tests. [source](https://docs.spring.io/spring-boot/3.4/reference/testing/spring-boot-applications.html)
- **SB3-TEST-5:** Rely on `spring-boot-starter-test` for JUnit Jupiter 5.11, AssertJ 3.26, Hamcrest, Mockito 5.14, JSONassert, JsonPath and Awaitility. Write tests with `org.junit.jupiter.api` and assert with AssertJ. Use Awaitility for asynchronous assertions. Flag: `org.junit.Test`, `@RunWith`, and `Thread.sleep` as a wait. [source](https://docs.spring.io/spring-boot/3.4/reference/testing/test-scope-dependencies.html)
- **SB3-TEST-6:** Run the commands that CI already uses (`./mvnw verify` or `./gradlew check`) and report their real outcome. Flag: a claim of passing tests without a command and result. [source](https://docs.spring.io/spring-boot/3.4/maven-plugin/index.html)

```java
@WebMvcTest(OrderController.class)
class OrderControllerTests {
    @Autowired MockMvcTester mvc;
    @MockitoBean OrderService service;

    @Test
    void returnsOrder() {
        given(service.find(1L)).willReturn(new Order(1L));
        assertThat(mvc.get().uri("/orders/1")).hasStatusOk();
    }
}
```

```java
@SpringBootTest
@Testcontainers
class RepositoryIT {
    @Container @ServiceConnection
    static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16");
}
```

Old form to remove in changed lines: `@MockBean OrderService service;` and `@Bean` methods that take a `DynamicPropertyRegistry`.
