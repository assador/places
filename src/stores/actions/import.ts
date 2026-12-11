import { StoreMain, ActionsImport } from '@/stores/types';
import { Point, EntityCollection, FolderContext } from '@/types';
import { entitiesFromJSON, entitiesFromGPX } from '@/shared/importexport';
import { isRecord, isFolder, isPlace } from '@/guards';

export function useActionsImport(
	store: StoreMain,
): ActionsImport {

	const addImportedFolders = (
		foldersArray: unknown[],
	): void => {
		for (const item of foldersArray) {
			if (!isRecord(item)) continue;

			const folder = Object.hasOwn(item, 'type')
				? item
				: { ...item, type: 'folder' }
			;
			if (!isFolder(folder) || !folder.id) continue;

			store.upsertFolder({
				mode: 'new',
				props: {
					...folder,
					userid: store.user.value?.id ?? folder.userid,
				},
				silent: true,
			});
		}
	};

	const addImportedPlaces = (
		placesArray: unknown[],
		points: Map<string, Point>,
	): void => {
		const pointIds = new Set<string>();

		for (const item of placesArray) {
			if (!isRecord(item)) continue;

			const place = Object.hasOwn(item, 'type')
				? item
				: { ...item, type: 'place' }
			;
			if (!isPlace(place) || !place.id) continue;

			const point = points.get(place.pointid);
			if (!point) continue;
			if (!pointIds.has(place.pointid)) {
				store.upsertPoint({
					mode: 'new',
					props: point,
					silent: true,
				});
				pointIds.add(place.pointid);
			}

			store.upsertPlace({
				mode: 'new',
				props: {
					...place,
					userid: store.user.value?.id ?? place.userid,
				},
				silent: true,
			});
		}
	};

	const addImported = async (
		{ mime, text }: { mime: string; text: string }
	): Promise<void> => {
		let entities: EntityCollection = {};
		switch (mime) {
			case 'application/json':
				entities = entitiesFromJSON(text);
				break;
			case 'application/gpx+xml':
				entities = entitiesFromGPX(text);
				break;
		}
		if (entities.folders) addImportedFolders(entities.folders);
		store.inspectOrphanFolders();

		const points = new Map<string, Point>();
		for (const point of entities.points ?? []) {
			if (point?.id) points.set(point.id, point as Point);
		}

		if (entities.places) addImportedPlaces(entities.places, points);
		store.inspectOrphanPlaces();

		store.saved.value = false;
		store.backupState();
	};

	const selectToExport = (
		type: FolderContext,
		id: string,
		checked: boolean,
	): void => {
		const set = store.selectedToExport.value[type];
		const index = set.indexOf(id);
		if (checked && index === -1) set.push(id);
		else if (!checked && index !== -1) set.splice(index, 1);
	};

	const toggleToExport = (type: FolderContext, id: string): void => {
		const set = store.selectedToExport.value[type];
		selectToExport(type, id, !set.includes(id));
	};

	return {
		addImported,
		selectToExport,
		toggleToExport,
	};
};
