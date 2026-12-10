---
applyTo: "**/application*.yml,**/application*.yaml,**/application*.properties,**/bootstrap*.yml,**/bootstrap*.yaml,**/bootstrap*.properties,**/*.java,**/*.kt"
---
# Configuration, profiles and property binding

Apply this guidance to configuration changes. Verify property names, defaults, binding and precedence against the detected Boot release's reference and configuration-property appendix.

- Inspect all affected profiles and externally supplied values before changing defaults. Preserve precedence among command-line arguments, environment variables, config files and imported config.
- Use the repository's supported configuration-properties binding style and validation. Test required values, invalid values and meaningful defaults.
- Keep secrets out of committed configuration. Document required variable names and safe local examples.
- Use environment-specific values through the established mechanism. Do not hardcode a production endpoint or activate a development profile in shared defaults.
- Check profile activation, config imports and multi-document YAML behavior for the actual release. Avoid introducing a legacy bootstrap mechanism or Spring Cloud assumptions without matching Cloud compatibility evidence.
- Express durations, sizes and enum values with the release-supported syntax. Avoid ambiguous units.
- Preserve encoding, resource filtering and placeholder escaping in Maven/Gradle. A `${...}` placeholder can be interpreted by more than one tool.
- Verify renamed or removed properties during upgrades. A property that remains in a file may be ignored at runtime; check binding or observed behavior rather than compilation alone.
- Keep operational changes, including port, context path, graceful shutdown, datasource pools and thread settings, tied to the deployment's requirements.

When a changed property is safety-critical, add a binding/configuration test or a narrowly scoped startup test that exercises the effective profile. Avoid committing real environment configuration.
