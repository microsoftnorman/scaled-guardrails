---
applyTo: "**/*.test.*,**/*.spec.*,**/__tests__/**,**/package.json"
---
# React 17.0.2 line (17.x): testing

Apply only to packages whose resolved `react` and `react-dom` version is 17.0.0 through 17.0.x; ignore it for every other version.
Last verified: 2026-12-10 against React 17.0.2.
Primary sources: [Testing Recipes](https://17.reactjs.org/docs/testing-recipes.html), [Test Utilities](https://17.reactjs.org/docs/test-utils.html), [Testing Environments](https://17.reactjs.org/docs/testing-environments.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md).

- **R17-TEST-1:** Test with `@testing-library/react` 12.x (12.1.5 declares peers `react <18.0.0`, `react-dom <18.0.0`, `@testing-library/dom ^8.0.0`, Node 12+). Versions 9.5.0, 10.4.9 and 11.2.7 declare peers `*`. Do not install version 13 or later (peers `^18.0.0`). Flag: `@testing-library/react` 13+ in a React 17 package. [12.1.5](https://unpkg.com/@testing-library/react@12.1.5/package.json), [13.4.0](https://unpkg.com/@testing-library/react@13.4.0/package.json), [11.2.7](https://unpkg.com/@testing-library/react@11.2.7/package.json)
- **R17-TEST-2:** Wrap every render and every update that touches React state in `act()` from `react-dom/test-utils`, and use `await act(async () => { ... })` for asynchronous updates. RTL helpers already wrap in `act`. Flag: `ReactDOM.render` or a dispatched event in a test without `act`. [Testing Recipes](https://17.reactjs.org/docs/testing-recipes.html), [Test Utilities](https://17.reactjs.org/docs/test-utils.html)
- **R17-TEST-3:** When a test uses `react-dom` directly, mount into a container appended to `document.body`, dispatch events with `bubbles: true`, and clean up with `unmountComponentAtNode` inside `act` plus `container.remove()`. The Test Utilities page states that dispatched DOM events only work when the container is in the document. RTL does this itself. Flag: `ReactDOM.render` into a detached `div` followed by dispatched events. [Testing Recipes](https://17.reactjs.org/docs/testing-recipes.html), [Test Utilities](https://17.reactjs.org/docs/test-utils.html), [v17 post](https://legacy.reactjs.org/blog/2020/10/20/react-v17.html)
- **R17-TEST-4:** Run Jest with a jsdom environment, as the 17 environments page recommends, and polyfill `requestAnimationFrame` (`raf/polyfill`) in the setup file, plus `Map` and `Set` where the runtime lacks them. Wrap `jest.advanceTimersByTime` calls that trigger updates in `act`. Flag: `requestAnimationFrame is not defined` workarounds inside individual tests, fake-timer advancement outside `act`. [Testing Environments](https://17.reactjs.org/docs/testing-environments.html), [environment requirements](https://17.reactjs.org/docs/javascript-environment-requirements.html)
- **R17-TEST-5:** Keep `react-test-renderer` on the exact `react` version. It exports its own `act`; calling `act` from the wrong renderer warns (since 16.9.0). Flag: `react-test-renderer` at a different version than `react`. [test-renderer](https://17.reactjs.org/docs/test-renderer.html), [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md)
- **R17-TEST-6:** Fire browser events with RTL `fireEvent` instead of `ReactTestUtils.SimulateNative`, which 17.0.0 deprecates. Use `Simulate` from `react-dom/test-utils` only where a real DOM event is unavailable. Flag: `SimulateNative`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [Test Utilities](https://17.reactjs.org/docs/test-utils.html)
- **R17-TEST-7:** Test a custom Hook through a component rendered with RTL, or with `@testing-library/react-hooks` 8.0.1 (peers `react`, `react-dom`, `react-test-renderer` and `@types/react` at `^16.9.0 || ^17.0.0`). Flag: calling a Hook outside a component in a test. [8.0.1](https://unpkg.com/@testing-library/react-hooks@8.0.1/package.json)
- **R17-TEST-8:** Do not add Enzyme or shallow-renderer tests (`R-TEST-2`). enzymejs lists official adapters through React 16 only, and the Test Utilities page recommends Enzyme for React 16 and earlier. Existing React 17 Enzyme tests run on the community `@wojtekmaj/enzyme-adapter-react-17` 0.8.0 (peers `react ^17.0.0-0`, `enzyme ^3.0.0`); keep that adapter until the test is rewritten with RTL. Flag: a new `import { shallow } from 'enzyme'`. [enzyme](https://enzymejs.github.io/enzyme/), [adapter](https://unpkg.com/@wojtekmaj/enzyme-adapter-react-17@0.8.0/package.json), [Test Utilities](https://17.reactjs.org/docs/test-utils.html)
- **R17-TEST-9:** Do not set `IS_REACT_ACT_ENVIRONMENT`; it appears in the 18.0.0 CHANGELOG and no 17.x doc uses it. Do not import `act` from `react`; it is exported from `react-dom/test-utils` and `react-test-renderer` on 17.x. Flag: `globalThis.IS_REACT_ACT_ENVIRONMENT` or `import { act } from 'react'`. [CHANGELOG](https://github.com/react/react/blob/main/CHANGELOG.md), [Test Utilities](https://17.reactjs.org/docs/test-utils.html)
- **R17-TEST-10:** Assert a cleanup's side effect after `act` has flushed, because cleanups run asynchronously, and read synthetic event fields at any point because pooling is gone (`R17-EFF-1`, `R17-EVT-2`). Flag: a test that expects a cleanup to run synchronously during unmount. [v17 RC post](https://legacy.reactjs.org/blog/2020/08/10/react-v17-rc.html)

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
- [ ] Renders and updates run inside `act` (or RTL's wrappers); containers are attached to `document.body`.
- [ ] The Jest setup uses jsdom and polyfills `requestAnimationFrame`.
- [ ] No new Enzyme or shallow-renderer test, no `SimulateNative`, no `IS_REACT_ACT_ENVIRONMENT`.
