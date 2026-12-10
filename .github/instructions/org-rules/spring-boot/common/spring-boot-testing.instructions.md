---
applyTo: "**/src/test/**,**/src/integrationTest/**,**/pom.xml,**/*.gradle,**/*.gradle.kts,**/*.java,**/*.kt"
---
# Tests and safe changes

Resolve the module's actual Boot test modules, JUnit, mocking library and test-plugin versions. Verify annotation imports and test-starter coordinates against version-matched official documentation. Mock-bean APIs, test packages and supported test engines vary by release.

- Before a legacy refactor, capture observable behavior around the affected boundary. For a bug fix, add a reproduction that fails for the defect.
- Use plain unit tests for isolated logic. Use the narrowest appropriate Spring test slice for framework behavior. Reserve full application contexts for interactions that need them.
- Ensure a slice actually includes the configuration under test, including security and serialization. Avoid mocks that bypass the behavior the test claims to verify.
- Test changed binding, validation, HTTP, persistence, transaction and authorization contracts at their real boundaries. Include relevant failure and recovery cases.
- Keep external services controlled using the repository's established fakes, stubs or containers. Use version-supported service-connection features only where available; preserve the existing alternative on older releases.
- Do not require live production services, committed credentials or arbitrary public network access. Record unavailable infrastructure instead of replacing the test with an unconditional pass.
- Keep tests deterministic: control clocks and IDs where needed, avoid shared mutable state, bound waits, and isolate ports and data. Avoid sleep-based synchronization.
- Preserve context caching where practical. Do not use blanket context resets or load the whole app to hide a poorly isolated test.
- Run the repository wrapper command for the affected tests first, then the relevant integration/build checks. Understand Maven Surefire versus Failsafe and Gradle source sets/tasks; `test` may omit integration tests.
- Inspect that tests were discovered and executed. A build with zero selected tests or disabled tasks is not evidence that behavior passed.
- Never remove assertions, disable a failing test, skip verification or report a command as passed merely to finish the task.

Describe the actual validation performed and any gaps. Where permitted, verify a new regression test fails before the fix and passes after it without reverting unrelated work.
