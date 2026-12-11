import { toRaw } from 'vue';
import { constants } from '@/shared/constants';
import { isRecord } from '@/guards';
import { Folder, Place, Route, TreeItemType } from '@/types';
import { SettingsEnum, SettingsOption, SettingsVocRec } from '@/types/settings';

export const hasProperty = <K extends PropertyKey>(
	object: unknown,
	key: K,
): object is Record<K, unknown> =>
	typeof object === 'object' &&
	object !== null &&
	Object.hasOwn(object, key)
;
export const hasPropertyOfType = <K extends PropertyKey, T>(
	object: unknown,
	key: K,
	guard: (value: unknown) => value is T,
): object is Record<K, T> =>
	typeof object === 'object' &&
	object !== null &&
	Object.hasOwn(object, key) &&
	guard((object as Record<K, unknown>)[key])
;

export function toSafeString(value: unknown): string | undefined {
	if (value === undefined || value === null) return undefined;
	if (typeof value === 'string') return value;
	return String(value);
};
export function normalizeOptionalStringFields(
	rec: Record<string, unknown>,
	keys: string[],
): void {
	for (const key of keys) {
		if (typeof rec[key] === 'number') rec[key] = String(rec[key]);
		if (typeof rec[key] !== 'string') delete rec[key];
	}
};
export const childrenCount = (
	tree: Record<string, unknown>,
	childrenKey: string,
): number => {
	let count = 0;
	const children = tree[childrenKey];
	if (Array.isArray(children)) {
		for (const child of children) {
			count += 1 + childrenCount(child, childrenKey);
		}
	}
	return count;
};

export const clamp = (val: number, min: number, max: number): number => {
	return Math.min(max, Math.max(min, val));
};
export const roundTo = (num: number, prc: number = 7): number => {
	if (!Number.isFinite(num) || num === 0) return num;
	if (prc < 0 || !Number.isInteger(prc)) prc = 7;

	const [mantissa, exponent = '0'] = Math.abs(num).toString().split('e');
	const [integer, fraction = ''] = mantissa.split('.');
	const digits = integer + fraction;
	const shift = integer.length + Number(exponent) + prc;

	if (shift >= digits.length) return num;
	if (shift < 0) return 0;

	const divisor = 10n ** BigInt(digits.length - shift);
	let rounded = BigInt(digits) / divisor;
	const remainder = BigInt(digits) % divisor;

	if (remainder * 2n >= divisor) rounded += 1n;

	const result = rounded.toString().padStart(prc + 1, '0');
	const decimal = prc
		? `${result.slice(0, -prc)}.${result.slice(-prc)}`
		: result
	;
	return Number(`${num < 0 ? '-' : ''}${decimal}`);
};

/**
 * Finds N extreme values (minimums or maximums) in an array.
 * More efficient than deep sort for large arrays when only a few values are needed.
 * @param array - Original array of numbers
 * @param count - How many elements need to be found
 * @param order - If < 0, searches for maxima, if >= 0 (or undefined), searches for minima
 * @returns Array of found elements
 * @example
 * numbersMinMax([10, 2, 5, 1, 9], 2); // [1, 2] (2 smallest)
 * numbersMinMax([10, 2, 5, 1, 9], 2, -1); // [10, 9] (2 largest)
 */
export const numbersMinMax = (
	array: number[], count: number, order?: number
): number[] => {
	const min = !order || order < 0 ? true : false;
	const result = array.slice(0, count).sort((a, b) => (min ? b - a : a - b));
	const insertNew = (el: number): number => {
		for (let idx = 0; idx < result.length; idx++) {
			if (result[idx] === el) return idx;
			if (min
				? (result[idx] < el && idx === result.length - 1)
				: (result[idx] > el)
			) {
				result.shift();
				result.splice(idx - 1, 0, el);
				return idx;
			}
			if (min
				? (result[idx] > el)
				: (result[idx] < el && idx === result.length - 1)
			) {
				result.shift();
				result.push(el);
				return idx;
			}
		}
		return -1;
	}
	for (let i = count; i < array.length; i++) {
		if (min
			? (array[i] > result[0])
			: (array[i] <= result[0])
		) continue;
		insertNew(array[i]);
	}
	return result.toReversed();
}
/**
 * Searches the object dictionary for objects
 * with the minimum and maximum text or numeric values for a specified key.
 * If a validation callback is provided,
 * only objects that pass the check are considered.
 */
export const findInDictByMinMaxKey = (
	dict: Record<string, unknown>,
	key: string,
	check?: (o: Record<string, unknown>) => boolean,
): {
	min: { key: string; val: number | string } | null;
	max: { key: string; val: number | string } | null;
} => {
	let min: { key: string; val: number | string } | null = null;
	let max: { key: string; val: number | string } | null = null;
	let expectedType: 'number' | 'string' | null = null;

	const isLess = (a: number | string, b: number | string): boolean => {
		if (typeof a === 'number' && typeof b === 'number') return a < b;
		return (
			String(a).localeCompare(String(b), undefined, {
				numeric: true,
				sensitivity: 'base',
			}) < 0
		);
	};
	for (const k of Object.keys(dict)) {
		const current = dict[k];
		if (!isRecord(current)) continue;
		if (check && !check(current)) continue;

		const v = current[key];
		const currentType = typeof v;

		if (currentType !== 'number' && currentType !== 'string') continue;
		if (!expectedType) expectedType = currentType;
		if (currentType !== expectedType) continue;

		const val = v as number | string;
		if (!min || isLess(val, min.val)) {
			min = { key: k, val };
		}
		if (!max || isLess(max.val, val)) {
			max = { key: k, val };
		}
	}
	return { min, max };
};
export const getArrayOfRecordsSortedByKey = <T>(arr: T[], key: keyof T): T[] => {
	return arr.slice().sort((a, b) => {
		const valA = a[key];
		const valB = b[key];
		if (typeof valA === 'number' && typeof valB === 'number') return valA - valB;
		const strA = String(valA ?? '');
		const strB = String(valB ?? '');
		return strA.localeCompare(strB, undefined, {
			numeric: true,
			sensitivity: 'base',
		});
	});
}
export const getNeighbourIds = (
	id: string,
	type: TreeItemType | 'settingsenum' | 'settingsoption',
	dict: Record<string,
		| Folder
		| Place
		| Route
		| SettingsEnum
		| SettingsOption
		| SettingsVocRec
	> | undefined,
): string[] | undefined => {
	if (!dict) return undefined;
	const item = dict[id];
	if (!item) return undefined;

	const isFolders = type === 'folder';
	const parentId =
		isFolders
			? (item as Folder).parent
			: (item as Place | Route).folderid
	;
	const neighbours: Record<string, number> = {};
	for (const key in dict) {
		if (!Object.hasOwn(dict, key)) continue;
		const neighbour = dict[key];
		const neighbourParentId =
			isFolders
				? (neighbour as Folder).parent
				: (neighbour as Place | Route).folderid
		;
		if (neighbourParentId === parentId) neighbours[String(neighbour.id)] = neighbour.srt;
	}
	return Object.keys(neighbours).sort((a, b) => neighbours[a] - neighbours[b]);
};
export const getSrts = (
	id: string,
	type: TreeItemType | 'settingsenum' | 'settingsoption',
	dict: Record<string,
		| Folder
		| Place
		| Route
		| SettingsEnum
		| SettingsOption
		| SettingsVocRec
	> | undefined,
): {
	before: number;
	after: number;
	min: number;
	max: number;
	previous: number | undefined;
	next: number | undefined;
} | undefined => {
	if (!dict) return undefined;
	let before: number | undefined;
	let after: number | undefined;
	let previous: number | undefined = undefined;
	let next: number | undefined = undefined;
	const item = dict[id];
	if (!item) return undefined;
	const neighbourIds = getNeighbourIds(id, type, dict);
	if (!neighbourIds) return undefined;
	const min = dict[neighbourIds[0]].srt;
	const max = dict[neighbourIds[neighbourIds.length - 1]].srt;
	const index = neighbourIds.indexOf(id);
	if (index === 0) {
		before = item.srt / 2;
	} else {
		previous = dict[neighbourIds[index - 1]].srt;
		before = (item.srt - previous) / 2 + previous;
	}
	if (index === neighbourIds.length - 1) {
		after = item.srt + 10;
	} else {
		next = dict[neighbourIds[index + 1]].srt;
		after = (next - item.srt) / 2 + item.srt;
	}
	return { before, after, min, max, previous, next };
};
/**
 * Distance in kilometers between points on a sphere with coordinates in degrees.
 */
export const distanceOnSphere = (
	lat1: number, lon1: number,
	lat2: number, lon2: number,
	radius: number = constants.earthRadius,
): number => {
	const a = Math.abs(90 - lat1) * Math.PI / 180;
	const b = Math.abs(90 - lat2) * Math.PI / 180;
	const c = Math.abs(lon1 - lon2) * Math.PI / 180;
	const cos = Math.cos(a) * Math.cos(b) + Math.sin(a) * Math.sin(b) * Math.cos(c);
	const ang = Math.acos(Math.max(-1, Math.min(1, cos)));
	const distance = radius * ang;
	return distance;
}
export const getPointToSegmentDistance = (p: number[], a: number[], b: number[]) => {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	if (dx === 0 && dy === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
	let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
	t = Math.max(0, Math.min(1, t));
	const projection = [a[0] + t * dx, a[1] + t * dy];
	return Math.hypot(p[0] - projection[0], p[1] - projection[1]);
};
export const calculatePopupPosition = (e: PointerEvent) => {
	const { clientWidth: width, clientHeight: height } = document.documentElement;
	const { clientX: x, clientY: y, pointerType } = e;
	const offset = pointerType === 'touch' ? 10 : 5;
	const isLeft = x < width / 2;
	const isUp = y < height / 2;
	return {
		top: isUp ? `${y + offset}px` : 'auto',
		left: isLeft ? `${x + offset}px` : 'auto',
		bottom: isUp ? 'auto' : `${height - y + offset}px`,
		right: isLeft ? 'auto' : `${width - x + offset}px`,
	};
};
export const hasOwnKeys = (dict: Record<string, unknown>): boolean => {
	for (const key in dict) {
		if (Object.hasOwn(dict, key)) return true;
	}
	return false;
};
export const anyInDict = (dict: Record<string, unknown>): unknown | undefined => {
	for (const key in dict) {
		if (Object.hasOwn(dict, key)) return dict[key];
	}
	return undefined;
};
export const anyInDictWhere = (
	dict: Record<string, unknown>,
	check?: (o: unknown) => boolean,
): unknown | undefined => {
	if (check === undefined) {
		return anyInDict(dict);
	} else {
		for (const key in dict) {
			if (Object.hasOwn(dict, key) && check(dict[key])) {
				return dict[key];
			}
		}
	}
	return undefined;
};
export const toRawDeep = <T>(val: T): T => {
	const raw = toRaw(val);
	if (
		!raw ||
		typeof raw !== 'object' ||
		raw instanceof File ||
		raw instanceof Blob ||
		raw instanceof ArrayBuffer ||
		raw instanceof Date ||
		raw instanceof RegExp
	) {
		return raw;
	}
	if (Array.isArray(raw)) return raw.map(toRawDeep) as unknown as T;

	const cleanObj: Record<string, unknown> = {};
	for (const key of Object.keys(raw)) {
		cleanObj[key] = toRawDeep((raw as Record<string, unknown>)[key]);
	}
	return cleanObj as T;
}
export const nextStringedNumericKey = (rec: Record<string, unknown>): string => {
	let max = 0;
	for (const id in rec) {
		if (!Object.hasOwn(rec, id)) continue;
		let numeric = true;
		for (let i = 0; i < id.length; i++) {
			const code = id.charCodeAt(i);
			if (code < 48 || code > 57 || (i === 0 && code === 48)) {
				numeric = false;
				break;
			}
		}
		if (!numeric) continue;
		const num = Number(id);
		if (Number.isSafeInteger(num) && num > max) max = num;
	}
	return String(max + 1);
};
export const getBrowserLanguage = (): string => {
	const lang = navigator.language.toLowerCase();
	if (lang.startsWith('ru')) return 'ru';
	if (lang.startsWith('zh')) return 'zh';
	return 'en';
};
