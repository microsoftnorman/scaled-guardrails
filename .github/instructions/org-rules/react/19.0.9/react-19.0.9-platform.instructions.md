---
applyTo: "**/package.json,**/tsconfig*.json"
---
# React 19.0.9 line (19.0.x): platform

Apply only to packages whose resolved `react` version is 19.0.0 through 19.0.x; ignore it for every other version.
Last verified: 2026-12-10 against 19.0.9 (the patched release for every known React Server Components advisory).
Primary sources: [React 19 release post](https://react.dev/blog/2024/12/05/react-19), [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide), [GitHub release v19.0.9](https://github.com/react/react/releases/tag/v19.0.9).

## Baseline

| Item | Requirement | Source |
|---|---|---|
| React packages | `react` and `react-dom` at the same 19.0.x patch, 19.0.9 or later. `react-dom@19.0.9` declares peer `react@^19.0.9`. Pin both exactly. | [react-dom package.json at v19.0.9](https://raw.githubusercontent.com/facebook/react/v19.0.9/packages/react-dom/package.json) |
| JSX transform | The new JSX transform (`react/jsx-runtime`) is required. | [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide) |
| Module format | No UMD builds. Load React through a bundler or an ESM CDN. | [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide) |
| TypeScript types | `@types/react@^19.0.0` and `@types/react-dom@^19.0.0`. Run `npx types-react-codemod@latest preset-19 ./path` after the bump. | [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide) |
| RSC bundler packages | `react-server-dom-webpack` and `react-server-dom-turbopack` peer `react` and `react-dom` at `^19.0.9`; the webpack package also peers `webpack@^5.59.0`. These packages do not follow semver across minors; pin the React version. | [package.json at v19.0.9](https://raw.githubusercontent.com/facebook/react/v19.0.9/packages/react-server-dom-webpack/package.json), [server-components](https://react.dev/reference/rsc/server-components) |
| ESLint hooks plugin | `eslint-plugin-react-hooks` 6.1.1 or later with the `recommended-latest` preset, or 7.0.0 or later with `recommended`, adds the compiler-powered rules. 6.0.0 was released by mistake; skip it. | [plugin CHANGELOG](https://github.com/react/react/blob/main/packages/eslint-plugin-react-hooks/CHANGELOG.md) |
| React Compiler | Optional. `babel-plugin-react-compiler` 1.0 is stable, works on React 17 and later, and uses `target: '19'` by default (no extra runtime). | [Compiler 1.0 post](https://react.dev/blog/2025/10/07/react-compiler-1), [target](https://react.dev/reference/react-compiler/target) |
| Testing Library | `@testing-library/react` with `@testing-library/dom` installed explicitly. The main branch accepts `react` and `react-dom` `^18.0.0 \|\| ^19.0.0` and requires Node 18 or later. | [RTL package.json](https://github.com/testing-library/react-testing-library/blob/main/package.json) |
| Node and browsers | No official minimum appeared in the sources opened. Follow the bundler or framework baseline. | gap, see manifest |

## Support status

Verified 2026-12-10: react.dev lists 19.3 as the newest release (blog post dated 2026-09-09). The 19.0 line still receives security patches; 19.0.9 shipped 2026-10-14 ([release](https://github.com/react/react/releases/tag/v19.0.9)). The versioning policy reserves patch releases for critical bugs and security vulnerabilities ([policy](https://react.dev/community/versioning-policy)). `react.dev/versions` and the CHANGELOG list 19.0.7 as the last 19.0 patch, so 19.0.8 and 19.0.9 come from GitHub releases. No end-of-support date for 19.0 was found.

## Version checks

- Read `react` and `react-dom` from the lockfile (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `bun.lock`); both must resolve to 19.0.x and match each other.
- Read `react-server-dom-*`, `next` or another RSC framework in the same lockfile. When any is present, require React 19.0.9 or later (R19-SEC-1 in the rules file).
- Confirm `@types/react` and `@types/react-dom` resolve to major 19.
- Confirm `babel-plugin-react-compiler` (if present) is 1.x and that a `target` option, when set, is `'19'`.
- Resolved versions below 19.0.0 or at 19.1.0 and above belong to another version folder.
