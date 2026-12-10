---
applyTo: "**/*.java,**/*.kt,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# HTTP, MVC and WebFlux

Apply this file to web-related changes only. Resolve the module's actual web stack and consult its version-matched documentation before choosing an API.

- Preserve the existing MVC or reactive programming model. Avoid adding both web stacks or moving a blocking handler to a reactive API without an explicit design decision.
- Keep HTTP adapters focused on parsing, validation, authorization boundaries and response mapping. Reuse existing service boundaries.
- Preserve paths, status codes, response shapes, serialization, content negotiation and pagination contracts. Capture changed contracts in focused tests.
- Validate external inputs with the supported Bean Validation integration. Check constraints on nested objects and method parameters. Use the module's javax/jakarta namespace.
- Use the project's centralized exception mapping. Introduce problem-detail APIs only when supported and consistent with the public contract. Keep internal exception details and secrets out of responses.
- Use the configured HTTP client pattern and version-supported timeouts. Review connection reuse, cancellation, bounded retries and retry safety for non-idempotent operations.
- In reactive code, keep blocking I/O off event-loop threads and use supported bridges when unavoidable. Preserve request context, cancellation and backpressure; avoid manual `subscribe()` in request-handling business logic.
- Preserve upload limits, proxy/header trust settings, cookies and session behavior. Do not trust forwarded headers without the deployment's proxy boundary.
- Check CORS and CSRF changes with the security guidance. Do not broaden them to make a test pass.

Use a version-supported web test slice or integration test for relevant success, validation, authorization and error behavior. Choose MockMvc, WebTestClient or the repository's existing client based on the actual stack.
