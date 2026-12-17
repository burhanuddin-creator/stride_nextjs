/**
 * Minimal Markdown parser for the supplied policy documents (src/content/legal/*.md). It covers exactly what those
 * documents use — `#`/`##`/`###` headings, paragraphs, `- ` lists (with wrapped continuation lines), `**bold**`,
 * `[links](url)` and the `{{publication_date}}` template token — and returns a small tree that a React component
 * renders as accessible HTML. Pure functions, unit-tested (markdown.test.ts).
 *
 * Paragraph line breaks: the documents mix hard-wrapped prose (joined with spaces, as Markdown does) with address and
 * contact blocks written one item per line. A paragraph whose lines are all short (≤ 60 characters) keeps its line
 * breaks; any other paragraph is joined into flowing text.
 */

export type Inline =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: Inline[] }
  | { type: 'link'; href: string; children: Inline[] }
  | { type: 'publicationDate' };

export type Block =
  | { type: 'heading'; level: 1 | 2 | 3; children: Inline[] }
  | { type: 'paragraph'; lines: Inline[][] }
  | { type: 'list'; items: Inline[][] };

export const PUBLICATION_DATE_TOKEN = '{{publication_date}}';
const SHORT_LINE = 60;

/** Inline Markdown → tree. Unmatched markers are kept as plain text. */
export function parseInline(source: string): Inline[] {
  const out: Inline[] = [];
  let text = '';
  const flush = () => {
    if (text) out.push({ type: 'text', value: text });
    text = '';
  };
  let i = 0;
  while (i < source.length) {
    if (source.startsWith(PUBLICATION_DATE_TOKEN, i)) {
      flush();
      out.push({ type: 'publicationDate' });
      i += PUBLICATION_DATE_TOKEN.length;
      continue;
    }
    if (source.startsWith('**', i)) {
      const end = source.indexOf('**', i + 2);
      if (end > i + 2) {
        flush();
        out.push({ type: 'strong', children: parseInline(source.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    if (source[i] === '[') {
      const close = source.indexOf('](', i);
      const end = close === -1 ? -1 : source.indexOf(')', close + 2);
      if (close > i && end > close) {
        flush();
        out.push({ type: 'link', href: source.slice(close + 2, end), children: parseInline(source.slice(i + 1, close)) });
        i = end + 1;
        continue;
      }
    }
    text += source[i];
    i += 1;
  }
  flush();
  return out;
}

/** Block Markdown → tree, in document order. */
export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length as 1 | 2 | 3, children: parseInline(heading[2].trim()) });
      i += 1;
      continue;
    }

    if (line.startsWith('- ')) {
      const items: string[] = [];
      // A list runs until a non-blank line that is neither an item nor an indented continuation.
      while (i < lines.length) {
        const current = lines[i];
        if (current.startsWith('- ')) {
          items.push(current.slice(2).trim());
        } else if (/^\s+\S/.test(current) && items.length) {
          items[items.length - 1] += ` ${current.trim()}`;
        } else if (!current.trim()) {
          // Blank line: the list continues only if the next non-blank line is another item.
          let next = i + 1;
          while (next < lines.length && !lines[next].trim()) next += 1;
          if (next >= lines.length || !lines[next].startsWith('- ')) break;
        } else {
          break;
        }
        i += 1;
      }
      blocks.push({ type: 'list', items: items.map(parseInline) });
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^#{1,3}\s/.test(lines[i]) && !lines[i].startsWith('- ')) {
      para.push(lines[i].trim());
      i += 1;
    }
    const keepBreaks = para.length > 1 && para.every((l) => l.length <= SHORT_LINE);
    blocks.push({ type: 'paragraph', lines: keepBreaks ? para.map(parseInline) : [parseInline(para.join(' '))] });
  }

  return blocks;
}

/** Plain text of inline content (titles, tests); the publication date renders as `date`. */
export function inlineText(nodes: readonly Inline[], date = PUBLICATION_DATE_TOKEN): string {
  return nodes
    .map((node) => {
      if (node.type === 'text') return node.value;
      if (node.type === 'publicationDate') return date;
      return inlineText(node.children, date);
    })
    .join('');
}

/** All visible text of a document tree, for completeness checks. */
export function blocksText(blocks: readonly Block[], date?: string): string {
  return blocks
    .map((block) => {
      if (block.type === 'heading') return inlineText(block.children, date);
      if (block.type === 'paragraph') return block.lines.map((l) => inlineText(l, date)).join(' ');
      return block.items.map((item) => inlineText(item, date)).join(' ');
    })
    .join('\n');
}
