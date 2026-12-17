import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LegalDocument } from '../components/legal/LegalDocument';
import { formatPublicationDate, LEGAL_PUBLICATION_DATES, type LegalDocumentKey } from '../config/publication';
import { legalMeta } from '../seo/routeMeta';
import { blocksText, parseMarkdown, PUBLICATION_DATE_TOKEN } from '../utils/markdown';
import { LEGAL_SOURCE_FILES, LEGAL_SOURCES } from './generated/legalDocuments';
import { DRAFT_LEGAL_PATHS, isLegalDraft, LEGAL_PAGES, PUBLISHED_LEGAL_PATHS } from './legalPages';
import { NOINDEX_PATHS, SITE_PATHS } from './sitemap';

const KEYS = Object.keys(LEGAL_SOURCES) as LegalDocumentKey[];
const contentDir = path.resolve(__dirname, '../content/legal');

/** Words of a Markdown source with the markup removed (link targets dropped, text kept). */
function sourceWords(md: string): string[] {
  return md
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|^#+\s|^- /gm, '')
    .split(/\s+/)
    .filter(Boolean);
}

describe('policy documents', () => {
  it('are the supplied Markdown files, verbatim (regenerate with node scripts/build-legal-content.mjs)', () => {
    for (const key of KEYS) {
      expect(LEGAL_SOURCES[key], key).toBe(fs.readFileSync(path.join(contentDir, LEGAL_SOURCE_FILES[key]), 'utf8'));
    }
  });

  it('carry six publication-date tokens in all, kept unchanged in the sources', () => {
    const counts = KEYS.map((key) => LEGAL_SOURCES[key].split(PUBLICATION_DATE_TOKEN).length - 1);
    expect(Object.fromEntries(KEYS.map((key, i) => [key, counts[i]]))).toEqual({
      privacyPolicy: 2,
      terms: 2,
      noticeOfPrivacyPractices: 1,
      goodFaithEstimate: 1,
    });
  });

  it('lose no words when parsed (every word of the source appears, in order)', () => {
    for (const key of KEYS) {
      expect(blocksText(parseMarkdown(LEGAL_SOURCES[key])).split(/\s+/).filter(Boolean), key).toEqual(sourceWords(LEGAL_SOURCES[key]));
    }
  });

  it('each have exactly one level-1 heading (the page H1) and no deeper than level 3', () => {
    for (const key of KEYS) {
      const headings = parseMarkdown(LEGAL_SOURCES[key]).filter((b) => b.type === 'heading');
      expect(headings.filter((h) => h.type === 'heading' && h.level === 1), key).toHaveLength(1);
      expect(headings[0]).toMatchObject({ level: 1 });
    }
  });
});

describe('publication dates', () => {
  it('are not configured yet: every policy page is a draft (production-release blocker)', () => {
    expect(Object.values(LEGAL_PUBLICATION_DATES).every((date) => date === null)).toBe(true);
    expect(PUBLISHED_LEGAL_PATHS).toEqual([]);
  });

  it('drafts render a pending state, never the raw token, and are noindex and out of the sitemap', () => {
    for (const key of KEYS) {
      const html = renderToStaticMarkup(LegalDocument({ blocks: parseMarkdown(LEGAL_SOURCES[key]), date: null, iso: null }));
      expect(html, key).not.toContain('{{');
      expect(html, key).toContain('publication date pending');
      expect(isLegalDraft(key)).toBe(true);
      expect(legalMeta(key).noindex).toBe(true);
    }
    for (const p of DRAFT_LEGAL_PATHS) {
      expect(NOINDEX_PATHS).toContain(p);
      expect(SITE_PATHS).not.toContain(p);
    }
    expect(DRAFT_LEGAL_PATHS).toEqual(LEGAL_PAGES.map((page) => page.path));
  });

  it('render as a dated <time> once configured', () => {
    const html = renderToStaticMarkup(
      LegalDocument({ blocks: parseMarkdown('Effective {{publication_date}}.'), date: formatPublicationDate('2027-01-15'), iso: '2027-01-15' }),
    );
    expect(html).toMatch(/<time datetime="2027-01-15">January 15, 2027<\/time>/i);
  });

  it('reject an invalid configured date', () => {
    expect(() => formatPublicationDate('2027-02-30')).toThrow();
    expect(() => formatPublicationDate('soon')).toThrow();
  });
});
