---
applyTo: "**/*.java,**/*.kt,**/*.sql,**/application*.yml,**/application*.yaml,**/application*.properties,**/db/migration/**,**/db/changelog/**"
---
# Persistence, transactions and migrations

Apply this guidance to persistence changes. Resolve Spring Data, the persistence provider, database driver and migration-tool versions from the actual graph; use their matching official documentation.

- Preserve the project's JPA, JDBC, R2DBC or other persistence model. Avoid adding an ORM or reactive driver to solve an unrelated change.
- Put transaction boundaries around coherent operations using existing service conventions. Verify propagation, rollback rules, read-only semantics and the selected transaction manager. Account for proxy/self-invocation behavior.
- Do not assume a database transaction makes remote calls or messages atomic. Use the established consistency/retry/outbox design where needed.
- Use parameter binding for queries. Preserve pagination ordering, query semantics, locking and concurrency expectations. Inspect query-count and fetch-plan effects for changed relationships.
- Keep entities and persistence concerns behind the existing public API boundary. Avoid accidental lazy loading or query execution during serialization.
- Use the module's existing Flyway or Liquibase workflow. Add forward-compatible migrations; preserve migrations already applied to shared environments. Separate data backfills from blocking schema changes when necessary.
- Do not enable destructive schema recreation or change production schema management as a workaround. Keep test database settings isolated.
- Check naming, dialect and identifier-generation behavior against the resolved provider version. Do not carry assumptions across a Hibernate or Boot upgrade.
- Test database-specific behavior with the repository's supported database or container setup. An in-memory substitute alone cannot establish dialect, locking or migration compatibility.
- Verify rollback, constraints, concurrent updates and migration behavior to the extent the change affects them. Respect the repository's test transaction model and do not assume production transactions behave like rolled-back tests.
