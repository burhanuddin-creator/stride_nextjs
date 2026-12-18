import { LEGAL_SOURCES } from '../../data/generated/legalDocuments';
import { legalPage } from '../../data/legalPages';
import { LEGAL_PUBLICATION_DATES, publicationDate, type LegalDocumentKey } from '../../config/publication';
import { parseMarkdown } from '../../utils/markdown';
import { TealHero } from '../../components/blocks/TealHero';
import { LegalBody, LegalDocument } from '../../components/legal/LegalDocument';

/**
 * Privacy Policy, Website Terms & Conditions, Notice of Privacy Practices and Good Faith Estimate: the supplied
 * documents (src/content/legal/*.md), complete and in their own order and wording, rendered at build time. The
 * document's title is the page's only H1, shown in title case. Until its publication date is configured (src/config/publication.ts)
 * the page is marked "Draft for review — publication date pending" and the date tokens read "publication date
 * pending"; the raw template token is never shown.
 */
export default function LegalDocumentPage({ document }: { document: LegalDocumentKey }) {
  const page = legalPage(document);
  const blocks = parseMarkdown(LEGAL_SOURCES[document]);
  // The hero shows the document's title in consistent title case (same words as its own "#" heading, which may be
  // set in capitals in the source); the document's heading itself is not repeated below the hero.
  const title = page.title;
  const iso: string | null = LEGAL_PUBLICATION_DATES[document];

  return (
    <>
      <TealHero crumbs={[{ label: 'Home', to: '/' }, { label: page.title }]} title={title} documentWidth />
      <LegalBody draft={!iso}>
        <LegalDocument blocks={blocks} date={publicationDate(document)} iso={iso} />
      </LegalBody>
    </>
  );
}
