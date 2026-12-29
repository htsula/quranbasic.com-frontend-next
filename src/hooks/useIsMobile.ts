import { useSyncExternalStore } from 'react';

import { isMobile, isSmallMobile } from '@/utils/responsive';

export enum MobileSizeVariant {
  SMALL = 'small',
  LARGE = 'large',
}

// Defined at module level so the reference is stable and we don't re-subscribe on every render
const subscribe = (onStoreChange: () => void): (() => void) => {
  window.addEventListener('resize', onStoreChange);
  return () => window.removeEventListener('resize', onStoreChange);
};

const getServerSnapshot = (): boolean => false;

/**
 * A hook that safely detects if the current viewport is mobile-sized.
 * The server render and the hydration render both return false so that the markup matches,
 * then React re-renders with the real value right after hydration. Renders that happen
 * after hydration (e.g. client-side navigations) get the real value on the first render.
 * Also listens for window resize events to update the value.
 *
 * @returns {boolean} True if the viewport is mobile-sized, false otherwise
 */
const useIsMobile = (variant?: MobileSizeVariant): boolean =>
  useSyncExternalStore(
    subscribe,
    variant === MobileSizeVariant.SMALL ? isSmallMobile : isMobile,
    getServerSnapshot,
  );

export default useIsMobile;
