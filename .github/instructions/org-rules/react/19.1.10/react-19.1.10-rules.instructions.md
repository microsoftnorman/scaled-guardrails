---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs,**/package.json"
---
# React 19.1.10 line (19.1.x): rules

Apply only to packages whose resolved `react` version is 19.1.0 through 19.1.x; ignore it for every other version.
Last verified: 2026-12-10 against 19.1.10.
Primary sources: [React 19 release post](https://react.dev/blog/2024/12/05/react-19), [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

## Security

- **R19-SEC-1:** Run every app that uses Server Components or Server Functions on React 19.1.10 or later, with `react`, `react-dom` and `react-server-dom-*` at the same patch. Minimum patch per advisory: 19.1.2 (GHSA-fv66-9v8q-g76r, critical unauthenticated RCE); 19.1.3 (GHSA-925w-6v3x-g4j4 source exposure, GHSA-2m3v-v2m8-q956 DoS); 19.1.4 (GHSA-7gmr-mq3h-m5h9, marked incomplete, use 19.1.5); 19.1.5 (GHSA-83fc-fqcc-2hmg); 19.1.6 (GHSA-479c-33wc-g2pg); 19.1.7 (GHSA-rv78-f8rc-xrxh); 19.1.9 (GHSA-wx67-qw84-cm4g); 19.1.10 (GHSA-xqc2-xf4c-x3h3 critical RCE, GHSA-h3gv-c5rc-p453 DoS). Apps without a server, or without an RSC-capable framework, bundler or plugin, are unaffected. Flag: a lockfile resolving 19.1.0 through 19.1.9 for an RSC app. [Dec 3 post](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components), [Dec 11 post](https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components), [GHSA-xqc2-xf4c-x3h3](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3)
- **R19-SEC-2:** Treat every `'use server'` function as a public endpoint. Validate its arguments as untrusted input and authorize the caller inside the function. Flag: a Server Function that reads arguments or acts for a user without validation and an authorization check. [use-server](https://react.dev/reference/rsc/use-server)
- **R19-SEC-3:** Pass only serializable, non-sensitive props across the `'use client'` boundary. Everything in those props reaches the browser. Flag: tokens, secrets or whole database records in Client Component props. [use-client](https://react.dev/reference/rsc/use-client)

## Root API and errors

- **R19-ROOT-1:** Create roots with `createRoot` or `hydrateRoot` from `react-dom/client` and set `onUncaughtError`, `onCaughtError` and `onRecoverableError` for error reporting. React 19 no longer re-throws render errors: uncaught ones go to `window.reportError`, caught ones to `console.error`. Flag: error reporting that relies on re-thrown render errors. [createRoot](https://react.dev/reference/react-dom/client/createRoot), [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

```tsx
createRoot(el, {
  onUncaughtError: (error, info) => report(error, info.componentStack),
  onCaughtError: (error, info) => report(error, info.componentStack),
  onRecoverableError: (error, info) => report(error, info.componentStack),
}).render(<App />);
```

- **R19-ROOT-2:** Use an element as a root container. 19.1 removed support for HTML comment nodes (`<!-- -->`) as DOM containers. Flag: a comment node passed to `createRoot` or `hydrateRoot`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R19-BEH-1:** Read the `(error, errorInfo)` arguments in `onRecoverableError`. `errorInfo.digest` no longer exists. Flag: `errorInfo.digest` reads. [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

## Hooks, refs and effects

- **R19-NEW-4:** Read promises and context with `use`. Create the promise outside render or cache it across re-renders. `use` may run in loops and conditions but not in try/catch. Flag: `use(fetch(...))` or another promise created inside the rendering component. [use](https://react.dev/reference/react/use)
- **R19-BEH-2:** Give ref callbacks a block body or return a cleanup function. React calls the returned function on unmount and skips the `null` call. TypeScript rejects any other return value. Flag: `ref={(n) => (inst = n)}`. [release post](https://react.dev/blog/2024/12/05/react-19)
- **R19-BEH-3:** Write `useMemo`, `useCallback` and ref callbacks that survive StrictMode: the second dev render reuses memoized results, and ref callbacks run twice on mount. Flag: memo callbacks with side effects. [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-BEH-4:** Keep `act` out of application code. Since 19.0.0 `act` lives in `react`; 19.1.0 stopped exporting `React.act` from production builds. Flag: `act` imported outside test files. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R19-API-1:** Treat `useId` output as opaque. On 19.1 it has the form `«r123»`, which is a valid CSS selector. Flag: snapshots or selectors that hard-code the shape of an id. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R19-API-2:** Pass `useDeferredValue(value, initialValue)` an initial value when the first render needs one. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R19-NEW-9:** Use `captureOwnerStack()` only for development diagnostics: error overlays, `console.error` interception and root error callbacks. Production builds do not export it, so read it from a namespace import behind `process.env.NODE_ENV !== 'production'`. It returns `string | null`, and `null` means no Owner Stack is available. Flag: a named `captureOwnerStack` import in code bundled for production, or logic that needs a non-null result. [captureOwnerStack](https://react.dev/reference/react/captureOwnerStack)

```tsx
import * as React from "react";
if (process.env.NODE_ENV !== "production") {
  const stack = React.captureOwnerStack();
}
```

## Forms, Actions and metadata

- **R19-NEW-1:** Run async mutations as Actions: `useActionState(action, initialState, permalink?)` returns `[state, formAction, isPending]`, and `startTransition` accepts async functions. Call the dispatcher inside an Action. `useFormState` from `react-dom` is renamed and deprecated. Flag: `useFormState`, hand-rolled `isPending` flags around async submits. [useActionState](https://react.dev/reference/react/useActionState)
- **R19-NEW-2:** Pass a function to `<form action>` or `formAction`. It receives `FormData` and runs in a Transition. React resets uncontrolled fields after success; call `requestFormReset` for a manual reset. Import `useFormStatus` from `react-dom` and call it in a component rendered inside the `<form>`. Flag: `useFormStatus` in the component that renders the form itself. [form](https://react.dev/reference/react-dom/components/form), [useFormStatus](https://react.dev/reference/react-dom/hooks/useFormStatus)
- **R19-NEW-3:** Show pending results with `useOptimistic(value, reducer?)` and call its setter inside an Action or Transition. [useOptimistic](https://react.dev/reference/react/useOptimistic)
- **R19-NEW-6:** Render `<title>`, `<meta>` and `<link>` in any component; React hoists them into `<head>`. A stylesheet `<link>` needs `precedence` to be hoisted. Tags with `itemProp` stay in place. Flag: a manual `document.title` write or a helmet-style library. [title](https://react.dev/reference/react-dom/components/title), [link](https://react.dev/reference/react-dom/components/link)
- **R19-NEW-5:** Render the context itself as the provider: `<ThemeContext value="dark">`. Flag: new `<ThemeContext.Provider>` usage. [createContext](https://react.dev/reference/react/createContext)
- **R19-DEP-3:** Take `ref` as a regular prop in new function components; skip `forwardRef`. React plans to deprecate `forwardRef` later. Flag: new `forwardRef` wrappers. [release post](https://react.dev/blog/2024/12/05/react-19)

## TypeScript

- **R19-TS-1:** Call `useRef` with an argument (`useRef<T | null>(null)`); `RefObject.current` is mutable. [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-TS-2:** Augment `declare module "react" { namespace JSX { ... } }`; the global `JSX` namespace is gone and `React.JSX` replaces it.
- **R19-TS-3:** Expect `ReactElement["props"]` to default to `unknown`; type element props explicitly.
- **R19-TS-4:** Remove `ReactChild`, `ReactFragment`, `ReactNodeArray`, `ReactText`, `VoidFunctionComponent` and `VFC`; run `types-react-codemod preset-19`.

## React Compiler (optional)

- **R19-RC-1:** The compiler (`babel-plugin-react-compiler` 1.0, stable) is optional. Where it is enabled, skip new `useMemo`, `useCallback` and `memo` added only for performance; leave existing memoization in place or test before removing it. Run the plugin first in the Babel pipeline. [Compiler 1.0 post](https://react.dev/blog/2025/10/07/react-compiler-1), [installation](https://react.dev/learn/react-compiler/installation)
- **R19-RC-2:** Add `"use no memo"` only with a comment and a linked issue. [introduction](https://react.dev/learn/react-compiler/introduction)

## Removed, renamed and deprecated in this line

- **R19-REM-1:** `ReactDOM.render`, `hydrate`, `unmountComponentAtNode` and `findDOMNode` are removed; use `createRoot`, `hydrateRoot`, `root.unmount()` and refs. [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R19-REM-2:** `propTypes` and `defaultProps` on function components are ignored; use TypeScript types and default parameters. Class `defaultProps` still works.
- **R19-REM-3:** Legacy context (`contextTypes`, `getChildContext`) is removed; use `createContext`.
- **R19-REM-4:** String refs are removed; use ref objects or callbacks.
- **R19-REM-5:** Module-pattern factory components and `React.createFactory` are removed; use JSX.
- **R19-REM-6:** `react-test-renderer/shallow` is removed. `react-dom/test-utils` keeps only `act`, which warns and moves to `act` from `react`; all other exports are removed (see R19-TEST-3). [test-utils warning](https://react.dev/warnings/react-dom-test-utils)
- **R19-REM-7:** UMD builds are removed.
- **R19-DEP-1:** `element.ref` is deprecated and warns; read `element.props.ref`.
- **R19-DEP-2:** `react-test-renderer` is deprecated; migrate tests to React Testing Library (R19-TEST-2).
- **Other removals and changes:** `unstable_flushControlled`, deprecated `react-is` methods, HTML comment containers (R19-ROOT-2). The `useId` format changed from `:r123:` to `«r123»` in 19.1.0, so selectors written for the old shape break (R19-API-1).

## New in this line

Shipped in 19.0.0 and carried over: Actions, `useActionState`, `useOptimistic`, `use`, form `action`, `useFormStatus`, `ref` as a prop, `<Context>` provider, metadata hoisting, root error callbacks.

First available in 19.1.0 ([CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)): `captureOwnerStack` and Owner Stacks (R19-NEW-9); the `«r123»` `useId` format; `beforetoggle` and `toggle` events on `<dialog>`; a dev-only warning for null/undefined created in `useEffect`, `useInsertionEffect` and `useLayoutEffect`; Suspense improvements; RSC additions (`unstable_prerender`, edge streaming, `registerServerReference`, `react-server-dom-parcel`). 19.1.1 fixed Owner Stacks for ES2015 `function.name`.

## Review checklist

- RSC app resolves 19.1.10 or later (R19-SEC-1); Server Functions validate and authorize (R19-SEC-2).
- No `ReactDOM.render`, `findDOMNode`, `propTypes`, string refs, legacy context or `createFactory`.
- Ref callbacks return nothing or a cleanup; `useRef` has an argument.
- Promises given to `use` are created outside render; `captureOwnerStack` stays in dev code.
- Forms use `action`; `useFormStatus` lives in a child of the form.
- New code takes `ref` as a prop and renders `<Context>` as a provider.

## Not available on this line

- 19.2.0: `<Activity>`, `useEffectEvent`, `cacheSignal`, partial pre-rendering and resume APIs, `useId` format `_r_`.
- 19.3.0: `<ViewTransition>`, `addTransitionType`, Fragment refs, `browser()`, Trusted Types integration.

Source: [19.2 post](https://react.dev/blog/2025/10/01/react-19-2).
