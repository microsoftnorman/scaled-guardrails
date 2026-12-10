---
applyTo: "**/*.test.*,**/*.spec.*,**/__tests__/**,**/package.json"
---
# React 18.3.1 testing rules

Apply only to packages whose resolved `react` and `react-dom` version is 18.0.0 through 18.3.x; ignore it for every other version. Rules marked 18.3 apply from 18.3.0 and R18-TEST-3 from 18.3.1. R18-TEST-3 and R18-TEST-4 cover the 18.3 test-utils warnings.
Last verified: 2026-12-10 against React 18.3.1.
Primary sources: [18.react.dev act](https://18.react.dev/reference/react/act), [react-dom/test-utils warning](https://react.dev/warnings/react-dom-test-utils), [RTL v13.0.0](https://github.com/testing-library/react-testing-library/releases/tag/v13.0.0), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

## Rules

- **R18-TEST-1:** Test components with `@testing-library/react` 13 or later. 13.0.0 added React 18 support, renders through `createRoot` and dropped React 17. Do not pass `legacyRoot: true`; the release notes say the legacy root logs warnings on 18. Flag: `@testing-library/react` below 13 in a package on React 18; `legacyRoot: true`. [RTL v13.0.0](https://github.com/testing-library/react-testing-library/releases/tag/v13.0.0)
- **R18-TEST-2:** Write new component tests with React Testing Library. Do not add new `react-test-renderer`, `react-test-renderer/shallow` or Enzyme tests. `react-test-renderer@18.3.1` still installs and peers `react@^18.3.1`, but React 19 deprecates it and removes the `shallow` export, which on 18 only re-exports `react-shallow-renderer`. Flag: new imports of those modules. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [RTL intro](https://testing-library.com/docs/react-testing-library/intro/)
- **R18-TEST-3:** Import `act` from `react`, which exports it from 18.3.1. 18.3 logs that `ReactDOMTestUtils.act` is deprecated in favor of `React.act`. On 18.0.0 through 18.3.0 `react` has no `act`, and `react-dom/test-utils` is the only source. Flag: `act` imported from `react-dom/test-utils` on 18.3.1 or later. [Warning page](https://react.dev/warnings/react-dom-test-utils)
  ```tsx
  import { act } from 'react';
  await act(async () => { root.render(<Counter />); });
  ```
- **R18-TEST-4:** Replace every other `react-dom/test-utils` helper with React Testing Library: `renderIntoDocument`, `Simulate`, `mockComponent`, `isElement`, `isElementOfType`, `isDOMComponent`, `isCompositeComponent`, `isCompositeComponentWithType`, `findAllInRenderedTree` and the `scry*` and `find*` helpers. 18.3 logs that `ReactDOMTestUtils` is deprecated, and React 19 removes them. Use `render` and `fireEvent` in their place. Flag: any import from `react-dom/test-utils`. [Warning page](https://react.dev/warnings/react-dom-test-utils)
- **R18-TEST-5:** Set `global.IS_REACT_ACT_ENVIRONMENT = true` in the test setup file when tests call `act` without React Testing Library, which sets it already. Without it React logs "The current testing environment is not configured to support act(...)". The upgrade guide sets it to `false` for end-to-end tests. Flag: that warning in test output; the flag set to `true` in an end-to-end suite. [act](https://18.react.dev/reference/react/act), [Upgrade guide](https://react.dev/blog/2022/03/08/react-18-upgrade-guide)
- **R18-TEST-6:** Wrap renders and event dispatches in `await act(async () => ...)`. The docs recommend the async form because the sync form does not work in every case. Flag: `act(() => ...)` around code that schedules asynchronous work. [act](https://18.react.dev/reference/react/act)
- **R18-TEST-7:** Attach the container to `document.body` before dispatching DOM events when a test uses a bare `createRoot`. Events dispatched on a detached container do not reach React. React Testing Library does this. Flag: `document.createElement('div')` passed to `createRoot` without `appendChild`. [act](https://18.react.dev/reference/react/act)

## Setup snippet

```ts
// test setup file, used when tests call act directly
global.IS_REACT_ACT_ENVIRONMENT = true;
```

## Notes

- The installation guide for current React Testing Library releases lists `@testing-library/dom` as a peer dependency and `@types/react` plus `@types/react-dom` for TypeScript. [RTL intro](https://testing-library.com/docs/react-testing-library/intro/)
- StrictMode re-runs Effects in development. A test that counts Effect calls must account for the extra setup and cleanup (R18-STRICT-1). [StrictMode](https://18.react.dev/reference/react/StrictMode)

## Review checklist

- [ ] `@testing-library/react` is 13 or later.
- [ ] No `legacyRoot: true`.
- [ ] `act` comes from `react` on 18.3.1 and later.
- [ ] No `react-dom/test-utils` import.
- [ ] No new `react-test-renderer` or Enzyme test.
- [ ] `IS_REACT_ACT_ENVIRONMENT` set once in setup for bare `act`.
