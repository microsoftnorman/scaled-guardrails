---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs"
---
# React 17.0.2 line (17.x): framework-first

Apply only to packages whose resolved `react` and `react-dom` version is 17.0.0 through 17.0.x; ignore it for every other version. It implements `R-FW-1` to `R-FW-9` from `react-standards`. React 17 adds no new developer-facing APIs over 16.14, so every API below exists from 17.0.0.
Last verified: 2026-12-10 against React 17.0.2.
Primary sources: [React API](https://17.reactjs.org/docs/react-api.html), [Hooks reference](https://17.reactjs.org/docs/hooks-reference.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| R-FW-1 state | `useState`, `useReducer`, `React.createContext` + `useContext`, class `this.state` with `setState`; the approved store for app-wide state | Custom store, pub-sub bus, module-level mutable value read by components; legacy `childContextTypes` |
| R-FW-2 server data | The approved data library or framework data API. React 17 has no data-loading primitive; Suspense supports only `React.lazy` | Direct `fetch`/`axios` in components, custom cache or retry loop, Suspense for data, `use`, Server Components, Server Actions |
| R-FW-3 routing | The approved router's components and hooks. React 17 ships no router | `window.location` assignment, `history.pushState`, hash router |
| R-FW-4 DOM | `React.createRef`, `useRef`, callback refs, `React.forwardRef`, `ReactDOM.createPortal` | `document.querySelector`, `innerHTML` writes, jQuery on React nodes, `findDOMNode`, string refs |
| R-FW-5 built-ins | Error boundary class (`getDerivedStateFromError`, `componentDidCatch`); `React.lazy` + `Suspense`; `React.Fragment`; `StrictMode`; `Profiler`. Store subscriptions: `use-sync-external-store/shim`. IDs, transitions, form actions, optimistic UI and document metadata have no React 17 built-in | Hand-written error-boundary library, a wrapper library for client-side splitting where `lazy` fits, `useId`/`useTransition`/`useOptimistic`/`<title>` hoisting copied from newer lines |
| R-FW-6 forms | The approved form library, or controlled inputs (`value` + `onChange`) and uncontrolled inputs with refs | Custom form-state framework, `<form action={fn}>`, `useActionState`, `useFormStatus` |
| R-FW-7 components | The approved component library and design tokens | Re-implemented button, dialog, menu, table or input |
| R-FW-8 performance | `React.memo`, `useMemo`, `useCallback`, `PureComponent` or `shouldComponentUpdate` in classes | Module-level result cache, memoizing higher-order component |
| R-FW-9 dependencies | One library per role; code-owner approval for a new runtime dependency | A second state, data, router or form library; a polyfill or library for a built-in listed above |

When the framework has no capability for a need, say so, name the closest option from the table and stop that part of the work until an ADR records an exception (`framework-exception: <RULE-ID> <path-to-ADR>`).

## R-FW-1: state

Use:
```jsx
const [count, setCount] = useState(0);
const ThemeContext = React.createContext('light'); // pass value= on every Provider
```
Do not:
```js
export const store = { user: null }; // module-level mutable value read by components
```

## R-FW-2: server data

React 17 contains no server-data API. Load data through the approved library or framework API. Without one, put each request in one shared custom Hook that ignores stale responses and aborts on cleanup (`R-STATE-5`).

Use:
```jsx
function useItems(url) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    api.getItems(url, { signal: controller.signal }).then(setItems);
    return () => controller.abort();
  }, [url]);
  return items;
}
```
Do not:
```jsx
<React.Suspense fallback={<Spinner />}><ItemsThatThrowPromises /></React.Suspense>
```
Suspense supports only `React.lazy` on this line ([React API](https://17.reactjs.org/docs/react-api.html)). Class components fetch in `componentDidMount` ([AJAX FAQ](https://17.reactjs.org/docs/faq-ajax.html)).

## R-FW-3: routing

Navigate with the approved router. React 17 has none; do not build one.

## R-FW-4: DOM access

Use:
```jsx
const inputRef = React.useRef(null);
<input ref={inputRef} />;
ReactDOM.createPortal(<Modal />, modalRootElement); // container created outside the React root
```
Do not:
```jsx
document.querySelector('#name').focus();
ReactDOM.findDOMNode(this).focus();
```

## R-FW-5: built-ins

Use:
```jsx
class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { report(error, info); }
  render() { return this.state.failed ? <Fallback /> : this.props.children; }
}
const Panel = React.lazy(() => import('./Panel'));
```
Do not:
```jsx
const id = useId();                    // 18.0.0
startTransition(() => setTab(next));   // 18.0.0
```
- A component that must read an external mutable store uses `useSyncExternalStore` from `use-sync-external-store/shim` (the 1.2.0 package peers `^16.8.0 || ^17.0.0 || ^18.0.0`; [package.json](https://unpkg.com/use-sync-external-store@1.2.0/package.json)). `useSyncExternalStore` from `react` does not exist here.
- React 17 has no ID hook. Take ids from data or from the approved component library. Without either, stop and request an ADR.
- Error boundaries exist only as classes. Wrap them once in a shared component; do not add a library for them.

## R-FW-6: forms

Use controlled inputs or the approved form library:
```jsx
<input value={name} onChange={(e) => setName(e.target.value)} />
```
Do not:
```jsx
<form action={saveAction}><SubmitButton /></form> // form Actions: 19.0.0
```

## R-FW-8: performance

Use:
```jsx
const Row = React.memo(function Row({ item }) { return <li>{item.name}</li>; });
const total = useMemo(() => sum(items), [items]);
```
`React.memo` compares props shallowly and must return `null` or an element, never `undefined` ([React API](https://17.reactjs.org/docs/react-api.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)). Do not write result caches at module level.

## Not available on this line

- 18.0.0: `createRoot`, `hydrateRoot` (`react-dom/client`), `useId`, `useTransition`, `startTransition`, `useDeferredValue`, `useSyncExternalStore` (from `react`), `useInsertionEffect`, streaming SSR (`renderToPipeableStream`). The 17.0.0 notes list `unstable_startTransition` and `unstable_useOpaqueIdentifier` under experimental Concurrent Mode; keep them out of application code. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- 19.0.0: `use`, `useActionState`, `useOptimistic`, `useFormStatus`, `<form action>`, document metadata tags, Server Components and Server Actions, `ref` as a prop, `<Context>` as a provider. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- Every line: `unstable_`-prefixed concurrent APIs belong to experimental builds. Do not use them on 17.x.
