---
applyTo: "**/*.jsx,**/*.tsx,**/*.js,**/*.ts,**/*.mjs,**/*.cjs"
---
# React 19.2.9 line (19.2.x): framework-first

Apply only to packages whose resolved `react` version is 19.2.0 through 19.2.x; ignore this file for every other version.
Last verified: 2026-12-10 against React 19.2.9.
Primary sources: [React 19 post](https://react.dev/blog/2024/12/05/react-19), [React 19.2 post](https://react.dev/blog/2025/10/01/react-19-2), [Rules of React](https://react.dev/reference/rules). It implements `R-FW-1` to `R-FW-9` from the shared standards for this line.

| Need | Required on this line | Blocking violation on this line |
|---|---|---|
| `R-FW-1` state | `useState`, `useReducer`, `useContext` with `<Ctx value>`, `useSyncExternalStore` for external stores, plus the approved store | Module-level mutable variables or a hand-written pub/sub store feeding components |
| `R-FW-2` server data | Server Components (`async` functions) or the framework data API; `use(promise)` with a cached promise; the approved data library | `fetch` inside a component body or Effect; a module-level cache `Map`; `use(fetch(...))` |
| `R-FW-3` routing | The approved router's links, hooks and navigation API | `window.location` assignment, `history.pushState`, `<a>` clicks intercepted by hand |
| `R-FW-4` DOM | `ref` prop, ref callbacks with cleanup, `createPortal`, `useId` | `document.getElementById`, `querySelector`, `innerHTML` writes on React-managed nodes |
| `R-FW-5` built-ins | Error boundaries with root `onCaughtError`/`onUncaughtError`, `lazy` with `Suspense`, `useId`, `useSyncExternalStore`, `useTransition`, `useDeferredValue`, `<Activity>`, `useEffectEvent`, hoisted `<title>`/`<meta>`/`<link>` | A hand-made equivalent: random id generators, subscribe-in-Effect stores, `useRef` copies of the latest callback, manual `<head>` edits |
| `R-FW-6` forms | `<form action>` with `useActionState`, `useFormStatus`, `useOptimistic` (`R19-NEW-1` to `R19-NEW-3`) | `onSubmit` + `preventDefault` + pending/error `useState` for a plain submission |
| `R-FW-7` components | The approved component library | A new in-repo clone of a library component |
| `R-FW-8` performance | React Compiler 1.0 where enabled (`R19-RC-1`), `useTransition`, `useDeferredValue`, `lazy` | New `memo`/`useMemo`/`useCallback` for performance in a compiler-enabled module |
| `R-FW-9` dependencies | The React API in the rows above | A new package for a capability these rows already cover |

## R-FW-1 state

Use:

```tsx
const ThemeContext = createContext<"light" | "dark">("light");
function App({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}
```

Do not: keep `let currentTheme = "light"` at module level and read it in render.

## R-FW-2 server data

Use a Server Component and pass the promise down; the Client Component reads it with `use` ([use](https://react.dev/reference/react/use)):

```tsx
// Server Component
export default function Page() {
  return <Comments promise={getComments()} />;
}
// Client Component
"use client";
function Comments({ promise }: { promise: Promise<Comment[]> }) {
  return use(promise).map((c) => <li key={c.id}>{c.text}</li>);
}
```

Do not: call `use(fetch("/api/comments"))` or `useEffect(() => { fetch(...).then(setData) }, [])` in a component; a promise created in render is not supported.

## R-FW-4 DOM access

Use a `ref` prop and a callback ref with cleanup ([guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide)):

```tsx
function Field({ ref, ...props }: React.ComponentProps<"input">) {
  return <input ref={ref} {...props} />;
}
```

Do not: wrap new components in `forwardRef`, assign string refs, or call `document.querySelector` on nodes React renders.

## R-FW-5 built-ins

Use `useEffectEvent` for non-reactive Effect values and `<Activity>` for state-preserving hiding ([Activity](https://react.dev/reference/react/Activity), [useEffectEvent](https://react.dev/reference/react/useEffectEvent)):

```tsx
<Activity mode={tab === "inbox" ? "visible" : "hidden"}>
  <Inbox />
</Activity>
```

Do not: pass an Effect Event to a child, add it to a dependency array, or hide UI with a CSS class while its Effects keep running. Render metadata where it belongs: `<title>{post.title}</title>` inside the component ([post](https://react.dev/blog/2024/12/05/react-19)).

## R-FW-6 forms

Use ([form](https://react.dev/reference/react-dom/components/form), [useActionState](https://react.dev/reference/react/useActionState)):

```tsx
function Rename({ save }: { save: (prev: State, data: FormData) => Promise<State> }) {
  const [state, formAction, isPending] = useActionState(save, { error: null });
  return (
    <form action={formAction}>
      <input name="name" disabled={isPending} />
      <button disabled={isPending}>Save</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
```

Show the pending result early with `useOptimistic`, and call its setter inside the Action ([useOptimistic](https://react.dev/reference/react/useOptimistic)). Do not: use `onSubmit` with `event.preventDefault()` and separate `useState` flags for pending and error, or the old `useFormState` name.

## R-FW-8 performance

Use the compiler through its Babel plugin, run first in the pipeline ([installation](https://react.dev/learn/react-compiler/installation)): `npm install -D babel-plugin-react-compiler@latest`. The compiler's `target` defaults to `'19'` and needs no extra runtime ([target](https://react.dev/reference/react-compiler/target)). Mark slow, non-urgent updates with `startTransition` or `useDeferredValue`.

Do not: wrap every component in `memo` or every callback in `useCallback` "to be safe" when the compiler is on ([Compiler 1.0](https://react.dev/blog/2025/10/07/react-compiler-1)).

## R-FW-3, R-FW-7, R-FW-9

Follow the shared standards: the approved router, the approved component library and the approved dependency list decide these rows. This line adds no router, component or dependency API of its own.

## Not available on this line

These APIs belong to React 19.3 and must not appear in code that resolves to 19.2.x:

- `<ViewTransition>`, `addTransitionType` and `<Fragment ref>` / `FragmentInstance` (`R19-NEW-8`).
- `browser()` from `react-dom` and the `onBrowserBailout` option.
- Rendering a Context imported from a `'use client'` module directly in a Server Component.
- Trusted Types pass-through (`R19-SEC-4`).

Removed in React 19 and unavailable here: `ReactDOM.render`, `ReactDOM.hydrate`, `unmountComponentAtNode`, `findDOMNode`, `propTypes` and `defaultProps` on function components, legacy context, string refs, `createFactory`, `react-dom/test-utils` (except `act`) and UMD builds. The hook `useFormState` was renamed to `useActionState`.
