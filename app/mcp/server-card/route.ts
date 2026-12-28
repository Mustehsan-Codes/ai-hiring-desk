import { documentOf, SERVER_CARD_TYPE, serverCard, siteOrigin } from '../../../lib/discovery.ts';

export const GET = (request: Request) => documentOf(serverCard(siteOrigin(request)), SERVER_CARD_TYPE);
