import { act } from 'react';

import { renderHook } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import useIsMobile, { MobileSizeVariant } from './useIsMobile';

const PHONE_WIDTH = 390;
const SMALL_PHONE_WIDTH = 320;
const DESKTOP_WIDTH = 1280;

const setViewportWidth = (width: number) => {
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    value: width,
  });
};

const Viewport = () => <div>{useIsMobile() ? 'mobile' : 'desktop'}</div>;

describe('useIsMobile', () => {
  afterEach(() => {
    // remove the stubbed own property so that jsdom's prototype getter applies again
    delete (document.documentElement as { clientWidth?: number }).clientWidth;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('hydrates server markup on a phone without errors, then reports mobile', async () => {
    setViewportWidth(PHONE_WIDTH);
    const container = document.createElement('div');
    // a real server has no window, so hide jsdom's for the duration of the server render
    vi.stubGlobal('window', undefined);
    container.innerHTML = renderToString(<Viewport />);
    vi.unstubAllGlobals();
    expect(container.textContent).toBe('desktop');
    document.body.appendChild(container);

    // tells React that this environment supports act()
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

    const consoleError = vi.spyOn(console, 'error');
    const onRecoverableError = vi.fn();
    let root: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, <Viewport />, { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    expect(container.textContent).toBe('mobile');

    act(() => root.unmount());
    container.remove();
  });

  it('updates the value on resize', () => {
    setViewportWidth(DESKTOP_WIDTH);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    act(() => {
      setViewportWidth(PHONE_WIDTH);
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current).toBe(true);
  });

  it('uses the small threshold for the SMALL variant', () => {
    setViewportWidth(PHONE_WIDTH);
    const { result } = renderHook(() => useIsMobile(MobileSizeVariant.SMALL));
    expect(result.current).toBe(false);

    act(() => {
      setViewportWidth(SMALL_PHONE_WIDTH);
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current).toBe(true);
  });
});
