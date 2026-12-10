---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs"
---
# React 18.3.1 framework-first rules

Apply only to packages whose resolved `react` and `react-dom` version is 18.0.0 through 18.3.x; ignore it for every other version. This file implements `R-FW-1`..`R-FW-9` from `react-standards` for this line.
Last verified: 2026-12-10 against React 18.3.1.
Primary sources: [18.react.dev](https://18.react.dev), [React v18 post](https://react.dev/blog/2022/03/29/react-v18), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide).

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| R-FW-1 state | `useState`, `useReducer`, `createContext` with `useContext`; `useSyncExternalStore` for a store outside React | A module-level mutable variable, pub-sub or event bus that components read; `useEffect` plus `useState` that mirrors a store |
| R-FW-2 server data | The approved data library or framework data API. Suspense-based data fetching works only through a Suspense-enabled framework | `fetch` or `axios` in a component or Effect; a handwritten cache, dedupe, retry or polling loop; `use(promise)` |
| R-FW-3 routing | The approved router's components and hooks. A router marks navigations as transitions with `startTransition` | `window.location` assignment, `history.pushState`, a handwritten hash router |
| R-FW-4 DOM | `useRef`, callback refs, `createPortal` from `react-dom`; `flushSync` only for a third-party DOM read | `document.getElementById` or `querySelector` on React nodes, `innerHTML`, jQuery, `findDOMNode`, string refs |
| R-FW-5 built-ins | Error boundary: class with `static getDerivedStateFromError` and `componentDidCatch`. Code splitting: `React.lazy` inside `<Suspense>`. IDs: `useId`. Stores: `useSyncExternalStore`. Transitions: `useTransition`, `startTransition`, `useDeferredValue` | A handwritten id, subscribe or lazy-loading helper; a try/catch around JSX as an error boundary; any 19.x API |
| R-FW-6 forms | The approved form library, or controlled components with `useState` or `useReducer` | `<form action={fn}>`, `useActionState`, `useFormStatus`; a custom form-state framework |
| R-FW-7 components | The approved component library and design tokens | A recreated button, dialog, menu, table or input |
| R-FW-8 performance | `memo`, `useMemo`, `useCallback`, `lazy`, `useTransition`, `useDeferredValue` | Module-level result caches; memoizing higher-order components |
| R-FW-9 dependencies | Built-ins from this table; one library per role | A shim or package that backports a 19.x API; a second library for a role that has an approved one |

Sources for the row contents: [useTransition](https://18.react.dev/reference/react/useTransition), [useId](https://18.react.dev/reference/react/useId), [useSyncExternalStore](https://18.react.dev/reference/react/useSyncExternalStore), [lazy](https://18.react.dev/reference/react/lazy), [Suspense](https://18.react.dev/reference/react/Suspense), [Component](https://18.react.dev/reference/react/Component), [flushSync](https://18.react.dev/reference/react-dom/flushSync).

## R-FW-1 state and external stores

Use:
```tsx
const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
```
Do not:
```tsx
const [state, setState] = useState(store.get());
useEffect(() => store.on('change', () => setState(store.get())), []);
```
The Effect copy duplicates the built-in subscription API that React 18 added for concurrent rendering. [React v18 post](https://react.dev/blog/2022/03/29/react-v18), [useSyncExternalStore](https://18.react.dev/reference/react/useSyncExternalStore)

## R-FW-2 server data

The 18 Suspense page says Suspense does not detect data fetched inside an Effect or event handler, and that Suspense-enabled data fetching without an opinionated framework is not yet supported. Its list of Suspense sources (a Suspense-enabled framework, `lazy`, and `use`) includes `use`, which shipped in 19.0.0 and is excluded here. Use the approved data library or framework API.
```tsx
const { data } = useApprovedQuery(['albums', artistId]); // approved library hook
```
Do not:
```tsx
useEffect(() => { fetch(`/api/albums/${artistId}`).then(r => r.json()).then(setAlbums); }, [artistId]);
```
[Suspense](https://18.react.dev/reference/react/Suspense)

## R-FW-4 DOM access

Use:
```tsx
const inputRef = useRef<HTMLInputElement>(null);
return createPortal(<Dialog />, document.body);
```
Do not: `document.querySelector('#name')`, `el.innerHTML = html`, `findDOMNode(this)`, `ref="name"`. [flushSync](https://18.react.dev/reference/react-dom/flushSync)

## R-FW-5 built-ins

Error boundaries have no hook on 18; write a class.
```tsx
class Boundary extends Component<{ fallback: ReactNode; children?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { logToService(error, info.componentStack); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
```
Code splitting:
```tsx
const Preview = lazy(() => import('./Preview'));
<Suspense fallback={<Spinner />}><Preview /></Suspense>
```
Do not: `<title>` or `<meta>` for metadata (use the framework or approved library on 18), `useOptimistic`, `use`, a handwritten `useUniqueId`. `logToService` stands for the approved logging call. [Component](https://18.react.dev/reference/react/Component)

## R-FW-6 forms

Use controlled inputs with `useState`, or the approved form library.
```tsx
<form onSubmit={handleSubmit}><input value={name} onChange={e => setName(e.target.value)} /></form>
```
Do not: `<form action={saveAction}>`, `useActionState(saveAction, init)`, `useFormStatus()`. They arrived in 19.0.0.

## R-FW-8 performance

Use `memo`, `useMemo` and `useCallback` where profiling shows a cost, and `useDeferredValue` for a slow derived render.
```tsx
const deferred = useDeferredValue(query);
const rows = useMemo(() => filter(items, deferred), [items, deferred]);
```
Do not: a module-level `Map` caching render results.

## Not available on this line

Never use these on 18.x. The version in brackets is where each arrived ([CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)).
- [19.0.0] `use`; `useActionState`; `useOptimistic`; `useFormStatus` from `react-dom`; `<form action>` Form Actions; `ref` as a prop and ref callback cleanup functions; `<Context>` as a provider; `<title>`, `<meta>` and `<link>` metadata support; `preinit`, `preinitModule`, `preconnect`, `prefetchDNS`, `preload`, `preloadModule`; stable Server Components and Server Functions; `onCaughtError` and `onUncaughtError` root options; the `initialValue` argument of `useDeferredValue`.
- [19.1.0] `captureOwnerStack`.
- [19.2.0] `<Activity>`; `useEffectEvent`.
- [19.3.0] `<ViewTransition>` and `addTransitionType`.
- [17 and earlier root API] `ReactDOM.render` and `hydrate` run in React 17 mode with a warning on 18; do not use them.
