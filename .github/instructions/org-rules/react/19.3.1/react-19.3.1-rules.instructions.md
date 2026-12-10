---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs,**/package.json"
---
# React 19.3.1 line (19.3.x): rules

Apply only to packages whose resolved `react` version is 19.3.0 through 19.3.x; ignore this file for every other version.
Last verified: 2026-12-10 against React 19.3.1.
Primary sources: [React 19.3 post](https://react.dev/blog/2026/09/09/react-19-3), [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide).

## Rendering and errors

- **R19-BEH-1:** Report errors through the root options `onUncaughtError`, `onCaughtError` and `onRecoverableError`. React 19 stopped re-throwing render errors (uncaught ones go to `window.reportError`, caught ones to `console.error`). Flag: reporting that waits for an error to escape `root.render`, `errorInfo.digest` reads (removed). [createRoot](https://react.dev/reference/react-dom/client/createRoot)
- **R19-BEH-3:** Keep `useMemo` and `useCallback` callbacks pure: StrictMode reuses the first pass's memoized result on its double render. Flag: memo callbacks with side effects. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-BEH-4:** Allow-list URL schemes before user input reaches `href` or `src`. React 19 throws on `javascript:` URLs and skips an empty `src` or `href` with a warning (anchors excepted). Flag: `href={userInput}` unvalidated, `src=""`. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-NEW-5:** Render `<ThemeContext value={theme}>` as the provider in new code. Flag: new `<Ctx.Provider>`. [React 19 post](https://react.dev/blog/2024/12/05/react-19)
- **R19-BEH-2:** Return cleanup from a ref callback that needs teardown, and use a block body when it only assigns, because an implicit arrow return counts as cleanup and TypeScript rejects it. Flag: `ref={(el) => (x.current = el)}`. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

## Actions, forms and data

- **R19-NEW-1:** Run mutations as Actions: `useActionState(action, initialState)` (renamed from `useFormState`) at the top level of a component, its returned function passed to `<form action>`; call its dispatch inside an Action or `startTransition`. Flag: hand-rolled pending and error state around submissions, `useFormState`, dispatch outside an Action. [useActionState](https://react.dev/reference/react/useActionState)
- **R19-NEW-2:** Pass a function to `<form action>` and read `pending` with `useFormStatus` in a child of the form. React resets uncontrolled fields after a successful function action; from 19.3.0 `onReset` fires after that reset and `submit` events carry `submitter`. Flag: `onSubmit` plus `preventDefault` that re-implements pending state. [form](https://react.dev/reference/react-dom/components/form), [19.3 post](https://react.dev/blog/2026/09/09/react-19-3)
- **R19-NEW-3:** Show optimistic UI with `useOptimistic`, calling its setter inside an Action. Flag: setter called from a plain handler. [useOptimistic](https://react.dev/reference/react/useOptimistic)
- **R19-NEW-4:** Give `use(promise)` a promise created outside render: cached by a Suspense-compatible library or framework, or passed as a prop. `use` can run conditionally but not in `try`/`catch`. Flag: `use(fetch(...))` or `use(new Promise(...))` in render, `use` in `try`. [use](https://react.dev/reference/react/use)
- **R19-NEW-6:** Render `<title>`, `<meta>` and `<link>` in the component that owns them; React hoists them to `<head>`. Flag: new `document.title =` and manual `<head>` edits. [React 19 post](https://react.dev/blog/2024/12/05/react-19)

## Hooks, effects, Activity and animation

- **R19-NEW-7:** Use `<Activity mode="visible">` or `<Activity mode="hidden">` to keep or pre-render UI state, and `useEffectEvent` for non-reactive Effect logic. Flag: `useRef` copies of latest props read by an Effect. [Activity](https://react.dev/reference/react/Activity)
- **R19-NEW-8:** Animate with `<ViewTransition>` and `addTransitionType`; reach a group of DOM nodes with `<Fragment ref>`. Animations fire only for updates inside a Transition, a Suspense reveal or `useDeferredValue`; call `addTransitionType` inside `startTransition`; set `name` only for shared elements and keep it unique; honor `prefers-reduced-motion`; never call `document.startViewTransition`. React skips the animation when `flushSync` intervenes. A Fragment `ref` needs `<Fragment>`, since `<>` takes no props. Flag: manual View Transitions API calls, duplicate `name`, `<ViewTransition>` around plain `setState`, `<>` with `ref`. [ViewTransition](https://react.dev/reference/react/ViewTransition), [Fragment](https://react.dev/reference/react/Fragment), [addTransitionType](https://react.dev/reference/react/addTransitionType)
- **R19-EFF-1:** Declare `useEffectEvent` at the top level and call it only from Effects or other Effect Events of the same component. It has no stable identity: keep it out of dependency arrays and out of props. Flag: Effect Event called in render or handlers, passed down, listed in dependencies, or used to silence `exhaustive-deps`. [useEffectEvent](https://react.dev/reference/react/useEffectEvent)
- **R19-EFF-2:** Clean up everything an Effect starts. A `hidden` Activity unmounts its Effects, defers updates and hides the DOM with `display: none`. Flag: timers or subscriptions without cleanup in Activity trees. [Activity](https://react.dev/reference/react/Activity)
- **R19-EFF-3:** Install `eslint-plugin-react-hooks` 7.1.1 or later with `rules-of-hooks` and `exhaustive-deps` as errors; `useEffectEvent` needs v6 or later. Flag: missing plugin, undocumented `eslint-disable` of these rules. [reference](https://react.dev/reference/eslint-plugin-react-hooks)
- **R19-EFF-4:** Write Effects that survive a second run during hydration: from 19.3.0 Strict Mode double-invokes Effects on hydrated roots. Flag: Effects with non-idempotent work and no cleanup. [19.3 post](https://react.dev/blog/2026/09/09/react-19-3)

## SSR, hydration and Server Components

- **R19-API-1:** Call `cacheSignal()` only in Server Components. It returns an `AbortSignal` while rendering and `null` outside render, and always `null` in Client Components. Flag: calls in `'use client'` modules. [cacheSignal](https://react.dev/reference/react/cacheSignal)
- **R19-API-2:** Build partial pre-rendering from `prerender` (returns `{ prelude, postponed }`), then `resume`, `resumeToPipeableStream` (`react-dom/server`), `resumeAndPrerender` or `resumeAndPrerenderToNodeStream` (`react-dom/static`). Flag: hand-written HTML splicing. [resume](https://react.dev/reference/react-dom/server/resume)
- **R19-API-5:** Mark browser-only components with `use(browser())` (from `react-dom`) in a Client Component inside `<Suspense>`: the server leaves the fallback in the HTML and the browser renders normally. It may run conditionally; without a boundary the server render fails. Report bailouts with `onBrowserBailout` on the server renderers. Flag: `typeof window` or mounted-state Effects used to skip SSR, `throw browser()`, `browser()` in a Server Component. [browser](https://react.dev/reference/react-dom/browser)
- **R19-API-6:** Render a Context imported from a `'use client'` module directly in a Server Component that only passes server data down; Server Components cannot create Context. Flag: `createContext` in a Server Component. [19.3 post](https://react.dev/blog/2026/09/09/react-19-3)

## TypeScript

- **R19-TS-1:** Pass an argument to every `useRef` call (`useRef<T>(null)`); `MutableRefObject` is deprecated. Flag: `useRef()` with no argument.
- **R19-TS-2:** Extend JSX types with `declare module "react" { namespace JSX { ... } }`; the global `JSX` namespace is gone. Flag: `declare global { namespace JSX`.
- **R19-TS-3:** Type element props explicitly; `ReactElement` props default to `unknown`. Flag: `element.props.x` on an untyped `ReactElement`.
- **R19-TS-4:** Run `npx types-react-codemod@latest preset-19 ./src` and keep `@types/react` and `@types/react-dom` on 19.x. Flag: `@types/react` below 19.

Source for R19-TS-1 to R19-TS-4: [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide).

## React Compiler

- **R19-RC-1:** With React Compiler 1.0 enabled, rely on it for memoization in new code; keep `useMemo`/`useCallback` for precise control, such as an Effect dependency, and leave existing memoization in place. Flag: new `memo`, `useMemo` or `useCallback` for performance alone in a compiler-enabled module. [Compiler 1.0](https://react.dev/blog/2025/10/07/react-compiler-1)
- **R19-RC-2:** Add `"use no memo"` only as a temporary escape hatch with a comment linking an issue. Flag: the directive without one. [directive](https://react.dev/reference/react-compiler/directives/use-no-memo)

## Security

- **R19-SEC-1:** Run `react`, `react-dom` and every `react-server-dom-*` package (`webpack`, `parcel`, `turbopack`) at 19.3.1 or later in apps that use React Server Components or Server Functions. 19.3.0 is affected by the critical RCE [GHSA-xqc2-xf4c-x3h3](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3) and the DoS [GHSA-h3gv-c5rc-p453](https://github.com/react/react/security/advisories/GHSA-h3gv-c5rc-p453). Apps without a server or RSC-capable bundler are unaffected. Pin exact versions, because bundler-facing RSC APIs do not follow semver across 19.x minors ([Server Functions](https://react.dev/reference/rsc/server-functions)). Flag: lockfile entries at 19.3.0, `^`/`~` ranges on `react-server-dom-*`.
- **R19-SEC-2:** Treat every `'use server'` function as a public endpoint: authenticate, authorize and validate its client-controlled arguments; use it for mutations, inside a Transition. Flag: Server Functions that trust arguments or serve display data. [use server](https://react.dev/reference/rsc/use-server)
- **R19-SEC-3:** Keep secrets out of source files and pass Client Components only the fields they render; per the 2025-12-11 advisory, only secrets hardcoded in source can be exposed. Flag: tokens or whole records in props across a `'use client'` boundary. [advisory](https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components)
- **R19-SEC-4:** Feed Trusted Types sinks from policies: under `Content-Security-Policy: require-trusted-types-for 'script'`, React 19.3 passes `TrustedHTML`, `TrustedScript` and `TrustedScriptURL` values to the DOM without string coercion. Flag: `dangerouslySetInnerHTML` or script URLs built from raw strings under that policy. [19.3 post](https://react.dev/blog/2026/09/09/react-19-3)

## Removed, renamed and deprecated in this line

- **R19-REM-1:** `ReactDOM.render`, `hydrate`, `unmountComponentAtNode` and `findDOMNode` are removed; use `createRoot`, `hydrateRoot`, `root.unmount()` and refs.
- **R19-REM-2:** `propTypes` and `defaultProps` on function components are ignored; use TypeScript and default parameters.
- **R19-REM-3:** Legacy context is removed; use `createContext`.
- **R19-REM-4:** String refs are removed; use callback refs or `useRef`.
- **R19-REM-5:** Module-pattern factories and `React.createFactory` are removed; use JSX.
- **R19-REM-6:** `react-test-renderer/shallow` and `react-dom/test-utils` (except `act`) are removed; import `act` from `react`.
- **R19-REM-7:** UMD builds are removed.
- **R19-DEP-1:** `element.ref` access is deprecated; `ref` is a plain prop. **R19-DEP-2:** `react-test-renderer` is deprecated. **R19-DEP-3:** New components take `ref` as a prop and skip `forwardRef`.

Source: [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide). Upgrade via 18.3, then `npx codemod@latest react/19/migration-recipe`.

## New in this line

- 19.3.0 added the items in `R19-NEW-8`, `R19-API-5`, `R19-API-6`, `R19-SEC-4` and `R19-EFF-4`, plus fixes for `useDeferredValue`, Suspense fallback Context and hidden Activity ([post](https://react.dev/blog/2026/09/09/react-19-3)). 19.3.1 is the minimum patched release (`R19-SEC-1`).
