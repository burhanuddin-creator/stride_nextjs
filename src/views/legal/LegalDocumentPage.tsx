import { LEGAL_SOURCES } from '../../data/generated/legalDocuments';
import { legalPage } from '../../data/legalPages';
import { LEGAL_PUBLICATION_DATES, publicationDate, type LegalDocumentKey } from '../../config/publication';
import { inlineText, parseMarkdown } from '../../utils/markdown';
import { TealHero } from '../../components/blocks/TealHero';
import { LegalBody, LegalDocument } from '../../components/legal/LegalDocument';

/**
 * Privacy Policy, Website Terms & Conditions, Notice of Privacy Practices and Good Faith Estimate: the supplied
 * documents (src/content/legal/*.md), complete and in their own order and wording, rendered at build time. The
 * document's own title is the page's only H1. Until its publication date is configured (src/config/publication.ts)
 * the page is marked "Draft for review — publication date pending" and the date tokens read "publication date
 * pending"; the raw template token is never shown.
 */
export default function LegalDocumentPage({ document }: { document: LegalDocumentKey }) {
  const page = legalPage(document);
  const blocks = parseMarkdown(LEGAL_SOURCES[document]);
  const heading = blocks.find((block) => block.type === 'heading' && block.level === 1);
  const title = heading && heading.type === 'heading' ? inlineText(heading.children) : page.title;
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
