import { useLayoutEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import { scrollToPageSection } from '../lib/browserInteractions';

// Mounted inside Suspense so section targets exist before a lazy route is scrolled.
export default function RouteScroll({ pathname, hash }) {
  const reduceMotion = useReducedMotion();
  useLayoutEffect(() => {
    scrollToPageSection(document, window, hash, reduceMotion ? 'instant' : 'auto');
  }, [pathname, hash, reduceMotion]);
  return null;
}
