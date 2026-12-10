---
applyTo: "**/*.test.*,**/*.spec.*,**/__tests__/**,**/package.json"
---
# React 16.14.0 line (16.x): testing

Apply only to packages whose resolved `react` and `react-dom` version is 16.0.0 through 16.14.x; ignore it for every other version.
Last verified: 2026-12-10 against React 16.14.0.
Primary sources: [Testing Recipes](https://16.reactjs.org/docs/testing-recipes.html), [Test Utilities](https://16.reactjs.org/docs/test-utils.html), [Testing Overview](https://16.reactjs.org/docs/testing.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

- **R16-TEST-1:** Test with `@testing-library/react` 12.x (12.1.5 declares peers `react <18.0.0`, `react-dom <18.0.0`, `@testing-library/dom ^8.0.0`, Node 12+). Versions 9.5.0, 10.4.9 and 11.2.7 declare peers `*`. Do not install version 13 or later; it peers `^18.0.0`. Flag: `@testing-library/react` 13+ in a React 16 package. [12.1.5](https://unpkg.com/@testing-library/react@12.1.5/package.json), [13.4.0](https://unpkg.com/@testing-library/react@13.4.0/package.json), [11.2.7](https://unpkg.com/@testing-library/react@11.2.7/package.json)
- **R16-TEST-2:** Wrap every render and every update that touches React state in `act()` from `react-dom/test-utils` (16.8.0). Use `await act(async () => { ... })` for asynchronous updates (16.9.0); on 16.8.x only the synchronous form exists. `act` also flushes effects. Flag: `ReactDOM.render` or a dispatched event in a test without `act`. [Testing Recipes](https://16.reactjs.org/docs/testing-recipes.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R16-TEST-3:** When a test uses `react-dom` directly, mount into a container appended to `document.body`, dispatch events with `bubbles: true`, and clean up with `ReactDOM.unmountComponentAtNode` plus `container.remove()`. React 16 attaches its event listeners to `document`, so an unattached container never receives them. RTL does this itself. Flag: `ReactDOM.render` into a detached `div` followed by dispatched events. [Testing Recipes](https://16.reactjs.org/docs/testing-recipes.html), [events](https://16.reactjs.org/docs/events.html)
- **R16-TEST-4:** Use a jsdom Jest environment and polyfill `requestAnimationFrame` (`raf/polyfill`) in the setup file; React 16 needs it even in tests, plus `Map` and `Set` where the runtime lacks them. Flag: `requestAnimationFrame is not defined` workarounds inside individual tests. [environment requirements](https://16.reactjs.org/docs/javascript-environment-requirements.html), [Testing Overview](https://16.reactjs.org/docs/testing.html)
- **R16-TEST-5:** Keep `react-test-renderer` on the exact `react` version. It exports its own `act`; do not call `act` from the wrong renderer, which warns from 16.9.0. Use `react-dom/test-utils` `Simulate` only where a real DOM event is unavailable. Flag: `react-test-renderer` at a different version than `react`. [Test Utilities](https://16.reactjs.org/docs/test-utils.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R16-TEST-6:** Test a custom Hook through a component rendered with RTL, or with `@testing-library/react-hooks` (3.7.0 peers `react >=16.9.0` and `react-test-renderer >=16.9.0`; 8.0.1 peers `^16.9.0 || ^17.0.0`, `react-dom`, `react-test-renderer`, `@types/react`). Packages on 16.8.x test Hooks through a component. Flag: calling a Hook outside a component in a test. [3.7.0](https://unpkg.com/@testing-library/react-hooks@3.7.0/package.json), [8.0.1](https://unpkg.com/@testing-library/react-hooks@8.0.1/package.json)
- **R16-TEST-7:** Do not add Enzyme or shallow-renderer tests (`R-TEST-2`). Existing Enzyme tests run on `enzyme` with `enzyme-adapter-react-16` (enzymejs lists it for `^16.4.0-0`; the 1.15.8 manifest peers `^16.0.0-0`); keep that adapter until the test is rewritten with RTL. Flag: a new `import { shallow } from 'enzyme'`. [enzyme](https://enzymejs.github.io/enzyme/), [adapter](https://unpkg.com/enzyme-adapter-react-16@1.15.8/package.json)
- **R16-TEST-8:** Do not set `IS_REACT_ACT_ENVIRONMENT`; it appears in the 18.0.0 CHANGELOG and no 16.x doc uses it. Do not import `act` from `react`; it is exported from `react-dom/test-utils` and `react-test-renderer` on 16.x. Flag: `globalThis.IS_REACT_ACT_ENVIRONMENT` or `import { act } from 'react'`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [Test Utilities](https://16.reactjs.org/docs/test-utils.html)
- **R16-TEST-9:** Wrap timer advancement that triggers updates (`jest.advanceTimersByTime`) in `act`, and read synthetic event fields inside the handler (events are pooled; `R16-EVT-1`). Flag: fake-timer advancement outside `act`. [Testing Recipes](https://16.reactjs.org/docs/testing-recipes.html)

```jsx
import { render, screen, fireEvent } from '@testing-library/react';

test('increments the counter', () => {
  render(<Counter />);
  fireEvent.click(screen.getByRole('button', { name: /add/i }));
  expect(screen.getByText('Count: 1')).toBeTruthy();
});
```

## Review checklist

- [ ] RTL major is 12 or lower; `react-test-renderer` equals the `react` version.
- [ ] Renders and updates run inside `act` (or RTL's wrappers).
- [ ] The Jest setup polyfills `requestAnimationFrame`.
- [ ] No new Enzyme or shallow-renderer test, no `IS_REACT_ACT_ENVIRONMENT`.
