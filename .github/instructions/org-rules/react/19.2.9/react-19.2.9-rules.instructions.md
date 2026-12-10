---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs,**/package.json"
---
# React 19.2.9 line (19.2.x): rules

Apply only to packages whose resolved `react` version is 19.2.0 through 19.2.x; ignore this file for every other version.
Last verified: 2026-12-10 against React 19.2.9.
Primary sources: [React 19.2 post](https://react.dev/blog/2025/10/01/react-19-2), [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide), [v19.2.9 release](https://github.com/facebook/react/releases/tag/v19.2.9).

## Rendering and errors

- **R19-BEH-1:** Report errors through the root options `onUncaughtError`, `onCaughtError` and `onRecoverableError`. React 19 stopped re-throwing render errors: uncaught errors go to `window.reportError` and caught errors to `console.error`. Flag: reporting that waits for an error to escape `root.render`, and reads of `errorInfo.digest` (removed). [createRoot](https://react.dev/reference/react-dom/client/createRoot) [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-BEH-3:** Keep `useMemo` and `useCallback` callbacks pure: StrictMode reuses the first pass's memoized result on its double render. Flag: memo callbacks with side effects. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-BEH-4:** Allow-list URL schemes before user input reaches `href` or `src`. React 19 throws on `javascript:` URLs and warns without setting an empty-string `src` or `href` (anchors excepted). Flag: `href={userInput}` without scheme validation, `src=""`. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-NEW-5:** Render `<ThemeContext value={theme}>` as the provider in new code. Flag: new `<Ctx.Provider>`. [React 19 post](https://react.dev/blog/2024/12/05/react-19)

## Actions, forms and data

- **R19-NEW-1:** Run mutations as Actions with `useActionState(action, initialState)` and pass the returned function to `<form action>`. The hook (renamed from `useFormState`) runs at the top level of a component; call its dispatch inside an Action or `startTransition`. Flag: hand-rolled pending and error state around submissions, `useFormState`, dispatch outside an Action. [useActionState](https://react.dev/reference/react/useActionState)
- **R19-NEW-2:** Pass a function to `<form action>` or `<button formAction>` and read `pending` with `useFormStatus` in a component inside the form. A function action submits with POST and React resets uncontrolled fields after success. Flag: `onSubmit` plus `preventDefault` that re-implements pending state. [form](https://react.dev/reference/react-dom/components/form)
- **R19-NEW-3:** Show optimistic UI with `useOptimistic` and call its setter inside an Action. Flag: setter called from a plain handler or effect. [useOptimistic](https://react.dev/reference/react/useOptimistic)
- **R19-NEW-4:** Give `use(promise)` a promise created outside render: a cached promise from a Suspense-compatible library or framework, or one passed as a prop. `use` can run conditionally but not in `try`/`catch`. Flag: `use(fetch(...))` or `use(new Promise(...))` in render, `use` inside `try`. [use](https://react.dev/reference/react/use)
- **R19-NEW-6:** Render `<title>`, `<meta>` and `<link>` in the component that owns them; React hoists them to `<head>`. Flag: new `document.title =` assignments and manual `<head>` edits. [React 19 post](https://react.dev/blog/2024/12/05/react-19)

## Hooks, effects and Activity

- **R19-NEW-7:** Use `<Activity mode="visible">` or `<Activity mode="hidden">` to keep or pre-render UI state, and `useEffectEvent` for non-reactive Effect logic; both exist from 19.2.0. Flag: `useRef` mirrors of latest props read by an Effect. [Activity](https://react.dev/reference/react/Activity)
- **R19-EFF-1:** Declare `useEffectEvent` at the top level and call its function only from Effects or other Effect Events of the same component. It has no stable identity: leave it out of dependency arrays and never pass it to children. Flag: Effect Event called in render or handlers, passed as a prop, listed in dependencies, or used to silence `exhaustive-deps`. [useEffectEvent](https://react.dev/reference/react/useEffectEvent)
- **R19-EFF-2:** Clean up everything an Effect starts. A `hidden` Activity unmounts its Effects, defers updates and hides the DOM with `display: none`. Flag: Effects with timers or subscriptions and no cleanup inside Activity trees. [Activity](https://react.dev/reference/react/Activity)
- **R19-EFF-3:** Install `eslint-plugin-react-hooks` 7.1.1 or later with `rules-of-hooks` and `exhaustive-deps` as errors; `useEffectEvent` needs v6 or later. Flag: missing plugin, or `eslint-disable` for these rules without a linked reason. [reference](https://react.dev/reference/eslint-plugin-react-hooks)

```tsx
const onConnected = useEffectEvent(() => notify(theme));
useEffect(() => {
  const c = connect(roomId);
  c.on("connected", () => onConnected());
  return () => c.close();
}, [roomId]);
```

## Refs and events

- **R19-BEH-2:** Return a cleanup function from a ref callback that needs teardown, and write a block body when the callback only assigns: React treats an implicit arrow return as cleanup and TypeScript rejects it. Flag: `ref={(el) => (x.current = el)}`. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

## SSR and hydration

- **R19-API-1:** Call `cacheSignal()` only in Server Components. It returns an `AbortSignal` while rendering and `null` outside render, and always `null` in Client Components. Flag: calls in `'use client'` modules, or code that assumes a non-null result. [cacheSignal](https://react.dev/reference/react/cacheSignal)
- **R19-API-2:** Build partial pre-rendering from `prerender` (returns `{ prelude, postponed }`), then `resume` or `resumeToPipeableStream` (`react-dom/server`) or `resumeAndPrerender` or `resumeAndPrerenderToNodeStream` (`react-dom/static`). Flag: hand-written static and dynamic HTML splicing. [React 19.2 post](https://react.dev/blog/2025/10/01/react-19-2)
- **R19-API-3:** Use Node Streams APIs (`renderToPipeableStream`, `resumeToPipeableStream`, `prerenderToNodeStream`, `resumeAndPrerenderToNodeStream`) in Node.js. Web Streams work in Node from 19.2.0 but are slower and skip compression by default. Flag: `renderToReadableStream` in Node code. [React 19.2 post](https://react.dev/blog/2025/10/01/react-19-2)
- **R19-API-4:** Treat `useId` output as opaque; 19.2.0 changed its colons to underscores. Flag: tests, selectors or parsers that hardcode a `useId` value. [CHANGELOG](https://github.com/facebook/react/blob/main/CHANGELOG.md)

## TypeScript

- **R19-TS-1:** Pass an argument to every `useRef` call (`useRef<T>(null)`). `MutableRefObject` is deprecated. Flag: `useRef()` with no argument. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TS-2:** Extend JSX types with `declare module "react" { namespace JSX { ... } }`; the global `JSX` namespace is gone. Flag: `declare global { namespace JSX`. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TS-3:** Type element props explicitly; `ReactElement` props default to `unknown`. Flag: `element.props.x` on an untyped `ReactElement`. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TS-4:** Run `npx types-react-codemod@latest preset-19 ./src` and keep `@types/react` and `@types/react-dom` on 19.x. Flag: `@types/react` below 19. [guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

## React Compiler

- **R19-RC-1:** When the build enables React Compiler 1.0, rely on it for memoization in new code and keep `useMemo`/`useCallback` for precise control, such as an Effect dependency. Leave existing memoization in place. Flag: new `memo`, `useMemo` or `useCallback` added for performance alone in a compiler-enabled module. [Compiler 1.0](https://react.dev/blog/2025/10/07/react-compiler-1)
- **R19-RC-2:** Add `"use no memo"` only as a temporary escape hatch with a comment that links an issue. Flag: the directive without that comment. [directive](https://react.dev/reference/react-compiler/directives/use-no-memo)

## Security

- **R19-SEC-1:** Run `react`, `react-dom` and every `react-server-dom-*` package (`webpack`, `parcel`, `turbopack`) at 19.2.9 or later in apps that use React Server Components or Server Functions. 19.2.0 through 19.2.8 are affected by the critical RCE [GHSA-xqc2-xf4c-x3h3](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3) and the DoS [GHSA-h3gv-c5rc-p453](https://github.com/react/react/security/advisories/GHSA-h3gv-c5rc-p453); the 2025 advisories ([RCE](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components), [DoS](https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components)) are fixed earlier. Apps without a server or RSC-capable bundler are unaffected. Pin exact versions: bundler-facing RSC APIs do not follow semver across 19.x minors ([Server Functions](https://react.dev/reference/rsc/server-functions)). Flag: lockfile entries below 19.2.9, `^` or `~` ranges on `react-server-dom-*`.
- **R19-SEC-2:** Treat every `'use server'` function as a public endpoint: authenticate, authorize and validate its client-controlled arguments. Use it for mutations and call it inside a Transition. Flag: Server Functions that trust arguments or fetch data for display. [use server](https://react.dev/reference/rsc/use-server)
- **R19-SEC-3:** Pass Client Components only the fields they render, and keep secrets out of source files, because the 2025-12-11 advisory covers source exposure. Flag: tokens or whole records in props crossing a `'use client'` boundary, literal credentials in server code. [Server Components](https://react.dev/reference/rsc/server-components)

## Removed, renamed and deprecated in this line

- **R19-REM-1:** `ReactDOM.render`, `ReactDOM.hydrate`, `unmountComponentAtNode` and `findDOMNode` are removed. Use `createRoot(...).render`, `hydrateRoot`, `root.unmount()` and refs.
- **R19-REM-2:** `propTypes` and `defaultProps` on function components are ignored. Use TypeScript types and default parameters (class `defaultProps` still works).
- **R19-REM-3:** Legacy context (`contextTypes`, `childContextTypes`, `getChildContext`) is removed. Use `createContext`.
- **R19-REM-4:** String refs are removed. Use callback refs or `useRef`.
- **R19-REM-5:** Module-pattern factories and `React.createFactory` are removed. Use JSX.
- **R19-REM-6:** `react-test-renderer/shallow` and `react-dom/test-utils` are removed, except `act`; import `act` from `react`.
- **R19-REM-7:** UMD builds are removed.
- **R19-DEP-1:** `element.ref` access is deprecated; `ref` is a plain prop. **R19-DEP-2:** `react-test-renderer` is deprecated. **R19-DEP-3:** Write new components that take `ref` as a prop and skip `forwardRef`.

Source: [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide). Upgrade via 18.3, then `npx codemod@latest react/19/migration-recipe`.

## New in this line

- 19.2.0: `<Activity>`, `useEffectEvent`, `cacheSignal`, Performance Tracks (Scheduler and Components; development and profiling builds), partial pre-rendering APIs, batched SSR Suspense reveals, Web Streams in Node, new `useId` format, `eslint-plugin-react-hooks` v6 ([post](https://react.dev/blog/2025/10/01/react-19-2), [tracks](https://react.dev/reference/dev-tools/react-performance-tracks)).
- 19.2.4: more DoS mitigations. 19.2.7: restored `FormData` entries that 19.2.6 dropped from Server Actions ([CHANGELOG](https://github.com/facebook/react/blob/main/CHANGELOG.md)).

## Review checklist

- RSC packages are at 19.2.9 or later (R19-SEC-1); no removed API appears (R19-REM-1 to R19-REM-7).
- Errors use root options (R19-BEH-1); Effect Events and Activity follow R19-EFF-1 to R19-EFF-3.
- `use` receives a cached promise (R19-NEW-4); Server Functions authenticate and validate (R19-SEC-2).
