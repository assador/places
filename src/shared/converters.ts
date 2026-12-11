import { Point, Route, EntityCollection, type EntityCollectionKey } from '@/types';
import { isEntityCollection, isEntityCollectionKey } from '@/guards';
import { roundTo } from '@/shared/common';

export const normalizeLon = (longitude: number): number => {
	return ((longitude + 180) % 360 + 360) % 360 - 180;
};
export const normalizeLat = (latitude: number): number => {
	let x = ((latitude + 90) % 360 + 360) % 360 - 90;
	if (x > 90) x = 180 - x;
	if (x < -90) x = -180 - x;
	return x;
};
export const deg2dms = (frac: number): number[] => {
	if (!Number.isFinite(frac)) return [ NaN, NaN, NaN ];
	const absFrac = Math.abs(frac);
	let d = Math.floor(absFrac);
	const minFull = (absFrac - d) * 60;
	let m = Math.floor(minFull);
	let s = roundTo((minFull - m) * 60, 2);
	if (s >= 60) { s = 0; m += 1; }
	if (m >= 60) { m = 0; d += 1; }
	return [ frac < 0 ? -d : d, m, s ];
};
export const dms2deg = (dms: number[]): number => {
	const [ d, m = 0, s = 0 ] = dms;
	if (!Number.isFinite(d) || !Number.isFinite(m) || !Number.isFinite(s)) return NaN;
	return roundTo((Math.abs(d) + m / 60 + s / 3600) * (d < 0 ? -1 : 1));
};
export const coords2string = (coords: number[]): string => {
	const lat = normalizeLat(coords[0]);
	const lon = normalizeLon(coords[1]);
	const format = (deg: number, pos: string, neg: string) => {
		const dms = deg2dms(Math.abs(deg));
		return `${dms[0]}°${dms[1]}'${dms[2].toFixed(2)}"${deg < 0 ? neg : pos}`;
	};
	return `${format(lat, 'N', 'S')}, ${format(lon, 'E', 'W')}`;
};
export const latitude2string = (latitude: number): string => {
	const lat = normalizeLat(latitude);
	const [ d, m, s ] = deg2dms(lat);
	return `${Math.abs(d)}°${m}'${s.toFixed(2)}"${lat < 0 ? 'S' : 'N'}`;
};
export const longitude2string = (longitude: number): string => {
	const lon = normalizeLon(longitude);
	const [ d, m, s ] = deg2dms(lon);
	return `${Math.abs(d)}°${m}'${s.toFixed(2)}"${lon < 0 ? 'W' : 'E'}`;
};
export const string2coords = (coords: string): [number, number] | null => {
	const parseSafe = (v: string | undefined): number => {
		if (!v) return 0;
		const n = parseFloat(v.replace(/,/, '.'));
		return Number.isFinite(n) ? n : 0;
	};
	const re = /\s*°\s*(?:(\d{1,2}(?:[.,]\d+)?)\s*['′])?\s*(?:(\d{1,2}(?:[.,]\d+)?)\s*["″])?\s*/;
	const reLat = new RegExp('(\\d{1,2})' + re.source + '([nNsSсСюЮ])', 'i');
	const reLon = new RegExp('(\\d{1,3})' + re.source + '([eEwWвВзЗ])', 'i');
	const latMatch = coords.match(reLat);
	const lonMatch = coords.match(reLon);
	if (!latMatch || !lonMatch) return null;
	const latVals = latMatch.slice(1, 4).map(parseSafe);
	const lonVals = lonMatch.slice(1, 4).map(parseSafe);
	const isSouth = /[sSюЮ]/.test(latMatch[4]);
	const isWest = /[wWзЗ]/.test(lonMatch[4]);
	return [
		dms2deg(latVals) * (isSouth ? -1 : 1),
		dms2deg(lonVals) * (isWest ? -1 : 1),
	];
};
export const point2coords = (p: Point, m: string, h: string): string => {
	return (
		coords2string([ p.latitude, p.longitude ]) +
		(typeof p.altitude === 'number' ? `, ${h} ${p.altitude} ${m}` : '')
	);
};
export const unixTimestampToISO8601 = (ms: number | undefined): string => {
	if (ms === undefined) return ''; // What if it’s a true zero? Who knows…

	const date = new Date(ms);
	const pad = (n: number) => String(n).padStart(2, '0');

	const year = date.getUTCFullYear();
	const month = pad(date.getUTCMonth() + 1);
	const day = pad(date.getUTCDate());
	const hours = pad(date.getUTCHours());
	const minutes = pad(date.getUTCMinutes());

	return `${year}-${month}-${day}T${hours}:${minutes}`;
};
export const iso8601ToUnixTimestamp = (str: string | undefined): number | undefined => {
	return str ? new Date(str + ':00Z').getTime() : undefined;
};
export const reassignIdsInEntityCollection = (source: EntityCollection): EntityCollection => {
	if (!isEntityCollection(source)) return {};
	const target: EntityCollection = {};
	const maps: Partial<Record<EntityCollectionKey, Map<string, string>>> = {};
	for (const key of Object.keys(source)) {
		if (!isEntityCollectionKey(key)) continue;
		maps[key] = new Map();
		for (const entity of source[key] ?? []) {
			if (entity.id !== null && entity.id !== undefined) {
				maps[key].set(entity.id, crypto.randomUUID());
			}
		}
	}
	if (source.points) {
		target.points = [];
		for (const point of source.points) {
			const entity = { ...point };
			if (entity.id && maps.points?.has(entity.id)) {
				entity.id = maps.points.get(entity.id);
			}
			target.points.push(entity);
		}
	}
	if (source.folders) {
		target.folders = [];
		for (const folder of source.folders) {
			const entity = { ...folder };
			if (entity.id && maps.folders?.has(entity.id)) {
				entity.id = maps.folders.get(entity.id);
			}
			if (entity.parent && maps.folders?.has(entity.parent)) {
				entity.parent = maps.folders.get(entity.parent);
			}
			target.folders.push(entity);
		}
	}
	if (source.places) {
		target.places = [];
		for (const place of source.places) {
			const entity = { ...place };
			if (entity.id && maps.places?.has(entity.id)) {
				entity.id = maps.places.get(entity.id);
			}
			if (entity.folderid && maps.folders?.has(entity.folderid)) {
				entity.folderid = maps.folders.get(entity.folderid);
			}
			if (entity.pointid && maps.points?.has(entity.pointid)) {
				entity.pointid = maps.points.get(entity.pointid);
			}
			target.places.push(entity);
		}
	}
	if (source.routes) {
		target.routes = [];
		for (const route of source.routes) {
			const { points, ...wp } = route;
			const entity: Partial<Route> = { ...wp };
			if (entity.id && maps.routes?.has(entity.id)) {
				entity.id = maps.routes.get(entity.id);
			}
			if (entity.folderid && maps.folders?.has(entity.folderid)) {
				entity.folderid = maps.folders.get(entity.folderid);
			}
			entity.points = [];
			for (const pd of points ?? []) {
				const id = maps.points?.get(pd.id);
				if (!id) continue;
				const p = { ...pd };
				p.id = id;
				entity.points.push(p);
			}
			target.routes.push(entity);
		}
	}
	return target;
};
