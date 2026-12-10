---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs,**/package.json"
---
# React 18.3.1 rules

Apply only to packages whose resolved `react` and `react-dom` version is 18.0.0 through 18.3.x; ignore it for every other version. Rules marked 18.3 apply from 18.3.0.
Last verified: 2026-12-10 against React 18.3.1.
Primary sources: [18.react.dev](https://18.react.dev), [React v18 post](https://react.dev/blog/2022/03/29/react-v18), [upgrade guide](https://react.dev/blog/2022/03/08/react-18-upgrade-guide), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

## Rendering and root API

- **R18-ROOT-1:** Mount with `createRoot` from `react-dom/client`. `ReactDOM.render` logs a warning and runs the app in React 17 mode, which turns off automatic batching and concurrent features. Flag: `render` or `hydrate` imported from `react-dom`. [createRoot](https://18.react.dev/reference/react-dom/client/createRoot)
  ```tsx
  import { createRoot } from 'react-dom/client';
  const container = document.getElementById('root');
  if (container) createRoot(container).render(<App />);
  ```
- **R18-ROOT-2:** Hydrate server HTML with `hydrateRoot(container, <App />)` and update later with `root.render`. `root.render` on a server-rendered container clears it. A configured `identifierPrefix` must equal the server value. Flag: `createRoot` on a container that holds server HTML. [hydrateRoot](https://18.react.dev/reference/react-dom/client/hydrateRoot)
- **R18-ROOT-3:** Stop a root with `root.unmount()` and never call `root.render` on it afterwards; React throws "Cannot update an unmounted root". Flag: `root.render` after `root.unmount()`. [createRoot](https://18.react.dev/reference/react-dom/client/createRoot)
- **R18-ROOT-4:** Report recoverable errors through the `onRecoverableError` root option. Flag: `onCaughtError` or `onUncaughtError` in a `createRoot` or `hydrateRoot` call; they arrived in 19.0.0. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R18-BATCH-1:** Rely on automatic batching, which `createRoot` enables for updates inside promises, timeouts and native handlers. Use `flushSync` from `react-dom` only to read the DOM synchronously for a third-party integration. Flag: `flushSync` without a comment that names the DOM read. [React v18 post](https://react.dev/blog/2022/03/29/react-v18)

## Hooks and effects

- **R18-STRICT-1:** Wrap the root in `<StrictMode>` and write every Effect so setup, cleanup, setup is harmless. In development React re-renders components and re-runs each Effect once on mount. Flag: a `useRef` flag that skips the second run; an Effect that opens a subscription, timer or connection without a cleanup. [StrictMode](https://18.react.dev/reference/react/StrictMode)
- **R18-EFF-1:** Use Effects only to synchronize with an external system. Derive values during render and run user-triggered work in event handlers. Flag: an Effect whose body only calls a state setter with a value computed from props or state. [useEffect](https://18.react.dev/reference/react/useEffect)
- **R18-EFF-2:** List every reactive value in the dependency array and fix the cause of an `exhaustive-deps` report. Flag: `eslint-disable` for `react-hooks/exhaustive-deps` or `react-hooks/rules-of-hooks`. [Rules of React](https://react.dev/reference/rules)
- **R18-EFF-3:** Keep `useInsertionEffect` inside CSS-in-JS libraries. It runs before layout effects, cannot update state and sees no attached refs. Flag: `useInsertionEffect` in application code. [useInsertionEffect](https://18.react.dev/reference/react/useInsertionEffect)
- **R18-CONC-1:** Pass a synchronous function to `startTransition` or the `startTransition` from `useTransition`. Updates after an `await` or timeout are not transitions, and 18 has no async Actions. Flag: an `async` callback passed to `startTransition`. [startTransition](https://18.react.dev/reference/react/startTransition)
- **R18-CONC-2:** Keep a controlled text input's value in urgent state and move only the expensive result into a transition or `useDeferredValue`. Transitions cannot control text inputs. Flag: `setValue` for an `<input>` inside `startTransition`. [useTransition](https://18.react.dev/reference/react/useTransition)
- **R18-CONC-3:** Call `useDeferredValue(value)` with one argument and a primitive or an object created outside render. The `initialValue` argument arrived in 19.0.0. Flag: a second argument. [useDeferredValue](https://18.react.dev/reference/react/useDeferredValue)
- **R18-ID-1:** Create DOM ids with `useId`. Do not use its result as a list `key`. Flag: `Math.random()`, a module counter or `Date.now()` used for an `id`; `useId` inside `.map`. [useId](https://18.react.dev/reference/react/useId)
- **R18-STORE-1:** Subscribe to an external mutable store with `useSyncExternalStore`. `getSnapshot` returns a cached immutable value, and `subscribe` is a stable function declared outside the component or memoized. Flag: an Effect plus `useState` that mirrors a store; a `getSnapshot` that builds a new object on each call. [useSyncExternalStore](https://18.react.dev/reference/react/useSyncExternalStore)

## Refs and events

- **R18-EVT-1:** Forward a ref to a function component with `forwardRef`. A `ref` is not a regular prop on 18, and `props.ref` is `undefined`. Flag: a function component that reads or types `ref` among its props. [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

## SSR and hydration

- **R18-SSR-1:** Render on Node with `renderToPipeableStream`, or on Web Streams runtimes with `renderToReadableStream`, and pair it with `hydrateRoot`. Call `pipe` in `onShellReady` to stream, or in `onAllReady` for crawlers and static output. Keep `console.error` in a custom `onError`. Flag: `renderToString` or `renderToStaticMarkup` in a request handler of a Suspense app; `renderToNodeStream`. [renderToPipeableStream](https://18.react.dev/reference/react-dom/server/renderToPipeableStream)
  ```tsx
  const { pipe } = renderToPipeableStream(<App />, {
    bootstrapScripts: ['/main.js'],
    onShellReady() { res.setHeader('content-type', 'text/html'); pipe(res); },
  });
  ```
- **R18-SSR-2:** Render identical output on the server and the first client render. A text mismatch is an error, and the client falls back to the nearest Suspense boundary. Flag: `window`, `Date.now()`, `Math.random()` or locale reads that change the first render. [Upgrade guide](https://react.dev/blog/2022/03/08/react-18-upgrade-guide)

## TypeScript

- **R18-TS-1:** Declare `children` in every props type that receives it, for example `children?: React.ReactNode`. `@types/react@18` removed the implicit `children`. Flag: `props.children` read on a type without it. [Upgrade guide](https://react.dev/blog/2022/03/08/react-18-upgrade-guide)
- **R18-TS-2:** Keep `@types/react` and `@types/react-dom` on `^18` while `react` is 18. Flag: a different type major. [Upgrade guide](https://react.dev/blog/2022/03/08/react-18-upgrade-guide)

## Deprecations that warn on 18.3

- **R18-REM-1:** Replace `findDOMNode` with a ref on the element. 18.3 warns outside StrictMode. Flag: `findDOMNode`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R18-REM-2:** Replace legacy context (`contextTypes`, `childContextTypes`, `getChildContext`) with `createContext` plus `static contextType` or `useContext`. 18.3 warns outside StrictMode. Flag: those three names. [Component](https://18.react.dev/reference/react/Component)
- **R18-REM-3:** Replace string refs and `this.refs` with `useRef`, `createRef` or a callback ref. 18.3 warns outside StrictMode. Flag: `ref="name"`. [Component](https://18.react.dev/reference/react/Component)
- **R18-REM-4:** Replace `defaultProps` on function components with ES default parameters. Class components keep `static defaultProps`. 18.3 warns. Flag: `Fn.defaultProps =`. [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R18-REM-5:** Pass `key` directly in JSX. 18.3 warns when a spread object contains `key`. Flag: `<Item {...props} />` where `props` holds `key`.
  ```tsx
  <Item key={id} {...rest} />
  ```
  [Source](https://raw.githubusercontent.com/facebook/react/v18.3.1/packages/react/src/jsx/ReactJSXElementValidator.js)
- **R18-REM-6:** Replace `unmountComponentAtNode` with `root.unmount()`. Replace `unstable_renderSubtreeIntoContainer` with a portal. Flag: both names. [react-dom](https://18.react.dev/reference/react-dom)
- **R18-REM-7:** Replace `renderToStaticNodeStream` and `renderToNodeStream` with `renderToPipeableStream`. For static output call `pipe` in `onAllReady`. 18.3 warns for `renderToStaticNodeStream`. Flag: both names. [Source](https://raw.githubusercontent.com/facebook/react/v18.3.1/packages/react-dom/src/server/ReactDOMLegacyServerNodeStream.js)
- **R18-PREP-1:** Clear every development warning on 18.3.1 before upgrading to 19. The policy page says a warning-free app on the latest release is compatible with the next major. Flag: console warnings listed in R18-REM-1..7 and R18-TEST-3..4. [Versioning policy](https://react.dev/community/versioning-policy)
- **R18-PREP-2:** Use the automatic JSX runtime now; React 19 requires it. Flag: a classic runtime setting. [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)
- **R18-PREP-3:** Declare prop types with TypeScript. React 19 silently ignores `propTypes` on function components, and 18.3 does not warn about them. Flag: new `propTypes` assignments. [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)

## Removed, renamed and deprecated in this line

- [ ] `ReactDOM.render`, `hydrate`: deprecated in 18.0.0, replaced by `createRoot`, `hydrateRoot` (R18-ROOT-1/2).
- [ ] `unmountComponentAtNode`, `unstable_renderSubtreeIntoContainer`: deprecated in 18.0.0; the first warns from 18.3.0 (R18-REM-6).
- [ ] `renderToNodeStream`: deprecated in 18.0.0 (R18-REM-7).
- [ ] `ReactDOM.render` callback: gone with `createRoot`; no one-to-one replacement.
- [ ] Implicit `children` in `@types/react@18` (R18-TS-1).
- [ ] The setState-on-unmounted-component warning no longer exists; do not add `isMounted` flags for it.
- [ ] The 18.3 list in R18-REM-1..7 and R18-TEST-3..4.

## New in this line

- 18.0.0: `createRoot`, `hydrateRoot`, automatic batching, `startTransition`, `useTransition`, `useDeferredValue`, `useId`, `useSyncExternalStore`, `useInsertionEffect`, Suspense with streaming SSR, selective hydration, StrictMode Effect re-run, components that return `undefined`.
- 18.3.0: the warnings in R18-REM-1..7.
- 18.3.1: `act` exported from `react`.

## Review checklist

- [ ] Roots use `react-dom/client`; no `render` or `hydrate` call remains.
- [ ] Every Effect has a cleanup that survives the StrictMode re-run, with full dependencies.
- [ ] No `startTransition(async ...)`, no text input inside a transition.
- [ ] No 19.x API (see `react-18.3.1-framework-first`, "Not available on this line").
- [ ] `children` typed; `@types/react` on 18.
- [ ] No 18.3 warning source: `findDOMNode`, legacy context, string refs, function `defaultProps`, spread `key`, `unmountComponentAtNode`.
