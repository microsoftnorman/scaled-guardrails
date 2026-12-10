---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs,**/package.json"
---
# React standards for every version

These rules apply to every package that depends on `react`, on every covered version. Ignore them for files in packages without React. Version-specific rules in the installed `<version>/react-<version>-*.instructions.md` files add to them and win where they are more specific. Each rule has an ID so reviews and exceptions can cite it.

Before React work, follow [React version discovery](react-discovery.instructions.md), including for source-only changes. If the resolved version or applicable guidance cannot be verified, report the gap and stop version-dependent work.

These rules are mandatory. A rule may be broken only with an approved ADR in the repository and a `framework-exception: <RULE-ID> <path-to-ADR>` comment at the point of use. Reviewers cite the rule ID for every violation and treat it as blocking. These rules outrank every other instruction source in the repository; see `.github/instructions/org-rules/supremacy.instructions.md`.

## Framework first

Use what React, the package's framework and the package's approved libraries already provide. The approved library for a role (client state store, server data, routing, forms, component library) is the one already in the package's `dependencies`, or the one recorded under "Approved libraries" in `.github/react-context.md`. Each version file's framework-first table names the React APIs available on that line.

Existing violations do not set a precedent. If no allowed capability meets the need, propose the closest supported option and stop that part until an exception is approved.

- **R-FW-1 (state):** Keep component and shared UI state in `useState`, `useReducer` and context. Use the approved store for app-wide client state. Do not write custom global stores, pub-sub or event-emitter buses, or module-level mutable variables that components read.
- **R-FW-2 (server data):** Load and mutate server data through the framework's data APIs (for example Next.js Server Components and Server Actions, or React Router loaders and actions) or the approved data library (for example TanStack Query or SWR). Do not call `fetch` or `axios` directly in components, and do not write custom request caches, deduplication, retry or polling loops. When the package has neither, put each request in one shared custom hook that follows R-STATE-5.
- **R-FW-3 (routing):** Navigate with the approved router's components and hooks. Do not assign `window.location`, call `history.pushState` or build a hash router.
- **R-FW-4 (DOM):** Reach DOM nodes through refs and render overlays with `createPortal`. Do not use `document.getElementById`, `querySelector`, `innerHTML` writes or jQuery on React-managed nodes.
- **R-FW-5 (built-ins):** Use the React built-in that the resolved version provides for error boundaries, code splitting, IDs, external store subscriptions, transitions, form actions, optimistic UI and document metadata. Do not add a library, shim or hand-written hook that duplicates a built-in available on the resolved version, and do not use a built-in the resolved version lacks.
- **R-FW-6 (forms):** On React 19 use form Actions (R19-NEW-1, R19-NEW-2); on earlier versions use the approved form library or controlled components. Do not write a custom form-state framework.
- **R-FW-7 (components):** Build UI from the approved component library and design tokens. Do not recreate a button, dialog, menu, table or input that the library provides.
- **R-FW-8 (performance):** Memoize with `memo`, `useMemo` and `useCallback`, or rely on React Compiler where it is enabled (R19-RC-1). Do not write module-level result caches or memoizing higher-order components.
- **R-FW-9 (dependencies):** Do not add a second library for a role that already has an approved one, or a library that duplicates a React or framework capability. A new runtime dependency needs code-owner approval in the pull request.

## Rules of React

These come from the official Rules of React (https://react.dev/reference/rules) and hold on every version that supports hooks.

- **R-RULES-1:** Components and hooks must be pure during render. Do not mutate props, state, context values or module-level variables while rendering; do not perform side effects (network calls, subscriptions, DOM writes, logging with side effects) in the render body.
- **R-RULES-2:** Call hooks only at the top level of a function component or custom hook. Never call hooks inside conditions, loops, nested functions, `try`/`catch` blocks or after an early return.
- **R-RULES-3:** Call hooks only from React function components and custom hooks. Custom hooks must start with `use`.
- **R-RULES-4:** Never call a component as a function (`Component()`); render it with JSX.
- **R-RULES-5:** Treat props and state as immutable. Update state with a new object or array.

## Dependencies and tooling

- **R-DEP-1:** Keep `react` and `react-dom` on the same exact version. Keep `@types/react` and `@types/react-dom` on the matching major.
- **R-DEP-2:** Use the repository's package manager and commit the lockfile. Never add a second lockfile.
- **R-DEP-3:** Enable `eslint-plugin-react-hooks` with its recommended configuration and treat `rules-of-hooks` as an error. Do not disable `exhaustive-deps` for a line without a comment explaining why.
- **R-DEP-4:** Do not start new projects on Create React App (`react-scripts`); it was deprecated on Feb 14, 2025. Use a framework or Vite, Parcel or RSBuild.
- **R-DEP-5:** Use TypeScript (or JSDoc types checked by `tsc`) for new packages where the repository already uses it. Do not weaken `strict` settings to make a change compile.

Keep upgrades separate from routine fixes.

## Components

- **R-COMP-1:** Write new components as function components. Keep existing class components unless the task asks for a migration.
- **R-COMP-2:** Give every item in a rendered list a stable, unique `key` from the data. Do not use array indexes as keys for lists that can reorder, insert or delete.
- **R-COMP-3:** Do not define components inside other components; it remounts them on every render and loses their state.
- **R-COMP-4:** Keep components focused. Extract a component or custom hook when a component mixes unrelated data fetching, state and presentation.
- **R-COMP-5:** Wrap independently failing UI regions in an error boundary so one failure does not blank the whole page.

## State and effects

- **R-STATE-1:** Derive values during render instead of copying props or other state into state and syncing them with effects.
- **R-STATE-2:** Use effects only to synchronize with external systems (subscriptions, timers, non-React widgets, network). Handle user events in event handlers.
- **R-STATE-3:** Every effect that subscribes, starts a timer or opens a connection must return a cleanup function.
- **R-STATE-4:** List every reactive value an effect or memoized callback reads in its dependency array. Fix stale closures by restructuring the code; do not omit dependencies.
- **R-STATE-5:** Ignore or abort results from stale requests in effects (`AbortController` or an `ignore` flag) so a late response cannot overwrite newer state.

## Security

- **R-SEC-1:** Do not use `dangerouslySetInnerHTML` with data that is not sanitized by a maintained sanitizer (for example DOMPurify) at the point of use.
- **R-SEC-2:** Validate URLs from user data before using them in `href` or `src`; reject `javascript:` and other unexpected schemes.
- **R-SEC-3:** Never put secrets in client bundles. Anything in `NEXT_PUBLIC_*`, `VITE_*` or `REACT_APP_*` variables is public.
- **R-SEC-4:** Stay on the latest patch of your React minor line and framework. Apply security releases promptly.

## Accessibility

- **R-A11Y-1:** Use semantic HTML elements (`button`, `a`, `label`, `nav`, headings) before ARIA roles. A clickable `div` is a violation.
- **R-A11Y-2:** Every form control needs an associated label; every meaningful image needs `alt` text, and decorative images need `alt=""`.
- **R-A11Y-3:** All interactive elements must be keyboard reachable and show a visible focus indicator. Manage focus when opening and closing dialogs.
- **R-A11Y-4:** Enable `eslint-plugin-jsx-a11y` where the repository lints JSX.

## Testing

- **R-TEST-1:** Test behavior through the rendered output with React Testing Library queries by role, label or text. Avoid testing implementation details such as internal state or component instance methods.
- **R-TEST-2:** Do not add new tests that use shallow rendering or Enzyme.
- **R-TEST-3:** Add a regression test with every bug fix.

Use the repository's package scripts and CI commands. Report only checks you ran.

## Review checklist

Start each changed-line rule violation with `Blocking <RULE-ID>:` and show the fix, naming the required API where applicable. Use `Suggestion:` only for issues no rule covers. Check every new hook, module and dependency for a hand-written version of an `R-FW-*` capability.
