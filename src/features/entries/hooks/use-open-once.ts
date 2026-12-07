import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useRef } from 'react';

/**
 * Returns `openOnce(href)`, which pushes a screen but ignores further taps until the
 * calling screen is focused again (i.e. the opened screen was closed). So a quick double
 * tap can't push the same screen twice.
 *
 * A ref (not state) because the second tap can arrive before React re-renders.
 */
export function useOpenOnce() {
  const openingRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      openingRef.current = false;
    }, []),
  );

  return useCallback((href: Href) => {
    if (openingRef.current) {
      return;
    }
    openingRef.current = true;
    router.push(href);
  }, []);
}
