---
applyTo: "**/package.json,**/tsconfig*.json"
---
# React 17.0.2 line (17.x): platform

Apply only to packages whose resolved `react` and `react-dom` version is 17.0.0 through 17.0.x; ignore it for every other version.
Last verified: 2026-12-10 against React 17.0.2 (the last 17.x release).
Primary sources: [react.dev/versions](https://react.dev/versions), [versioning policy](https://react.dev/community/versioning-policy), [React v17 post](https://legacy.reactjs.org/blog/2020/10/20/react-v17.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [17.reactjs.org](https://17.reactjs.org/).

## Baseline

| Item | Requirement | Source |
|---|---|---|
| `react` + `react-dom` | Same exact version. React 17 adds no developer-facing features; it changes the event system and effect timing to allow gradual upgrades. | [React v17 post](https://legacy.reactjs.org/blog/2020/10/20/react-v17.html) |
| Browsers | `Map`, `Set` and `requestAnimationFrame` are required (also in tests). The 17 docs page still carries the React 16 wording; use `core-js` and `raf/polyfill`. 17.0.1 fixed an IE11 crash, so IE11 targets need 17.0.1 or later. | [environment requirements](https://17.reactjs.org/docs/javascript-environment-requirements.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md) |
| Node | The React 17 docs publish no Node minimum. The bundler and test runner set it. | [17.reactjs.org](https://17.reactjs.org/) |
| JSX transform | Classic stays supported with no removal planned. The automatic runtime (`react/jsx-runtime`, `react/jsx-dev-runtime`) exists from 17.0.0 and needs Babel 7.9.0+, TypeScript 4.1+ or Flow 0.126.0+. Create React App 4.0.0+, Next.js 9.5.3+ and Gatsby 2.24.5+ enable it for compatible React versions. | [JSX transform post](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html) |
| TypeScript types | `@types/react` 17.x and `@types/react-dom` 17.x. The `@types/react@17.0.0` manifest declares `typeScriptVersion` 3.3 and recent 17.0.x patches (17.0.94) declare 5.6, so pin the patch that matches the repository's TypeScript. | [17.0.0](https://unpkg.com/@types/react@17.0.0/package.json), [17.0.94](https://unpkg.com/@types/react@17/package.json) |
| `eslint-plugin-react-hooks` | `rules-of-hooks` and `exhaustive-deps`; the package declares only an `eslint` peer (3 through 8 in 4.6.2). The v17 RC post names `exhaustive-deps` as the rule that warns about reading `ref.current` in an effect cleanup. | [4.6.2](https://unpkg.com/eslint-plugin-react-hooks@4.6.2/package.json), [v17 RC post](https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html) |
| Testing Library | `@testing-library/react` 12.1.5 declares peers `react <18.0.0` and `react-dom <18.0.0`; 9.5.0, 10.4.9 and 11.2.7 declare `*`. Version 13 requires React 18. | [12.1.5](https://unpkg.com/@testing-library/react@12.1.5/package.json), [13.4.0](https://unpkg.com/@testing-library/react@13.4.0/package.json) |
| Enzyme | enzymejs lists official adapters through React 16 only. The community `@wojtekmaj/enzyme-adapter-react-17` 0.8.0 peers `react ^17.0.0-0`. | [enzyme](https://enzymejs.github.io/enzyme/), [adapter](https://unpkg.com/@wojtekmaj/enzyme-adapter-react-17@0.8.0/package.json) |
| External store shim | `use-sync-external-store` 1.2.0 peers `^16.8.0 \|\| ^17.0.0 \|\| ^18.0.0`. | [package.json](https://unpkg.com/use-sync-external-store@1.2.0/package.json) |

## Support status

Verified 2026-12-10. [react.dev/versions](https://react.dev/versions) lists 17.0.2 (March 2021) as the last 17.x release, 19.3 as the latest version, and serves the 17 docs from a legacy site ("versions 17 and below are hosted on legacy sites"). The [versioning policy](https://react.dev/community/versioning-policy) reserves patch releases for critical bugs and security and says a security fix is backported to every affected major. No end-of-support date for 17.x appears on either page. Treat 17.x as legacy: no 17.x release is published after 17.0.2, so a security fix that lands after that date reaches 17.x only through a backport the policy describes, and an application that needs a newer fix upgrades the major.

Release notes for the patches: 17.0.1 fixes an IE11 crash; 17.0.2 removes an unused dependency that caused a `SharedArrayBuffer` warning ([CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)).

## Version checks

1. Read `react` and `react-dom` in the package's `package.json`, then confirm the resolved versions in the lockfile (`package-lock.json` `node_modules/react`, `yarn.lock`, `pnpm-lock.yaml`). Both must resolve to 17.x; a 17 `react` with a 16 `react-dom` is a mismatch.
2. Read `react-test-renderer`, `@types/react`, `@types/react-dom` and `eslint-plugin-react-hooks` in the same files.
3. Confirm the entry point: `ReactDOM.render` or `ReactDOM.hydrate` from `react-dom`. An import from `react-dom/client` signals React 18 code.
4. Check the Babel preset (`runtime`), the `tsconfig` `jsx` value and the lint config to learn which JSX transform runs.

Patch caveat: the facts here were verified against 17.0.2. A module on 17.0.0 lacks the 17.0.1 IE11 fix and the 17.0.2 dependency cleanup; move it to 17.0.2.
