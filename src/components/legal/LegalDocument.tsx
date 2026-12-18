import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Block, Inline } from '../../utils/markdown';
import styles from './LegalDocument.module.css';

interface DateProps {
  /** Formatted publication date, or null while the document is a draft. */
  date: string | null;
  iso: string | null;
}

/** Shown on draft documents (no configured publication date), on screen and in print. */
export function DraftNotice() {
  return (
    <p className={styles.draft} role="note">
      Draft for review — publication date pending
    </p>
  );
}

function renderInline(nodes: readonly Inline[], dateProps: DateProps, keyPrefix = ''): ReactNode[] {
  return nodes.map((node, i) => {
    const key = `${keyPrefix}${i}`;
    switch (node.type) {
      case 'text':
        return node.value;
      case 'strong':
        return <strong key={key}>{renderInline(node.children, dateProps, `${key}-`)}</strong>;
      case 'publicationDate':
        return dateProps.date && dateProps.iso ? (
          <time key={key} dateTime={dateProps.iso}>
            {dateProps.date}
          </time>
        ) : (
          <span key={key} className={styles.pending}>
            publication date pending
          </span>
        );
      case 'link': {
        const children = renderInline(node.children, dateProps, `${key}-`);
        if (node.href.startsWith('/')) {
          return (
            <Link key={key} href={node.href}>
              {children}
            </Link>
          );
        }
        if (/^https?:\/\//.test(node.href)) {
          return (
            <a key={key} href={node.href} target="_blank" rel="noopener noreferrer">
              {children}
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          );
        }
        return (
          <a key={key} href={node.href}>
            {children}
          </a>
        );
      }
    }
  });
}

/**
 * A supplied policy document rendered as accessible HTML: the document's own headings (its H1 is the page hero, so
 * `#` headings are skipped here), paragraphs, lists, emphasis and links, in source order. Address and contact blocks
 * keep their line breaks. Left-aligned at every width, with a readable measure; no animation.
 */
export function LegalDocument({ blocks, date, iso }: { blocks: readonly Block[] } & DateProps) {
  const dateProps = { date, iso };
  // The opening block (issuer, address, dates or the notice statement) sits apart from the numbered sections.
  const firstSection = blocks.findIndex((block) => block.type === 'heading' && block.level > 1);
  const split = firstSection === -1 ? 0 : firstSection;
  const opening = blocks.slice(0, split).filter((block) => !(block.type === 'heading' && block.level === 1));
  return (
    <>
      {opening.length > 0 && <div className={styles.preamble}>{renderBlocks(opening, dateProps)}</div>}
      {renderBlocks(blocks.slice(split), dateProps)}
    </>
  );
}

function renderBlocks(blocks: readonly Block[], dateProps: DateProps) {
  return (
    <>
      {blocks.map((block, i) => {
        if (block.type === 'heading') {
          if (block.level === 1) return null;
          const Heading = block.level === 2 ? 'h2' : 'h3';
          return <Heading key={i}>{renderInline(block.children, dateProps)}</Heading>;
        }
        if (block.type === 'list') {
          return (
            <ul key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{renderInline(item, dateProps)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i}>
            {block.lines.map((line, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {renderInline(line, dateProps, `${j}-`)}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}

/** Layout shared by the policy pages: a readable, left-aligned column below the page hero. */
export function LegalBody({ children, draft }: { children: ReactNode; draft?: boolean }) {
  return (
    <section className={styles.band}>
      <div className={`container ${styles.container}`}>
        <article className={styles.document}>
          {draft && <DraftNotice />}
          {children}
        </article>
      </div>
    </section>
  );
}
