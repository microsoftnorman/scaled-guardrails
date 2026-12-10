---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs,**/package.json"
---
# React 17.0.2 line (17.x): rules

Apply only to packages whose resolved `react` and `react-dom` version is 17.0.0 through 17.0.x; ignore it for every other version. Every API listed exists from 17.0.0 unless a patch is named.
Last verified: 2026-12-10 against React 17.0.2.
Primary sources: [17.reactjs.org docs](https://17.reactjs.org/), [React v17 post](https://legacy.reactjs.org/blog/2020/10/20/react-v17.html), [v17 RC post](https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

## Root API, rendering and SSR

- **R17-ROOT-1:** Mount with `ReactDOM.render(element, container)`, hydrate server HTML with `ReactDOM.hydrate` and remove a root with `ReactDOM.unmountComponentAtNode`. `render` over server markup logs a warning in 17.0.2 that it stops working in React 18. `createRoot` and `hydrateRoot` do not exist on this line. Flag: `render` on a server-rendered container, any import from `react-dom/client`. [react-dom](https://17.reactjs.org/docs/react-dom.html), [source](https://raw.githubusercontent.com/facebook/react/v17.0.2/packages/react-dom/src/client/ReactDOMLegacy.js)
- **R17-ROOT-2:** Embed one React tree inside a tree of a different React version only when every version is 17 or later. Events attach to each root container, so `e.stopPropagation()` in a nested tree stops the event for the outer tree. Flag: a page that loads React 16 and 17 together. [v17 RC post](https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html)
- **R17-ROOT-3:** Keep render bodies, constructors and `shouldComponentUpdate` free of side effects. `<React.StrictMode>` double-invokes them in development, covers function components without Hooks from 17.0.0 and silences `console` during the second pass. Flag: network calls, mutation or subscriptions in render. [strict mode](https://17.reactjs.org/docs/strict-mode.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R17-ROOT-4:** Render on the server with `renderToString`, `renderToStaticMarkup`, `renderToNodeStream` or `renderToStaticNodeStream`, and hydrate on the client with `ReactDOM.hydrate`. Flag: `renderToPipeableStream` and other React 18 server APIs. [react-dom-server](https://17.reactjs.org/docs/react-dom-server.html)

## Hooks and effects

- **R17-HOOK-1:** Call Hooks at the top level of a function component or custom Hook only. Run `eslint-plugin-react-hooks` with `rules-of-hooks: error` and `exhaustive-deps: warn`. Flag: Hooks in conditions, loops, nested functions or class methods. [hooks rules](https://17.reactjs.org/docs/hooks-rules.html)
- **R17-HOOK-2:** Use only the Hooks in the 17 reference: `useState`, `useEffect`, `useContext`, `useReducer`, `useCallback`, `useMemo`, `useRef`, `useImperativeHandle`, `useLayoutEffect`, `useDebugValue`. Flag: `useId`, `useTransition`, `useDeferredValue`, `useSyncExternalStore`, `useInsertionEffect`, `use`, `useActionState`, `useOptimistic`, `unstable_useOpaqueIdentifier`. [hooks reference](https://17.reactjs.org/docs/hooks-reference.html)
- **R17-EFF-1:** Write effect cleanups on the assumption that they run asynchronously after the screen updates, including on unmount. React 17 also runs all cleanups, across all components, before any new effect. Move work that must finish before paint to `useLayoutEffect`. Flag: cleanup code that relies on running synchronously during unmount. [v17 RC post](https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html), [hooks reference](https://17.reactjs.org/docs/hooks-reference.html)
- **R17-EFF-2:** Copy `ref.current` into a local variable inside the effect, and use the local in the cleanup. By the time the cleanup runs the ref can already be `null`. Flag: `ref.current` read inside a returned cleanup function. [v17 RC post](https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html)
- **R17-EFF-3:** Return `undefined` or a cleanup function from an effect callback. An `async` callback returns a Promise and triggers a warning. Flag: `useEffect(async () => ...)`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)

```jsx
useEffect(() => {
  const node = ref.current;
  node.addEventListener('scroll', onScroll);
  return () => node.removeEventListener('scroll', onScroll);
}, []);
```

## Class components and lifecycles

- **R17-LIFE-1:** Do not write `componentWillMount`, `componentWillReceiveProps` or `componentWillUpdate`; the 17.0.2 reconciler warns that they were renamed. Use the constructor, `componentDidMount`, `static getDerivedStateFromProps`, `getSnapshotBeforeUpdate` and `componentDidUpdate`. Use the `UNSAFE_` aliases only to keep legacy code running. The 17 docs page text that the old names work "until version 17" is stale. Flag: new code with any of the three names. [react-component](https://17.reactjs.org/docs/react-component.html), [source](https://raw.githubusercontent.com/facebook/react/v17.0.2/packages/react-reconciler/src/ReactStrictModeWarnings.old.js)

## Refs, context and portals

- **R17-REF-1:** Create refs with `React.createRef()`, callback refs or `useRef`, and pass a ref to a child DOM node through `React.forwardRef`. The docs call string refs a legacy API and advise against them; StrictMode warns. Flag: `ref="name"`, `this.refs`, `findDOMNode`. [refs](https://17.reactjs.org/docs/refs-and-the-dom.html), [strict mode](https://17.reactjs.org/docs/strict-mode.html)
- **R17-CTX-1:** Share values with `React.createContext`, `static contextType` or `useContext`, and always pass `value` to `<Context.Provider>`; React 17 warns when it is missing. Legacy context (`childContextTypes`, `contextTypes`, `getChildContext`) still runs in 17.0.2 and StrictMode warns about it. Flag: new use of the three legacy names, `<Context.Provider>` without `value`. [context](https://17.reactjs.org/docs/context.html), [legacy context](https://17.reactjs.org/docs/legacy-context.html), [source](https://raw.githubusercontent.com/facebook/react/v17.0.2/packages/react-reconciler/src/ReactFiberContext.old.js), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R17-CTX-2:** Render into another DOM node with `ReactDOM.createPortal`; events from a portal bubble through the React tree. Flag: manual `ReactDOM.render` into a second node to build an overlay. [portals](https://17.reactjs.org/docs/portals.html)

## Events

- **R17-EVT-1:** Convert `document.addEventListener` listeners that expect every React event to the capture phase (`{ capture: true }`). React 17 attaches handlers to the root container, so `e.stopPropagation()` in a React handler stops the event before it reaches `document`. Flag: a `document` or `window` listener that depends on events from React components. [v17 RC post](https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html)
- **R17-EVT-2:** Read `SyntheticEvent` fields at any time and skip `e.persist()`. Event pooling is removed and `persist()` has no effect. Flag: new `e.persist()` calls and comments that describe nulled event fields. [v17 post](https://legacy.reactjs.org/blog/2020/10/20/react-v17.html), [pooling](https://legacy.reactjs.org/docs/legacy-event-pooling.html)
- **R17-EVT-3:** Rely on the 17 event semantics: `onFocus` and `onBlur` use `focusin` and `focusout`, `onScroll` does not bubble, `*Capture` handlers use the real browser capture phase, and `onTouchStart`, `onTouchMove` and `onWheel` stay passive. Flag: a parent `onScroll` that expects a child's scroll. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)

## Error boundaries and code splitting

- **R17-ERR-1:** Return `null` or an element from every `forwardRef` and `memo` component. Returning `undefined` throws on 17, matching plain components. Flag: a conditional branch in a `forwardRef` or `memo` render function that returns nothing. [v17 RC post](https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html)
- **R17-ERR-2:** Catch render errors with a class component that defines `static getDerivedStateFromError` for the fallback and `componentDidCatch` for logging. Function components cannot be boundaries. A boundary skips event handlers, async code, server rendering and its own errors, and an error that no boundary catches unmounts the whole tree. Flag: lazy or risky regions without a boundary. [error boundaries](https://17.reactjs.org/docs/error-boundaries.html)
- **R17-SUSP-1:** Split code with `React.lazy(() => import('./Panel'))` inside `<Suspense fallback={...}>`, under an error boundary. The module needs a default export. Suspense supports only `React.lazy` on this line and `lazy` does not work in server rendering. Flag: `lazy` in SSR code, Suspense around data loading. [code splitting](https://17.reactjs.org/docs/code-splitting.html), [react-api](https://17.reactjs.org/docs/react-api.html)

## JSX, TypeScript and API gate

- **R17-JSX-1:** Use the automatic JSX runtime (`react/jsx-runtime`, available from 17.0.0) when the toolchain supports it: Babel `runtime: "automatic"` (7.9.0+) or `tsconfig` `"jsx": "react-jsx"` (TypeScript 4.1+), with `react/react-in-jsx-scope` and `react/jsx-uses-react` turned off. Keep `import React from 'react'` under the classic transform. Never import `react/jsx-runtime` by hand. Flag: a JSX file without `React` in scope under the classic transform, a manual `jsx-runtime` import. [JSX transform post](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html)
- **R17-TS-1:** Pair `react` 17 with `@types/react` 17.x and `@types/react-dom` 17.x. Flag: `@types/react` 16 or 18. [@types/react](https://unpkg.com/@types/react@17/package.json)
- **R17-API-1:** Use only APIs that exist in 17.x. Flag: `createRoot`, `hydrateRoot`, `useId`, `useTransition`, `useDeferredValue`, `useSyncExternalStore` from `react`, `startTransition`, `use`, form Actions, every `unstable_` API. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)

## Security

- **R17-SEC-1:** Reject `javascript:` URLs in `href` and `src`; React deprecated them in 16.9.0 and the 17.0.0 notes do not lift the deprecation. Flag: user-supplied URLs without scheme validation. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R17-SEC-2:** Run production on 17.0.2. It removes an unused dependency that triggered the `SharedArrayBuffer` cross-origin isolation warning, and 17.0.1 fixes an IE11 crash. Flag: `react-dom` 17.0.0 or 17.0.1 in an application that sets COOP and COEP headers or supports IE11. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)

## Removed, renamed and deprecated since 16

- [ ] Events attach to the root container instead of `document` (R17-EVT-1 to R17-EVT-3).
- [ ] Event pooling is gone; `e.persist()` has no effect.
- [ ] `useEffect` cleanups run asynchronously, and all cleanups run before any new effect.
- [ ] `forwardRef` and `memo` components that return `undefined` throw.
- [ ] `ReactTestUtils.SimulateNative` is deprecated; React internals that React Native Web used are no longer exposed.
- [ ] Experimental Concurrent Mode APIs carry an `unstable_` prefix and stay out of production code.

## New in this line

- 17.0.0: `react/jsx-runtime` and `react/jsx-dev-runtime`, native component stacks in errors, `displayName` on a context. 17.0.1: IE11 crash fix. 17.0.2: unused dependency removed.

## Review checklist

- [ ] The package resolves `react` and `react-dom` to 17.x, and every API used exists on this line.
- [ ] No root API, Hook or `unstable_` API from 18 or 19.
- [ ] Native `document` listeners that depend on React events use the capture phase.
- [ ] Effect cleanups tolerate asynchronous timing and do not read `ref.current`.
- [ ] Every `forwardRef` and `memo` component returns `null` or an element.
- [ ] Each `lazy` region sits inside `Suspense` and an error boundary and is not server-rendered.
