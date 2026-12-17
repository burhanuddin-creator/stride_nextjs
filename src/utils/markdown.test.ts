import { describe, expect, it } from 'vitest';
import { blocksText, inlineText, parseInline, parseMarkdown, PUBLICATION_DATE_TOKEN } from './markdown';

describe('parseInline', () => {
  it('parses bold, links and the publication date token', () => {
    expect(parseInline('**Effective: {{publication_date}}** see [Terms](/terms).')).toEqual([
      { type: 'strong', children: [{ type: 'text', value: 'Effective: ' }, { type: 'publicationDate' }] },
      { type: 'text', value: ' see ' },
      { type: 'link', href: '/terms', children: [{ type: 'text', value: 'Terms' }] },
      { type: 'text', value: '.' },
    ]);
  });

  it('keeps unmatched markers as text', () => {
    expect(inlineText(parseInline('a ** b [c] d'))).toBe('a ** b [c] d');
  });
});

describe('parseMarkdown', () => {
  it('reads headings, lists across blank lines with wrapped continuations, and paragraphs', () => {
    const blocks = parseMarkdown(
      ['# Title', '', '## Section', '', 'Long prose that wraps', 'onto a second line and continues well beyond sixty characters in total.', '', '- one', '  continued', '', '- two', '', 'After.'].join('\n'),
    );
    expect(blocks.map((b) => b.type)).toEqual(['heading', 'heading', 'paragraph', 'list', 'paragraph']);
    expect(blocks[2]).toMatchObject({ type: 'paragraph', lines: [expect.any(Array)] });
    expect(blocks[3].type === 'list' && blocks[3].items.map((i) => inlineText(i))).toEqual(['one continued', 'two']);
  });

  it('keeps line breaks in short-line blocks (addresses) only', () => {
    const [block] = parseMarkdown('Stride\n1131 Fairview Avenue\nPhone: 630-828-3322');
    expect(block.type === 'paragraph' && block.lines).toHaveLength(3);
  });

  it('renders the date token as the given date, or the raw token by default', () => {
    const blocks = parseMarkdown('Effective {{publication_date}}.');
    expect(blocksText(blocks)).toBe(`Effective ${PUBLICATION_DATE_TOKEN}.`);
    expect(blocksText(blocks, 'January 15, 2027')).toBe('Effective January 15, 2027.');
  });
});
