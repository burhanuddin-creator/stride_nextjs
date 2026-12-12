import WomensStrengthPage from '@/views/services/WomensStrengthPage';
import { PROGRAM_BY_SLUG } from '@/data/programs';
import { pageMetadata } from '@/seo/head';

export const metadata = pageMetadata('/services/womens-strength-training', PROGRAM_BY_SLUG['womens-strength-training'].meta);

export default WomensStrengthPage;
