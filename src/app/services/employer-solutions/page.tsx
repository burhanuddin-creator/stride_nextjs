import EmployerSolutionsPage from '@/views/services/EmployerSolutionsPage';
import { PROGRAM_BY_SLUG } from '@/data/programs';
import { pageMetadata } from '@/seo/head';

export const metadata = pageMetadata('/services/employer-solutions', PROGRAM_BY_SLUG['employer-solutions'].meta);

export default EmployerSolutionsPage;
