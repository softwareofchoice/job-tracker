import { getJobsPipe } from '#lib/server/listings.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({ totals: await getJobsPipe() });
