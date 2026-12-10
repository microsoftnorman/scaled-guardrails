---
applyTo: "**/package.json,**/tsconfig*.json"
---
# React 19.2.9 line (19.2.x): platform

Apply only to packages whose resolved `react` version is 19.2.0 through 19.2.x; ignore this file for every other version.
Last verified: 2026-12-10 against React 19.2.9.
Primary sources: [React versions](https://react.dev/versions), [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide), [react-dom package.json at v19.2.9](https://raw.githubusercontent.com/facebook/react/v19.2.9/packages/react-dom/package.json).

## Baseline

| Item | Requirement | Source |
|---|---|---|
| `react`, `react-dom` | One exact version for both. `react-dom@19.2.9` peers on `react@^19.2.9` and depends on `scheduler@^0.27.0`. | [react-dom](https://raw.githubusercontent.com/facebook/react/v19.2.9/packages/react-dom/package.json) |
| RSC packages | `react-server-dom-webpack` (and `-parcel`, `-turbopack`) at the same version as `react`. The webpack package peers on `webpack@^5.59.0`. | [package.json](https://raw.githubusercontent.com/facebook/react/v19.2.9/packages/react-server-dom-webpack/package.json) |
| JSX transform | The new JSX transform is required for React 19 (for example `"jsx": "react-jsx"` in `tsconfig.json`). | [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide) |
| TypeScript types | `@types/react` and `@types/react-dom` at `^19.0.0`; run the `types-react-codemod` `preset-19`. | [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide) |
| Node.js | No official minimum found. `react` declares `engines.node >=0.10.0`, which cannot serve as a support statement. Use the Node line that the bundler and `eslint-plugin-react-hooks` 7.x (Node 18 or later) require. | [react](https://raw.githubusercontent.com/facebook/react/v19.2.9/packages/react/package.json), [CHANGELOG](https://github.com/facebook/react/blob/main/CHANGELOG.md) |
| Browsers | No official support matrix found in the sources checked. Follow the project's browserslist policy. | n/a |
| Bundler | RSC and Server Functions need a framework or bundler integration whose underlying APIs may change between 19.x minors. Pin React. | [Server Functions](https://react.dev/reference/rsc/server-functions) |
| `eslint-plugin-react-hooks` | 7.1.1 or later (Node 18 or later; ESLint 3 through 10 as peer). Flat config: `reactHooks.configs.flat.recommended`; legacy: `plugin:react-hooks/recommended`. | [README](https://github.com/facebook/react/blob/main/packages/eslint-plugin-react-hooks/README.md), [CHANGELOG](https://github.com/facebook/react/blob/main/packages/eslint-plugin-react-hooks/CHANGELOG.md) |
| React Compiler | `npm install -D babel-plugin-react-compiler@latest`; run it first in the Babel pipeline. `target` defaults to `'19'` and needs no runtime package. | [install](https://react.dev/learn/react-compiler/installation), [target](https://react.dev/reference/react-compiler/target) |
| Testing Library | `@testing-library/react` (main branch) peers on `react@^18 \|\| ^19` and `@testing-library/dom@^10.0.0`, with Node 18 or later. | [package.json](https://raw.githubusercontent.com/testing-library/react-testing-library/main/package.json) |
| `react-test-renderer` | Deprecated in React 19; `19.2.9` peers on `react@^19.2.9`. | [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide) |

## Support status

Checked on 2026-12-10: [react.dev/versions](https://react.dev/versions) lists 19.3 as the latest release, so 19.2 is the previous minor. The [versioning policy](https://react.dev/community/versioning-policy) backports security fixes to every affected major version and reserves patch releases for critical bugs and security fixes; it states no end-of-life dates for minors. Release 19.2.9 was published on 2026-10-14, the same day as 19.3.1, and carries the fixes for [GHSA-xqc2-xf4c-x3h3](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3) and [GHSA-h3gv-c5rc-p453](https://github.com/react/react/security/advisories/GHSA-h3gv-c5rc-p453). Plan the move to the latest minor.

## Version checks

1. Read `react` and `react-dom` in the nearest `package.json` (`dependencies`, `overrides`, `resolutions`) and then the lockfile entry (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `bun.lock`). Both must resolve to 19.2.x; otherwise ignore this folder.
2. In a monorepo, resolve each workspace package on its own.
3. Read the lockfile entries of `react-server-dom-*`, `@types/react`, `@types/react-dom`, `eslint-plugin-react-hooks`, `babel-plugin-react-compiler` and `@testing-library/react`.
4. Read `tsconfig*.json` `jsx` (`react-jsx` or `preserve` with a bundler that applies the new transform).

## Patch-level caveat

Peer and dependency ranges above come from the v19.2.9 tag; earlier 19.2.x patches can declare different ranges. A lockfile at 19.2.8 or lower still matches this line and fails `R19-SEC-1` when the app uses React Server Components.
