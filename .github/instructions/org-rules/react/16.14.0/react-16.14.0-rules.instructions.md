---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs,**/package.json"
---
# React 16.14.0 line (16.x): rules

Apply only to packages whose resolved `react` and `react-dom` version is 16.0.0 through 16.14.x; ignore it for every other version. Each API carries the first minor that has it.
Last verified: 2026-12-10 against React 16.14.0.
Primary sources: [16.reactjs.org docs](https://16.reactjs.org/), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [react.dev/versions](https://react.dev/versions).

## Root API, rendering and SSR

- **R16-ROOT-1:** Mount with `ReactDOM.render(element, container)`, hydrate server HTML with `ReactDOM.hydrate` (16.0.0) and remove a root with `ReactDOM.unmountComponentAtNode`. `createRoot` and `hydrateRoot` do not exist on this line. Flag: any import from `react-dom/client`. [react-dom](https://16.reactjs.org/docs/react-dom.html)
- **R16-ROOT-2:** Render on the server with `renderToString`, `renderToStaticMarkup` or `renderToNodeStream` (16.0.0). `useLayoutEffect` in a server-rendered component logs a warning; move the logic to `useEffect`. Flag: `useLayoutEffect` in code that runs on the server. [react-dom-server](https://16.reactjs.org/docs/react-dom-server.html), [hooks reference](https://16.reactjs.org/docs/hooks-reference.html)
- **R16-ROOT-3:** Keep render bodies, constructors and `shouldComponentUpdate` free of side effects. `<React.StrictMode>` (16.3.0) double-invokes them in development, and in 16.8.0 and later also function-component bodies that use Hooks. Flag: network calls, mutation or subscriptions in render. [strict mode](https://16.reactjs.org/docs/strict-mode.html)

## Hooks and effects

- **R16-HOOK-1:** Use Hooks only when every React package resolves to 16.8.0 or higher. Flag: `useState`, `useEffect` or other Hooks in a module whose `react` or `react-dom` resolves below 16.8.0. [16.8 post](https://legacy.reactjs.org/blog/2019/02/06/react-v16.8.0.html)
- **R16-HOOK-2:** Call Hooks at the top level of a function component or custom Hook only. Run `eslint-plugin-react-hooks` with `rules-of-hooks: error` and `exhaustive-deps: warn` (16.8.3+). Flag: Hooks in conditions, loops, nested functions or class methods. [hooks rules](https://16.reactjs.org/docs/hooks-rules.html)
- **R16-EFF-1:** Return `undefined` or a cleanup function from an effect callback. An `async` callback returns a Promise and triggers a warning from 16.8.0. Flag: `useEffect(async () => ...)`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R16-EFF-2:** Use `useEffect` for work that may run after paint and `useLayoutEffect` only for DOM reads or writes that must finish before paint. Effects flush before the next render. Flag: `useLayoutEffect` without a layout reason. [hooks reference](https://16.reactjs.org/docs/hooks-reference.html)

## Class components and lifecycles

- **R16-LIFE-1:** Do not write `componentWillMount`, `componentWillReceiveProps` or `componentWillUpdate`; the unprefixed names warn from 16.9.0. Use the constructor, `componentDidMount`, `static getDerivedStateFromProps`, `getSnapshotBeforeUpdate` (16.3.0) and `componentDidUpdate`. Use the `UNSAFE_` aliases (16.3.0) only to keep legacy code running. Flag: new code with any of the three names. [react-component](https://16.reactjs.org/docs/react-component.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R16-LIFE-2:** Do not use module-pattern (factory) components or `React.createFactory`; they are deprecated (16.9.0 and 16.13.0). Flag: a component function that returns an object with `render`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)

## Refs, context and events

- **R16-REF-1:** Create refs with `React.createRef()` (16.3.0), callback refs or `useRef` (16.8.0). Do not use string refs; StrictMode warns, and 16.13.0 warns for string refs that a codemod cannot convert. Flag: `ref="name"`, `this.refs`. [refs](https://16.reactjs.org/docs/refs-and-the-dom.html), [strict mode](https://16.reactjs.org/docs/strict-mode.html)
- **R16-REF-2:** Pass a ref to a child DOM node through `React.forwardRef` (16.3.0). Flag: a ref passed under a custom prop name to dodge `forwardRef`. [react-api](https://16.reactjs.org/docs/react-api.html)
- **R16-FIND-1:** Do not call `ReactDOM.findDOMNode`; StrictMode warns from 16.6.0. Attach a ref to the node. Flag: `findDOMNode`. [strict mode](https://16.reactjs.org/docs/strict-mode.html)
- **R16-CTX-1:** Share values with `React.createContext` (16.3.0), `static contextType` (16.6.0) or `useContext` (16.8.0). Do not use `childContextTypes`, `contextTypes` or `getChildContext`; legacy context works on all 16.x, StrictMode warns from 16.6.0, and a later major removes it. Flag: those three names. [context](https://16.reactjs.org/docs/context.html), [legacy context](https://16.reactjs.org/docs/legacy-context.html)
- **R16-EVT-1:** Read `SyntheticEvent` fields before the handler returns, or call `e.persist()` first; events are pooled on 16.x and their fields are nulled afterwards. Flag: `e.target` or `e.currentTarget` read inside `setTimeout`, a Promise callback or a `setState` updater. [events](https://16.reactjs.org/docs/events.html), [pooling](https://legacy.reactjs.org/docs/legacy-event-pooling.html)

```jsx
function onChange(e) {
  const value = e.target.value;
  setTimeout(() => save(value), 300);
}
```

## Error boundaries and code splitting

- **R16-ERR-1:** Catch render errors with a class component that defines `static getDerivedStateFromError` (16.6.0) to render the fallback and `componentDidCatch` (16.0.0) to log. Function components cannot be boundaries. A boundary does not catch errors in event handlers, async code, server rendering or itself, and an error no boundary catches unmounts the whole tree. Flag: lazy or risky regions without a boundary. [error boundaries](https://16.reactjs.org/docs/error-boundaries.html)
- **R16-SUSP-1:** Split code with `React.lazy(() => import('./Panel'))` (16.6.0) inside `<Suspense fallback={...}>`, under an error boundary. The module needs a default export. Suspense supports only `React.lazy` on this line, so do not fetch data with it, and `lazy` does not work in server rendering. Flag: `lazy` in SSR code, Suspense around data loading. [code splitting](https://16.reactjs.org/docs/code-splitting.html), [react-api](https://16.reactjs.org/docs/react-api.html)

```jsx
const Panel = React.lazy(() => import('./Panel'));
<ErrorBoundary><React.Suspense fallback={<Spinner />}><Panel /></React.Suspense></ErrorBoundary>
```

## JSX, TypeScript and API gate

- **R16-JSX-1:** Keep `import React from 'react'` in every JSX file on 16.0.0 through 16.13.x. From 16.14.0 the automatic runtime is available: set Babel `runtime: "automatic"` (7.9.0+) or `tsconfig` `"jsx": "react-jsx"` (TypeScript 4.1+), and turn off `react/react-in-jsx-scope`. Flag: a JSX file without `React` in scope under the classic transform. [JSX transform post](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html)
- **R16-TS-1:** Pair `react` 16 with `@types/react` 16.x and `@types/react-dom` 16.x. Flag: `@types/react` 17 or later. [@types/react](https://unpkg.com/@types/react@16.14.69/package.json)
- **R16-API-1:** Use only APIs that exist in 16.x. Flag: `createRoot`, `hydrateRoot`, `useId`, `useTransition`, `useDeferredValue`, `useSyncExternalStore` from `react`, `startTransition`, `use`, `useActionState`, `unstable_`-prefixed APIs. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)

## Security

- **R16-SEC-1:** Server-render only with `react-dom` 16.4.2 or later, or the backports 16.0.1, 16.1.2, 16.2.1 and 16.3.3 (CVE-2018-6341, an attacker-controlled attribute name). Flag: SSR on `react-dom` 16.0.0 through 16.3.x below the backport. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R16-SEC-2:** Reject `javascript:` URLs in `href` and `src`; React deprecated them in 16.9.0. Flag: user-supplied URLs without scheme validation. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)

## Removed, renamed and deprecated in this line

Carried over from React 15 ([16.0.0 notes](https://github.com/react/react/blob/main/CHANGELOG.md)):
- [ ] Polyfill `Map`, `Set` and `requestAnimationFrame` in browsers that lack them.
- [ ] Import test helpers from `react-dom/test-utils` and `react-test-renderer`; `create-react-class` moved to its own package.
- [ ] UMD builds moved to paths such as `umd/react.development.js`.
- [ ] An error that no boundary catches unmounts the whole tree.
- [ ] Replace `unstable_createPortal` with `ReactDOM.createPortal`; unprefixed lifecycle names, `javascript:` URLs and module-pattern components warn from 16.9.0.

## New in this line

- 16.0.0: error boundaries (`componentDidCatch`), `ReactDOM.createPortal`, arrays and strings as render results, `ReactDOM.hydrate`, `renderToNodeStream`.
- 16.2.0: `React.Fragment` as a named export.
- 16.3.0: `createContext`, `createRef`, `forwardRef`, `getDerivedStateFromProps`, `getSnapshotBeforeUpdate`, `UNSAFE_` lifecycles, `React.StrictMode`.
- 16.6.0: `React.memo`, `React.lazy`, `Suspense`, `static contextType`, `getDerivedStateFromError`.
- 16.8.0: Hooks, `act()`, `eslint-plugin-react-hooks`. 16.9.0: `<React.Profiler>`, `act(async () => ...)`. 16.14.0: automatic JSX runtime.

## Review checklist

- [ ] The package resolves `react` and `react-dom` to 16.x, and every API used is at or below that minor.
- [ ] No Hooks below 16.8.0, no root API from 18 or 19, no `unstable_` API.
- [ ] No unprefixed legacy lifecycles, string refs, `findDOMNode` or legacy context in new code.
- [ ] Event fields are not read asynchronously without `e.persist()`.
- [ ] Each `lazy` region sits inside `Suspense` and an error boundary, and is not server-rendered.
- [ ] Server rendering runs on `react-dom` 16.4.2 or later.
