import type { LocationQuery } from 'vue-router';
import { login } from '@/services/auth';
import { string2coords } from '@/shared/converters';
import { useMainStore } from '@/stores/main';

const getQueryValue = (query: LocationQuery, key: string): string | null => {
	const value = query[key];
	return typeof value === 'string' ? value : null;
};
const getCoords = (query: LocationQuery): {
	latitude: number;
	longitude: number;
} | null => {
	const dms = getQueryValue(query, 'dms');
	const lat = getQueryValue(query, 'lat');
	const lon = getQueryValue(query, 'lon');

	if (dms === null && (lat === null || lon === null)) return null;

	if (dms) {
		const coords = string2coords(dms);
		if (coords) return { latitude: coords[0], longitude: coords[1] };
	}

	if (lat === null || lon === null) return null;

	const latitude = Number(lat);
	const longitude = Number(lon);
	if (
		!Number.isFinite(latitude) ||
		!Number.isFinite(longitude) ||
		latitude < -90 ||
		latitude > 90 ||
		longitude < -180 ||
		longitude > 180
	) return null;
	return { latitude, longitude };
};

export const processLink = async (query: LocationQuery): Promise<void> => {
	if (!localStorage.getItem('places-session')) {
		await login('test', 'test');
	}
	const coords = getCoords(query);
	if (coords) {
		const mainStore = useMainStore();
		mainStore.map.center.latitude = coords.latitude;
		mainStore.map.center.longitude = coords.longitude;
	}
	console.log(`Всё, вроде, заебись… Продолжаем разговор!\n${query}\n${coords}`);
};
