---
applyTo: "**/*.test.*,**/*.spec.*,**/__tests__/**,**/package.json"
---
# React 19.1.10 line (19.1.x): testing

Apply only to packages whose resolved `react` version is 19.1.0 through 19.1.x; ignore it for every other version.
Last verified: 2026-12-10 against 19.1.10.
Primary sources: [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide), [act reference](https://react.dev/reference/react/act), [react-dom/test-utils warning](https://react.dev/warnings/react-dom-test-utils), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

- **R19-TEST-1:** Test with `@testing-library/react` and install `@testing-library/dom` next to it. The library's main branch accepts `react` and `react-dom` `^18.0.0 || ^19.0.0` and requires Node 18 or later; it wraps renders in `act` and sets `IS_REACT_ACT_ENVIRONMENT` for you. Query by role, label or text (R-TEST-1). Flag: a test that renders with `createRoot` directly while RTL is available. [RTL package.json](https://github.com/testing-library/react-testing-library/blob/main/package.json), [RTL README](https://github.com/testing-library/react-testing-library/blob/main/README.md)
- **R19-TEST-2:** Do not add `react-test-renderer`. React 19 deprecates it, logs a warning and renders concurrently. Migrate its tests to React Testing Library. Flag: new imports of `react-test-renderer`. [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TEST-3:** Import `act` from `react`. `react-dom/test-utils` still exports a deprecated `act` that warns; every other export (`renderIntoDocument`, `Simulate`, `mockComponent`, `isElement`, `isElementOfType`, `isDOMComponent`, `isCompositeComponent`, `isCompositeComponentWithType`, `findAllInRenderedTree`, the `scryRendered*` and `findRendered*` helpers) is removed. Replace `renderIntoDocument` with RTL `render` and `Simulate` with `fireEvent` or `userEvent`. Flag: any `react-dom/test-utils` import. [test-utils warning](https://react.dev/warnings/react-dom-test-utils)

```tsx
import { act } from "react";
await act(async () => { root.render(<App />); });
```

- **R19-TEST-4:** Prefer `await act(async () => { ... })` over the synchronous form; the docs say the synchronous form will be deprecated. Flag: an un-awaited `act` around async work. [act](https://react.dev/reference/react/act)
- **R19-TEST-5:** Set `globalThis.IS_REACT_ACT_ENVIRONMENT = true` before using `act` without RTL (RTL sets it automatically). Run component tests in a DOM environment: Jest `testEnvironment: "jsdom"` or Vitest `environment: "jsdom"`. Flag: `act` warnings about an unconfigured environment. [act](https://react.dev/reference/react/act)
- **R19-TEST-6:** Do not use `react-test-renderer/shallow`; it is removed. `react-shallow-renderer` installs directly, but the upgrade guide recommends moving to RTL, and R-TEST-2 forbids new shallow tests. Flag: shallow rendering in new tests. [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TEST-7:** Exercise form Actions by submitting the form with `userEvent` and awaiting the resulting UI. `useFormStatus` and `useActionState` state changes land after the Action settles, so assert with `findBy*` queries or inside `await act(async ...)`. [form](https://react.dev/reference/react-dom/components/form), [useActionState](https://react.dev/reference/react/useActionState)
- **R19-TEST-8:** Assert render failures through an Error Boundary fallback or the root `onUncaughtError` and `onCaughtError` callbacks. React 19 no longer re-throws render errors, so `expect(() => render(...)).toThrow()` can miss them. [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TEST-9:** Write assertions that tolerate StrictMode: ref callbacks run twice on mount and memoized results are reused on the second render. Flag: call-count assertions on ref callbacks inside StrictMode. [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TEST-10:** Test Server Function bodies as ordinary async code with valid, invalid and unauthorized inputs (R19-SEC-2), and mock the Server Function module in unit tests of Client Components. [use-server](https://react.dev/reference/rsc/use-server)
- **R19-TEST-11:** Run tests against React's development build (`NODE_ENV=test` or `development`). 19.1.0 removed `React.act` from production builds, so a test run against `NODE_ENV=production` has no `act`. Flag: a test script that sets `NODE_ENV=production`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R19-TEST-12:** Do not snapshot raw `useId` values or select elements by their shape; 19.1 ids look like `«r123»`. Assert through roles, labels and `htmlFor` relations instead. Flag: snapshots that contain generated ids. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R19-TEST-13:** Test code that calls `captureOwnerStack` in a development build only; it is not exported from production builds and returns `null` when no Owner Stack exists. [captureOwnerStack](https://react.dev/reference/react/captureOwnerStack)
