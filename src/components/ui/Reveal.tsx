'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useReveal } from '../../hooks/useReveal';

interface Props {
  as?: 'div' | 'ul' | 'section';
  className?: string;
  style?: CSSProperties;
  id?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
  /** Marks a dark band, for focus-ring colours (src/styles/global.css). */
  'data-surface'?: 'dark';
  children: ReactNode;
}

/**
 * Client boundary for the scroll entrance effect (useReveal): the headings, text, cards and photos inside rise or
 * slide in once as they scroll into view. The children are rendered by the server — headings, text and links stay in
 * the initial HTML — and only this wrapper hydrates, to arm its pieces. Styles: src/styles/global.css.
 */
export function Reveal({ as: Tag = 'section', className, style, children, ...rest }: Props) {
  const ref = useReveal<HTMLDivElement & HTMLUListElement & HTMLElement>();
  return (
    <Tag ref={ref} className={className} style={style} data-reveal-root="" {...rest}>
      {children}
    </Tag>
  );
}
