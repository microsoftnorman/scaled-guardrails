---
applyTo: "**/*.java,**/*.kt"
---
# Application code and container behavior

Use the verified module context and the release's core-features and auto-configuration documentation. Preserve the repository's architecture and supported Java/Kotlin level.

- Use constructor injection for required collaborators. Keep dependencies explicit and objects independently testable. Avoid new field injection, global application-context lookups and mutable static service state.
- Keep component scanning within the application's intended packages. Review effects on bean discovery before moving an entry point or adding scanning annotations.
- Let Boot auto-configuration supply defaults where appropriate. Before adding a bean or excluding auto-configuration, check the exact conditions and back-off behavior for this version.
- Preserve bean names, qualifiers, scopes and conditional configuration that callers depend on. Do not enable bean overriding or circular references to conceal a design problem.
- Bind related application settings through validated configuration properties using the binding style supported by the detected release. Avoid scattering new property lookups across business logic.
- Keep domain logic separate from framework integration where the existing design supports it. Add seams at external collaborators when tests need them; avoid broad architectural rewrites.
- Respect proxy semantics for transactions, caching, async execution and method authorization. Verify self-invocation, visibility and final-class limitations against the resolved Framework and language setup.
- For Kotlin, inspect the existing Spring/JPA compiler plugins, nullability settings and supported coroutine integration before changing class or method declarations.
- Preserve lifecycle ordering, resource cleanup and graceful shutdown. Avoid starting unmanaged threads or making remote calls in constructors.
- Confirm availability before introducing records, virtual threads, AOT/native features or newer annotations. Verify imports for the module's dependency graph, including javax/jakarta boundaries.
- Surface failures using established logging and exception conventions. Do not return an empty result or swallow an exception merely to hide an infrastructure failure.

For legacy behavior, write a focused characterization test around the change boundary before refactoring. Keep intentional behavior changes explicit.
