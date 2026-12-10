---
applyTo: "**/*.java,**/*.kt,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Spring Security and application trust boundaries

Apply this guidance when the task touches authentication, authorization or exposed interfaces. Resolve the actual Spring Security version and MVC/reactive stack; use the matching official Security and Boot documentation. Avoid pasting the newest security DSL into an older module.

- Preserve the repository's authentication model, identity provider and authorization policy. Keep security changes explicit and narrowly scoped.
- Verify filter-chain selection, order, request matching and unmatched-request behavior. Preserve method authorization where used.
- Keep CSRF, CORS, sessions, cookies, redirect handling and logout consistent with the actual browser/API flow. Any relaxation needs an explicit rationale and focused tests.
- Validate token signatures, issuer and intended audience using the established resource-server/client configuration. Avoid custom token parsing or home-grown cryptography.
- Use the supported password encoder and migration strategy when passwords are involved. Do not log passwords, tokens, private keys or complete authentication headers.
- Keep secrets in the repository's approved runtime secret mechanism. Supply names or safe placeholders in examples. Avoid placing secrets in source, context records, test snapshots or build arguments.
- Check access to management endpoints and error responses separately from application routes. Preserve least-privilege defaults.
- Add focused anonymous, authenticated and forbidden-path tests relevant to the change. Test the actual selected filter chain and method boundary; a mocked service alone cannot prove authorization.

If upgrading Security, verify removed configuration styles and replacement APIs against the matching migration guides. Keep that migration within the explicitly approved upgrade scope.
