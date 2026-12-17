'use client';

import { useEffect } from 'react';

/**
 * Print shows every expandable section: closed <details> on the page open for printing and close again afterwards.
 * (The print stylesheet also reveals their content where the browser supports ::details-content.) No observers, no
 * effect on screen.
 */
export function ExpandDetailsForPrint() {
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const before = () => {
      opened = [...document.querySelectorAll<HTMLDetailsElement>('main details:not([open])')];
      for (const el of opened) el.open = true;
    };
    const after = () => {
      for (const el of opened) el.open = false;
      opened = [];
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
  return null;
}
