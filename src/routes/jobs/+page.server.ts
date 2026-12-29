import { error } from '@sveltejs/kit';
import { SHOW, SORT, type Show, type Sort } from '#lib/listings.js';
import { parseId } from '#lib/server/applications.js';
import { getStatus, listJobs, setHidden, startRanking, startScan } from '#lib/server/listings.js';
import type { Actions, PageServerLoad } from './$types';

const isShow = (value: string | null): value is Show =>
	value !== null && Object.hasOwn(SHOW, value);
const isSort = (value: string | null): value is Sort =>
	value !== null && Object.hasOwn(SORT, value);

export const load: PageServerLoad = async ({ url }) => {
	const search = url.searchParams.get('q')?.trim() ?? '';
	const showParam = url.searchParams.get('show');
	const show = isShow(showParam) ? showParam : 'open';
	const sortParam = url.searchParams.get('sort');
	const sort = isSort(sortParam) ? sortParam : 'fit';
	const [status, found] = await Promise.all([getStatus(), listJobs(search, show, sort)]);
	return { status, ...found, search, show, sort };
};

export const actions: Actions = {
	scan: async () => {
		await startScan();
	},
	rank: async () => {
		await startRanking();
	},
	hide: async ({ request }) => {
		const form = await request.formData();
		const id = parseId(String(form.get('id')));
		if (id === null) error(404, 'Job not found');
		await setHidden(id, form.get('hidden') === 'true');
	}
};
