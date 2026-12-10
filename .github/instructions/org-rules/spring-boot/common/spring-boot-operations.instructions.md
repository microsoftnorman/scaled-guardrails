---
applyTo: "**/Dockerfile,**/Dockerfile.*,**/*docker-compose*.yml,**/*docker-compose*.yaml,**/compose*.yml,**/compose*.yaml,.github/workflows/**,**/deploy/**,**/deployment/**,**/k8s/**,**/helm/**,**/charts/**,**/application*.yml,**/application*.yaml,**/application*.properties"
---
# Operations, observability and packaging

Use the verified Boot context and matching Actuator, packaging and deployment documentation. Preserve the repository's operational contracts.

- Check Java runtime compatibility with the actual compiled output and Boot release. Use the existing packaging model and executable entry point.
- Verify plugin goals, layered-archive behavior, buildpack configuration and image requirements for the detected version before changing them.
- Treat native/AOT support as a separate compatibility surface. Use its actual build profile and relevant tests; JVM tests alone cannot establish native-image behavior.
- Preserve graceful termination, resource limits, startup behavior and signal delivery. Avoid adding privileged containers or embedding secrets in images.
- Expose only approved Actuator endpoints and protect them with the intended management/network/authentication boundary. Avoid publishing configuration, environment or heap information.
- Configure health, liveness and readiness around the deployment's actual failure model. Do not make liveness depend on a transient downstream outage without an explicit operational requirement.
- Use the observability APIs managed by the resolved stack. Avoid mixing unsupported tracing/metrics generations; preserve metric names and cardinality expectations.
- Keep logs useful and free of credentials or sensitive payloads. Use existing structured logging and correlation conventions.
- Validate deployment configuration separately from compilation. A smoke test must require a valid deployment URL and verify the intended deployed service; missing output must not fall back to a local server.
- Keep dependency/build changes scoped, use approved CI credentials and preserve existing gates. Do not weaken checks or deploy from a documentation-only onboarding task.

Verify relevant startup/shutdown, health and smoke behavior where execution is permitted. Report infrastructure gaps explicitly.
