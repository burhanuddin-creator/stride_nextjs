import type { ReactNode } from 'react';

/**
 * Inline link to a policy page from inside a form. It opens in a new tab so following it never discards what the
 * visitor has typed; screen readers hear that it opens a new tab. Form behaviour is unchanged.
 */
export function PolicyLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={className}>
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
