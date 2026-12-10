---
applyTo: "**/*.test.*,**/*.spec.*,**/__tests__/**,**/package.json"
---
# React 19.3.1 line (19.3.x): testing

Apply only to packages whose resolved `react` version is 19.3.0 through 19.3.x; ignore this file for every other version.
Last verified: 2026-12-10 against React 19.3.1.
Primary sources: [act](https://react.dev/reference/react/act), [react-dom/test-utils warning](https://react.dev/warnings/react-dom-test-utils), [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide).

- **R19-TEST-1:** Import `act` from `react`: `import { act } from "react"`. `react-dom/test-utils` is removed except `act`, and `ReactDOMTestUtils.act` is deprecated. Flag: imports from `react-dom/test-utils`. [warning](https://react.dev/warnings/react-dom-test-utils)
- **R19-TEST-2:** Prefer `await act(async () => { ... })`. The synchronous form works in many cases but not all, and the docs announce its future deprecation and removal. Flag: new `act(() => { ... })` calls around async work. [act](https://react.dev/reference/react/act)
- **R19-TEST-3:** Set `globalThis.IS_REACT_ACT_ENVIRONMENT = true` once in the global test setup when tests call `act` directly. Without it React logs "The current testing environment is not configured to support act(...)". Testing Library sets the flag itself. Flag: that warning in test output, or a per-test flag toggled by hand. [act](https://react.dev/reference/react/act)
- **R19-TEST-4:** Replace removed test utilities with Testing Library: `renderIntoDocument` becomes `render`, and `Simulate` becomes `fireEvent` (or `userEvent`). Flag: `Simulate`, `renderIntoDocument`, `react-dom/test-utils` helpers. [warning](https://react.dev/warnings/react-dom-test-utils)
- **R19-TEST-5:** Attach the container to `document` before dispatching DOM events inside `act`; the docs state that dispatching DOM events works only when the container is attached. Flag: manual `createRoot(document.createElement("div"))` tests that dispatch events without appending the container. [act](https://react.dev/reference/react/act)
- **R19-TEST-6:** Test components through rendered output with Testing Library. `react-test-renderer` is deprecated in React 19 and runs concurrent rendering, and `react-test-renderer/shallow` is removed (use `react-shallow-renderer` for the rare shallow case). Flag: new `react-test-renderer` tests and snapshots of its tree. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TEST-7:** Keep `@testing-library/react` and `@testing-library/dom` on versions whose peer ranges accept React 19 (the main branch of `@testing-library/react` peers on `react@^18 || ^19` and `@testing-library/dom@^10.0.0`). Flag: a lockfile where either package fails the React peer range. [package.json](https://raw.githubusercontent.com/testing-library/react-testing-library/main/package.json)
- **R19-TEST-8:** Select elements by role, label or text; the `useId` format changed in 19.2.0 (the CHANGELOG lists underscores instead of colons). Flag: selectors that embed a generated id. [CHANGELOG](https://github.com/facebook/react/blob/main/CHANGELOG.md)
- **R19-TEST-9:** Cover Actions with an async `act` test: submit the form, await the pending state, and assert the final UI and any `useOptimistic` rollback. From 19.3.0 `submit` events carry `submitter` and `onReset` fires after the automatic form reset that follows a Server Action, so assert on them when the form relies on them. Flag: Action-driven components without a test that awaits the transition. [useActionState](https://react.dev/reference/react/useActionState), [19.3 post](https://react.dev/blog/2026/09/09/react-19-3)

```tsx
import { act } from "react";
import { render, screen } from "@testing-library/react";

test("shows the saved name", async () => {
  render(<Rename save={fakeSave} />);
  await act(async () => {
    screen.getByRole("button", { name: "Save" }).click();
  });
  expect(screen.getByText("Saved")).toBeTruthy();
});
```

## Runner notes

The sources checked state the `act` environment flag only. They do not document a Jest or Vitest environment setting for React 19.3, so use the runner's DOM environment that the repository already uses and the Testing Library setup it already has.
