import { COMPANY_SORT, SERVICES, type CompanySort, type Service } from '#lib/listings.js';
import { getJobsPipe, listCompanies } from '#lib/server/listings.js';
import type { PageServerLoad } from './$types';

const isService = (value: string): value is Service => Object.hasOwn(SERVICES, value);
const isSort = (value: string): value is CompanySort => Object.hasOwn(COMPANY_SORT, value);

export const load: PageServerLoad = async ({ url }) => {
	const param = (name: string) => url.searchParams.get(name)?.trim() ?? '';
	const search = param('q');
	const service = isService(param('source')) ? param('source') : '';
	const sort = isSort(param('sort')) ? param('sort') : 'name';
	const page = /^[1-9]\d{0,5}$/.test(param('page')) ? param('page') : '1';
	const [found, totals] = await Promise.all([
		listCompanies({ q: search, sort, page, ...(service && { source: service }) }),
		getJobsPipe()
	]);
	return { ...found, totals, search, service, sort };
};
