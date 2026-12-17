import { pageMetadata } from '@/seo/head';
import { legalMeta } from '@/seo/routeMeta';
import LegalDocumentPage from '@/views/legal/LegalDocumentPage';

export const metadata = pageMetadata('/notice-of-privacy-practices', legalMeta('noticeOfPrivacyPractices'));

export default function Page() {
  return <LegalDocumentPage document="noticeOfPrivacyPractices" />;
}
