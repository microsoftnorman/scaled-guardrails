---
applyTo: "**/package.json,**/tsconfig*.json"
---
# React 16.14.0 line (16.x): platform

Apply only to packages whose resolved `react` and `react-dom` version is 16.0.0 through 16.14.x; ignore it for every other version.
Last verified: 2026-12-10 against React 16.14.0 (the last 16.x release).
Primary sources: [react.dev/versions](https://react.dev/versions), [versioning policy](https://react.dev/community/versioning-policy), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [16.reactjs.org](https://16.reactjs.org/).

## Baseline

| Item | Requirement | Source |
|---|---|---|
| `react` + `react-dom` | Same exact version. Hooks work only when every React package (`react`, `react-dom`, `react-test-renderer`) is 16.8.0 or higher. | [16.8 post](https://legacy.reactjs.org/blog/2019/02/06/react-v16.8.0.html) |
| Browsers | IE 9 and above with polyfills. React 16 depends on `Map`, `Set` and `requestAnimationFrame` (also in tests); use `core-js` and `raf/polyfill`. | [environment requirements](https://16.reactjs.org/docs/javascript-environment-requirements.html), [react-dom](https://16.reactjs.org/docs/react-dom.html) |
| Node | The React 16 docs publish no Node minimum. The bundler and test runner set it. | [16.reactjs.org](https://16.reactjs.org/) |
| JSX transform | Classic (`React.createElement`, `React` in scope) on every 16.x. The automatic runtime (`react/jsx-runtime`) exists from 16.14.0 and needs Babel 7.9.0+ or TypeScript 4.1+. Create React App 4.0.0+, Next.js 9.5.3+ and Gatsby 2.24.5+ enable it for compatible React versions. | [JSX transform post](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html) |
| TypeScript types | `@types/react` 16.x and `@types/react-dom` 16.x. The `@types/react@16.14.69` manifest declares `typeScriptVersion` 5.2, so a repository on an older TypeScript pins an older 16.x patch of the types. | [@types/react](https://unpkg.com/@types/react@16.14.69/package.json) |
| `eslint-plugin-react-hooks` | Ships from 16.8.0; `exhaustive-deps` from 16.8.3. The package declares only an `eslint` peer (3 through 8 in 4.6.2). | [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [4.6.2](https://unpkg.com/eslint-plugin-react-hooks@4.6.2/package.json) |
| Testing Library | `@testing-library/react` 12.1.5 declares peers `react <18.0.0` and `react-dom <18.0.0`; 9.5.0, 10.4.9 and 11.2.7 declare `*`. Version 13 requires React 18. | [12.1.5](https://unpkg.com/@testing-library/react@12.1.5/package.json), [13.4.0](https://unpkg.com/@testing-library/react@13.4.0/package.json) |
| Enzyme | `enzyme-adapter-react-16` (enzymejs lists it for `^16.4.0-0`; 1.15.8 peers `^16.0.0-0`). | [enzyme](https://enzymejs.github.io/enzyme/), [adapter](https://unpkg.com/enzyme-adapter-react-16@1.15.8/package.json) |
| External store shim | `use-sync-external-store` 1.2.0 peers `^16.8.0 \|\| ^17.0.0 \|\| ^18.0.0`. | [package.json](https://unpkg.com/use-sync-external-store@1.2.0/package.json) |

## Support status

Verified 2026-12-10. [react.dev/versions](https://react.dev/versions) lists 16.14.0 (October 2020) as the last 16.x release, 19.3 as the latest version, and serves the 16 docs from a legacy site ("versions 17 and below are hosted on legacy sites"). The [versioning policy](https://react.dev/community/versioning-policy) reserves patch releases for critical bugs and security and says a security fix is backported to every affected major. No end-of-support date for 16.x appears on either page. Treat 16.x as legacy: no 16.x patch is published after 16.14.0, so a new React vulnerability fix may require an upgrade.

Server rendering on 16.0.0 through 16.3.x needs the CVE-2018-6341 fix: `react-dom` 16.4.2, or the backports 16.0.1, 16.1.2, 16.2.1 and 16.3.3 ([CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)). Release 16.6.2 was published broken; skip it.

## Version checks

1. Read `dependencies` in the package's `package.json` for `react` and `react-dom`, then confirm the resolved version in the lockfile (`package-lock.json` `node_modules/react`, `yarn.lock`, `pnpm-lock.yaml`). Both must resolve to 16.x.
2. Read `react-test-renderer`, `@types/react`, `@types/react-dom` and `eslint-plugin-react-hooks` in the same files.
3. Tag-gate every API with the first minor in `react-16.14.0-rules`: hooks need 16.8.0, `lazy`/`Suspense`/`memo` need 16.6.0, `createContext` needs 16.3.0, the automatic JSX runtime needs 16.14.0. Confirm the resolved minor before using one.
4. Check the Babel preset (`runtime`), `tsconfig` `jsx` value and lint config for the JSX transform.

Patch caveat: version-specific facts were verified against the 16.14.0 CHANGELOG entries and docs. For a module below 16.14.0, apply only the items whose tag is at or below its resolved minor.
