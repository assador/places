import { computed } from 'vue';
import {
	StoreAdminStateRefs,
	StoreMainStateRefs,
	GettersEntity,
	GettersSettings,
	GettersTree
} from '@/stores/types';
import {
	Folder,
	FolderContext,
	Place,
	Route,
	Image,
	Measure,
	PointDescription,
	FatPointsPack,
	PointInfo,
	PointContext,
	PointInfoContext,
	TreeItemType,
} from '@/types';

import { constants } from '@/shared/constants';
import { distanceOnSphere } from '@/shared/common';
import { SettingsEnum, SettingsOption, SettingsVocRec } from '@/types/settings';

export function useGettersOther(
	state: StoreMainStateRefs,
	gettersEntity: GettersEntity,
	gettersSettings: GettersSettings,
	gettersTree: GettersTree,
) {

	function getDict(type: 'folder', context: FolderContext): Record<string, Folder>;
	function getDict(type: 'place', context: FolderContext): Record<string, Place>;
	function getDict(type: 'route', context: FolderContext): Record<string, Route>;
	function getDict(type: 'settingsvocrec', context: FolderContext): Record<string, SettingsVocRec>;

	function getDict(
		type: TreeItemType,
		context: FolderContext,
	): Record<string, Folder | Place | Route | SettingsVocRec> | undefined;

	function getDict(
		type: TreeItemType,
		context: FolderContext,
	): Record<string,
		| Folder
		| Place
		| Route
		| SettingsVocRec
	> | undefined {
		switch (type) {
			case 'folder': return gettersTree.getFolders(context);
			case 'place': return state.places.value;
			case 'route': return state.routes.value;
			case 'settingsvocrec': return gettersSettings.getSettingsUsersVoc.value;
			default: return undefined;
		}
	};

	const descriptionFields = computed((): Record<string, string> => {
		const descriptionFields = {
			name               : state.t.value.i.captions.name,
			description        : state.t.value.i.captions.description,
			link               : state.t.value.i.captions.link,
			latitude           : state.t.value.i.captions.latitude,
			longitude          : state.t.value.i.captions.longitude,
			coordsMinSec       : state.t.value.i.captions.coordsMinSec,
			altitudecapability : state.t.value.i.captions.altitudecapability,
			range              : state.t.value.i.captions.range,
			time               : state.t.value.i.captions.time,
			srt                : state.t.value.i.captions.srt,
			common             : state.t.value.i.captions.common,
			images             : state.t.value.i.captions.images,
			point              : state.t.value.i.captions.point,
			home               : state.t.value.i.inputs.checkboxHome,
		}
		return descriptionFields;
	});
	const busy = computed((): boolean => {
		return state.busyCount.value > 0;
	});
	const distanceBetweenPoints = (ids: string[], where?: PointContext): number => {
		if (ids.length < 2) return 0;
		const points = where ? state[where].value : gettersEntity.getAllPoints.value;
		let distance = 0;
		for (let i = 1; i < ids.length; i++) {
			if (!points[ids[i]]) continue;
			distance += distanceOnSphere(
				points[ids[i]].latitude,
				points[ids[i]].longitude,
				points[ids[i - 1]].latitude,
				points[ids[i - 1]].longitude,
				constants.earthRadius
			);
		}
		return distance;
	};
	const getPointCoords = (pointId: string): number[] | undefined => {
		const point = gettersEntity.getPointById(pointId);
		return point ? [ point.latitude, point.longitude ] : undefined;
	};
	const getPointsCoords = (pointIdsArray: string[]): number[][] => {
		const coords: number[][] = [];
		for (const id of pointIdsArray) {
			const point = gettersEntity.getPointById(id);
			if (point) coords.push([ point.latitude, point.longitude ]);
		}
		return coords;
	};
	const getDistance = (
		pointIds: string[] = state.measure.value.points.map((p: PointDescription) => p.id),
		takeIntoAltitudeDeltas: boolean = false,
	): number => {
		if (pointIds.length < 2) return 0;
		let distance = 0;
		for (let i = 0; i < pointIds.length - 1; i++) {
			const p1 = gettersEntity.getPointById(pointIds[i]);
			const p2 = gettersEntity.getPointById(pointIds[i + 1]);
			if (p1 && p2) {
				const d = distanceOnSphere(
					p1.latitude, p1.longitude,
					p2.latitude, p2.longitude,
					constants.earthRadius
				);
				if (
					p1.altitude &&
					p2.altitude &&
					takeIntoAltitudeDeltas
				) {
					const deltaH = Math.abs(p1.altitude - p2.altitude) / 1000;
					distance += Math.sqrt(Math.pow(d, 2) + Math.pow(deltaH, 2));
				} else {
					distance += d;
				}
			}
		}
		return distance;
	};
	const getPointInfo = (
		{ id, context, entity }:
		{
			id: string | null;
			context?: PointInfoContext;
			entity?: Place | Route | Measure | FatPointsPack;
		}
	): PointInfo | null => {
		if (!id) return null;

		const point = state.points.value[id] || state.temps.value[id];
		if (!point) return null;

		const of: Place | Route | Measure | undefined = entity || undefined;
		let name: string | undefined = undefined;
		let description: string | undefined = undefined;
		let index: number | undefined = undefined;
		let key: string | undefined = undefined;

		if (of?.type === 'place') {
			name = of.name;
			description = of.description;
		} else if (of?.type === 'route' || of?.type === 'measure') {
			const pts = of.points;
			const len = pts.length;
			for (let i = 0; i < len; i++) {
				if (pts[i].id === id) {
					index = i;
					key = `${id}-${i}`;
					name = pts[i].name;
					description = pts[i].description;
					break;
				}
			}
		}
		return {
			id,
			point,
			of,
			context,
			name,
			description,
			index,
			key,
		};
	};
	const getAllImages = computed((): Record<string, Image> => {
		const allImages: Record<string, Image> = {};
		for (const id in state.places.value) {
			if (Object.hasOwn(state.places.value, id)) {
				const images = state.places.value[id].images;
				if (images) {
					for (const imgId in images) {
						if (Object.hasOwn(images, imgId)) {
							allImages[imgId] = images[imgId];
						}
					}
				}
			}
		}
		for (const id in state.routes.value) {
			if (Object.hasOwn(state.routes.value, id)) {
				const images = state.routes.value[id].images;
				if (images) {
					for (const imgId in images) {
						if (Object.hasOwn(images, imgId)) {
							allImages[imgId] = images[imgId];
						}
					}
				}
			}
		}
		return allImages; // Yes, I don't have a girlfriend at the moment.
	});

	return {
		busy,
		descriptionFields,
		distanceBetweenPoints,
		getAllImages,
		getDict,
		getDistance,
		getPointCoords,
		getPointInfo,
		getPointsCoords,
	};
}

export function useGettersOtherAdmin(
	state: StoreAdminStateRefs,
) {

	function getDict(type: 'folder'): Record<string, Folder>;
	function getDict(type: 'settingsenum'): Record<string, SettingsEnum>;
	function getDict(type: 'settingsoption'): Record<string, SettingsOption>;
	function getDict(type: 'settingsvocrec'): Record<string, SettingsVocRec>;

	function getDict(
		type: TreeItemType,
	): Record<string, Folder | SettingsEnum | SettingsOption | SettingsVocRec> | undefined;

	function getDict(
		type: TreeItemType | 'settingsenum' | 'settingsoption',
	): Record<string,
		| Folder
		| SettingsEnum
		| SettingsOption
		| SettingsVocRec
	> | undefined {
		switch (type) {
			case 'folder': return state.settings.value.groups;
			case 'settingsenum': return state.settings.value.enums;
			case 'settingsoption': return state.settings.value.options;
			case 'settingsvocrec': return state.settings.value.usersvoc;
			default: return undefined;
		}
	};

	return {
		getDict,
	};
}
