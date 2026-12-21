import { countApplications, isSort, listApplications } from '#lib/server/applications.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const search = url.searchParams.get('q')?.trim() ?? '';
	const sortParam = url.searchParams.get('sort');
	const sort = isSort(sortParam) ? sortParam : 'newest';
	const [applications, total] = await Promise.all([
		listApplications(search, sort),
		countApplications()
	]);
	return { applications, total, search, sort };
};
