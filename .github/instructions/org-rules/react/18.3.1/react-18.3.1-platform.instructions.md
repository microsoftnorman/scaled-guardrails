---
applyTo: "**/package.json,**/tsconfig*.json"
---
# React 18.3.1 platform baseline

Apply only to packages whose resolved `react` and `react-dom` version is 18.0.0 through 18.3.x; ignore it for every other version.
Last verified: 2026-12-10 against React 18.3.1.
Primary sources: [18.react.dev](https://18.react.dev), [React v18 post](https://react.dev/blog/2022/03/29/react-v18), [React 18 upgrade guide](https://react.dev/blog/2022/03/08/react-18-upgrade-guide), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [versioning policy](https://react.dev/community/versioning-policy).

## Baseline

| Item | Requirement | Source |
|---|---|---|
| `react` + `react-dom` | Same version on both. `react-dom@18.3.1` declares peer `react@^18.3.1` and depends on `scheduler@^0.22.0`. | [react-dom package.json](https://raw.githubusercontent.com/facebook/react/v18.3.1/packages/react-dom/package.json) |
| Client entry | `react-dom/client` exports `createRoot` and `hydrateRoot`. | [createRoot](https://18.react.dev/reference/react-dom/client/createRoot) |
| Browsers | Internet Explorer is unsupported. React 18 needs `Promise`, `Symbol` and `Object.assign`; polyfill them for older targets. | [React v18 post](https://react.dev/blog/2022/03/29/react-v18) |
| Node | `react-dom@18.3.1` publishes no `engines` field. Take the Node minimum from the bundler or framework. | [react-dom package.json](https://raw.githubusercontent.com/facebook/react/v18.3.1/packages/react-dom/package.json) |
| JSX transform | Configure the automatic runtime (`react/jsx-runtime`). React 19 requires it, so a module that still uses the classic transform breaks on upgrade. | [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide) |
| TypeScript types | `@types/react@^18` and `@types/react-dom@^18`. `children` is no longer implicit in these typings. | [Upgrade guide](https://react.dev/blog/2022/03/08/react-18-upgrade-guide) |
| Lint | `eslint-plugin-react-hooks` with `rules-of-hooks` and `exhaustive-deps`, alongside StrictMode. | [Rules of React](https://react.dev/reference/rules) |
| Testing | `@testing-library/react` 13 or later (13.0.0 added React 18 support and dropped React 17). | [RTL v13.0.0](https://github.com/testing-library/react-testing-library/releases/tag/v13.0.0) |
| Test renderer | `react-test-renderer@18.3.1` peers `react@^18.3.1`. | [package.json](https://raw.githubusercontent.com/facebook/react/v18.3.1/packages/react-test-renderer/package.json) |

Patch caveat: the React 19 deprecation warnings listed in `react-18.3.1-rules` ship from 18.3.0. Releases 18.0.0 through 18.2.0 do not emit them, and `act` is exported from `react` only from 18.3.1 ([CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)).

## Support status

Verified 2026-12-10 on [react.dev/community/versioning-policy](https://react.dev/community/versioning-policy) and [react.dev/versions](https://react.dev/versions). The policy page publishes no end-of-support dates. It states that a security vulnerability gets a backported fix for every affected major version. It also states that React adds development warnings before breaking changes, so an app that is warning-free on the latest release is compatible with the next major.

`react.dev/versions` lists 19.3 as the latest version (v19.3.0, 2026-09-09) and 18.react.dev as the React 18 archive. The 18.x releases listed are v18.3.1 (2024-04-26, the newest 18.x entry in the CHANGELOG on the verification date), v18.3.0 (2024-04-25), v18.2.0 (2022-06-14), v18.1.0 (2022-04-26) and v18.0.0 (2022-03-29). This file makes no claim that further 18.x releases will ship.

## Version checks

1. Read `dependencies`, `devDependencies` and `peerDependencies` in the package's `package.json` for `react`, `react-dom`, `@types/react`, `@types/react-dom`, `@testing-library/react` and `eslint-plugin-react-hooks`.
2. Confirm the resolved version in the lockfile (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `bun.lock`) or in `node_modules/react/package.json`. A range such as `^18.2.0` resolves to 18.3.1 on a fresh install, which enables the 18.3 warnings.
3. Require `react` and `react-dom` to resolve to the same 18.x.y. Report a mismatch and stop.
4. If `react` resolves to a 19.x, canary or experimental build (a framework can bundle its own), stop and use the matching version file.
5. In a monorepo, resolve each workspace package on its own. Do not reuse another package's version.
6. Check that `compilerOptions.jsx` in `tsconfig*.json` is `react-jsx` or `react-jsxdev`, and that any Babel, SWC or esbuild JSX setting selects the automatic runtime. Flag the classic runtime.
