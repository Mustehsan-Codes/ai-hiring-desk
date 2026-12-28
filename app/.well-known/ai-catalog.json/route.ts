import { AI_CATALOG_TYPE, aiCatalog, documentOf, siteOrigin } from '../../../lib/discovery.ts';

export const GET = (request: Request) => documentOf(aiCatalog(siteOrigin(request)), AI_CATALOG_TYPE);
