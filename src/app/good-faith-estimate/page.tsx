import { pageMetadata } from '@/seo/head';
import { legalMeta } from '@/seo/routeMeta';
import LegalDocumentPage from '@/views/legal/LegalDocumentPage';

export const metadata = pageMetadata('/good-faith-estimate', legalMeta('goodFaithEstimate'));

export default function Page() {
  return <LegalDocumentPage document="goodFaithEstimate" />;
}
