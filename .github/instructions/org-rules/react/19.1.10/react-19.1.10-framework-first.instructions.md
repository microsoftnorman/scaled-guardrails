---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs"
---
# React 19.1.10 line (19.1.x): framework-first

Apply only to packages whose resolved `react` version is 19.1.0 through 19.1.x; ignore it for every other version.
Last verified: 2026-12-10 against 19.1.10.
Primary sources: [React 19 release post](https://react.dev/blog/2024/12/05/react-19), [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

Implements `R-FW-1` to `R-FW-9` from the shared React standards for this line. Check every new hook, module and dependency for a hand-written copy of a capability below.

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| R-FW-1 state | `useState`, `useReducer`, context; `use(Context)`; `useSyncExternalStore` for external stores; the approved store for app-wide state | Custom global store, pub-sub bus, or a module-level mutable variable that components read |
| R-FW-2 server data | Async Server Components or the framework loader; `use(promise)` with a promise created outside render; Server Functions for mutations; or the approved data library | `useEffect` + `fetch` + `useState` loading flags; direct `fetch`/`axios` in a component; a promise created inside the rendering component and passed to `use` |
| R-FW-3 routing | The approved router's links, hooks and navigation; `startTransition` around navigations | `window.location` assignment, `history.pushState`, hand-built hash router |
| R-FW-4 DOM | `ref` as a prop, ref callbacks with cleanup, `useImperativeHandle`, `createPortal` | `findDOMNode`, string refs, `document.querySelector` on React nodes, `innerHTML` writes, an HTML comment as a root container |
| R-FW-5 built-ins | Error Boundary plus root `onCaughtError`/`onUncaughtError`/`onRecoverableError`; `lazy` + `Suspense`; `useId`; `useSyncExternalStore`; `useTransition`/`startTransition`; `useDeferredValue`; `useOptimistic`; `<title>`/`<meta>`/`<link>`; `preload`/`preinit`; `captureOwnerStack` for dev diagnostics (R19-NEW-9) | Homemade ID counters or `uuid` for DOM ids; hand-written subscribe hooks; debounce wrappers for deferral; a head-management library; a custom dynamic-import loader |
| R-FW-6 forms | `<form action={fn}>`, `formAction`, `useActionState`, `useFormStatus`, `useOptimistic`, `requestFormReset` (R19-NEW-1, R19-NEW-2, R19-NEW-3) | New form built on `onSubmit` + `preventDefault` with hand-written pending, error and reset state; a custom form-state framework |
| R-FW-7 components | The approved component library and design tokens; `ref` as a prop and `<Context>` as provider in wrappers | A recreated button, dialog, menu, table or input; a new `forwardRef` wrapper |
| R-FW-8 performance | `memo`, `useMemo`, `useCallback`, or React Compiler 1.0 where enabled (R19-RC-1); `useDeferredValue`, transitions | Module-level result caches, memoizing higher-order components, new performance-only memoization under the compiler |
| R-FW-9 dependencies | React 19.1.x built-ins and the approved library for each role | A head-management library, a `use-sync-external-store` shim, an ID library, `react-compiler-runtime` at `target: '19'`, a second library for an approved role |

## R-FW-1 state

Use:

```tsx
const ThemeContext = createContext("light");
function Panel() {
  const theme = use(ThemeContext);
  return <div data-theme={theme} />;
}
<ThemeContext value="dark"><Panel /></ThemeContext>;
```

Do not:

```tsx
const listeners = new Set<() => void>();
export let counter = 0; // module-level state read by components
```

## R-FW-2 server data

Use (Server Component, then a Client Component that unwraps a promise created on the server):

```tsx
// page.tsx (Server Component)
async function Page({ id }: { id: string }) {
  const commentsPromise = getComments(id);
  return <Comments commentsPromise={commentsPromise} />;
}

// comments.tsx
"use client";
function Comments({ commentsPromise }: { commentsPromise: Promise<Comment[]> }) {
  const comments = use(commentsPromise);
  return <List items={comments} />;
}
```

Do not:

```tsx
useEffect(() => { fetch(`/api/comments/${id}`).then((r) => r.json()).then(setComments); }, [id]);
const comments = use(fetch(`/api/comments/${id}`).then((r) => r.json())); // new promise every render
```

[use](https://react.dev/reference/react/use), [server-components](https://react.dev/reference/rsc/server-components). A Client Component file declares `'use client'` as its first statement ([use-client](https://react.dev/reference/rsc/use-client)).

## R-FW-4 DOM access

Use a ref prop and a portal for overlays:

```tsx
function Field({ ref, ...props }: React.ComponentProps<"input">) {
  return <input ref={ref} {...props} />;
}
createPortal(<Modal />, document.body);
```

Do not:

```tsx
const Field = forwardRef((props, ref) => <input ref={ref} {...props} />);
ReactDOM.findDOMNode(this); // removed in 19
```

[release post](https://react.dev/blog/2024/12/05/react-19), [upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide).

## R-FW-5 built-ins

Use `useId` for label and ARIA ids, `useSyncExternalStore` for browser or third-party stores, `useDeferredValue(value, initialValue)` for deferred rendering, `lazy` with `Suspense` for code splitting, root error options for reporting, and `captureOwnerStack` behind a development guard for overlays ([captureOwnerStack](https://react.dev/reference/react/captureOwnerStack)).

Do not:

```tsx
let nextId = 0;
const id = `field-${nextId++}`; // use useId()
```

## R-FW-6 forms

Use:

```tsx
function Rename({ current }: { current: string }) {
  const [error, submit, pending] = useActionState(
    async (_prev: string | null, data: FormData) => renameAction(String(data.get("name"))),
    null,
  );
  return (
    <form action={submit}>
      <input name="name" defaultValue={current} />
      <button disabled={pending}>Save</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

Do not:

```tsx
<form onSubmit={async (e) => { e.preventDefault(); setPending(true); /* hand-written state */ }}>
```

`onSubmit` stays valid for forms that do not mutate server state. [form](https://react.dev/reference/react-dom/components/form), [useActionState](https://react.dev/reference/react/useActionState), [useOptimistic](https://react.dev/reference/react/useOptimistic).

## R-FW-8 performance

Use plain components when `babel-plugin-react-compiler` 1.0 is enabled; leave existing `useMemo`/`useCallback` where they are. Without the compiler, memoize with `memo`, `useMemo` and `useCallback`. Do not add a cache keyed on module-level `Map`s or a memoizing higher-order component. [Compiler 1.0 post](https://react.dev/blog/2025/10/07/react-compiler-1)

## R-FW-9 dependencies

The compiler plugin and `eslint-plugin-react-hooks` are the approved extras for this line. On `target: '19'` the compiled output imports `react/compiler-runtime`, so `react-compiler-runtime` is unnecessary. [target](https://react.dev/reference/react-compiler/target)

## Not available on this line

Do not use these; they belong to later lines.

- 19.2.0: `<Activity>`, `useEffectEvent`, `cacheSignal`, `resume` and partial pre-rendering APIs.
- 19.3.0: `<ViewTransition>`, `addTransitionType`, Fragment refs, `browser()`, Trusted Types integration.

Sources: [19.2 post](https://react.dev/blog/2025/10/01/react-19-2), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).
