import { Ref } from 'vue';
import { useGettersAdmin } from '@/stores/getters/admin';
import { useGettersEntity } from '@/stores/getters/entity';
import { useGettersOther, useGettersOtherAdmin } from '@/stores/getters/other';
import { useGettersRelate } from '@/stores/getters/relate';
import { useGettersSettings, useGettersSettingsAdmin } from '@/stores/getters/settings';
import { useGettersTree } from '@/stores/getters/tree';
import {
	Dictionary,
	DragEntityPayload,
	EntityCollection,
	FirstShow,
	Folder,
	FolderContext,
	GeomarksState,
	Group,
	Image,
	ImageableEntity,
	MapState,
	Measure,
	Mode,
	Place,
	Point,
	PointDescription,
	PointInfo,
	Route,
	Tree,
	User,
} from '@/types';
import {
	SettingCollection,
	SettingKeyEnum,
	SettingType,
	SettingsAdmin,
	SettingsMain,
	SettingsEnum,
	SettingsEnumKey,
	SettingsOption,
	SettingsOptionKey,
	SettingsVocRec,
	SettingsVocRecKey,
} from '@/types/settings';

export type EntityAppendMode =
	| 'change' // change the existing one
	| 'clone'  // create new based on the existing one
	| 'move'   // move the existing one to another object
	| 'new'    // create new
;
export type PointCoordinates = Pick<Point, 'latitude' | 'longitude' | 'altitude'>;
export type PlaceWithCoordinates = Place & Partial<PointCoordinates>;

export interface BaseUpsertParams<T> {
	object?: T;
	props?: Partial<T>;
	where?: Record<string, T>;
	mode?: EntityAppendMode;
	silent?: boolean;
}
export type UpsertPointParams = BaseUpsertParams<Point> & {
	whom?: Place | Route | Measure;
	name?: string;
	description?: string;
};
export type UpsertPlaceParams = BaseUpsertParams<PlaceWithCoordinates> & {
	center?: boolean;
};

export interface MainState {
	backup: boolean;
	busyCount: number;
	centerMarkerShow: boolean;
	colorTheme: string,
	commonMarkersShow: boolean;
	commonPlaces: Record<string, Place>;
	commonPlacesOnPageCount: number;
	commonPlacesPage: number;
	commonPlacesShow: boolean;
	commonRoutes: Record<string, Route>;
	commonRoutesOnPageCount: number;
	commonRoutesPage: number;
	commonRoutesShow: boolean;
	currentDrag: DragEntityPayload | null;
	currentPlaceId: string | null;
	currentPointId: string | null;
	currentRouteId: string | null;
	first: boolean;
	folders: Record<string, Folder>;
	idleTime: number;
	lang: string,
	map: MapState;
	measure: Measure;
	messages: string[];
	messagesMouseOver: boolean;
	messagesInterval: number | null;
	messagesTimeout: number | null;
	mode: Mode;
	newEntityPointId: string | null;
	markersShow: boolean;
	offlineMode: boolean;
	online: boolean;
	places: Record<string, Place>;
	placesShow: FirstShow;
	points: Record<string, Point>;
	range: number | null;
	rangeShow: boolean;
	ready: boolean;
	refreshing: boolean;
	routes: Record<string, Route>;
	routesShow: FirstShow;
	saved: boolean;
	savedSettings: boolean;
	saving: boolean;
	selectedToExport: Record<FolderContext, string[]>;
	serverConfig: any | null;
	settings: SettingsMain;
	stateBackups: any[];
	stateBackupsIndex: number;
	t: Dictionary;
	temps: Record<string, Point>;
	tempsShow: FirstShow;
	treeParams: Record<string, Tree>;
	user: User | null;
	users: Record<string, Partial<User>>;
}

export type StoreMainStateRefs = {
	[K in keyof MainState]: Ref<MainState[K]>;
};

export type GettersEntity = ReturnType<typeof useGettersEntity>;
export type GettersOther = ReturnType<typeof useGettersOther>;
export type GettersRelate = ReturnType<typeof useGettersRelate>;
export type GettersSettings = ReturnType<typeof useGettersSettings>;
export type GettersTree = ReturnType<typeof useGettersTree>;

export interface StoreMainMethods {
	$resetToDefault: () => void;
};
export interface ActionsBackup {
	backupState: () => void;
	restoreState: (backupIndex: number) => void;
	replaceState: (payload: StoreMainStateRefs) => void;
	undo: () => void;
	redo: () => void;
	restoreObjectsAsLinks: () => void;
}
export interface ActionsDB {
	savedToDB: (context: 'entities' | 'settings', payload: EntityCollection & SettingCollection) => void;
	updateSavedStatus: () => void;
}
export interface ActionsEntity {
	setCurrentPoint: <T extends string | Point | null | undefined>(
		param: T,
		center?: boolean,
	) => void;
	setCurrentPlace: <T extends string | Place | null | undefined>(
		param: T,
		center?: boolean,
	) => void;
	setCurrentRoute: <T extends string | Route | null | undefined>(
		param: T,
		center?: boolean,
	) => void;
	setFirstCurrentPlace: () => void;
	setFirstCurrentRoute: () => void;
	setHomePlace: (p: { id: string | null, silent?: boolean }) => void;
	upsertPoint: (params?: UpsertPointParams) => Point | null;
	upsertPlace: (params?: UpsertPlaceParams) => Place | null;
	upsertPlaceFollowing: (
		entity: Place | null | undefined,
		params?: UpsertPlaceParams,
	) => Place | null;
	upsertPlaceFromPointInfo: (info: PointInfo | null) => Place | null;
	upsertRoute: (params?: BaseUpsertParams<Route>) => Route | null;
	upsertRouteFollowing: (
		entity: Route | null | undefined,
		params?: BaseUpsertParams<Route>,
	) => Route | null;
	upsertFolder: (params?: BaseUpsertParams<Folder>) => Folder | null;
	upsertEntityWithCurrentLocation: (mode: Mode) => Promise<
		{ id: string | null, of: Place | Route | Measure | null } | null
	>;
	upsertImage: (params: { image: Image; entity: ImageableEntity; }) => Image | null;
	deleteEntities: (objects: Record<string, Point | Place | Route | Folder>) => void;
	prepareFolderDelete: (
		folderId: string,
		mode: 'delete' | 'toroot',
	) => Record<string, Place | Route | Folder>;
	deleteTemp: (id: string) => void;
	deleteAllTemps: () => void;
	deleteAllMeasurePoints: () => void;
	deleteImages: (p: { imageIds: string[], entity: Place | Route }) => void;
	changePoint: (p: { entity: Point, change: Partial<Point> }) => void;
	changePlace: (p: { entity: Place, change: Partial<Place> }) => void;
	changeRoute: (p: { entity: Route, change: Partial<Route> }) => void;
	changeFolder: (p: { entity: Folder, change: Partial<Folder> }) => void;
	changeRoutePoint: (p: { route: Route, index: number, change: Partial<PointDescription> }) => void;
	inspectOrphanPlaces: () => void;
	inspectOrphanRoutes: () => void;
	inspectOrphanFolders: () => void;
	resolveId: (
		oldId: string,
		idMap: Map<string, string>,
		entityRecord: Record<string, unknown>,
	) => string;
	addPointToCurrent: (point: Point) => void;
	upsertPointToCurrent: (params?: UpsertPointParams) => void;
}
export interface ActionsImport {
	addImported: (p: { mime: string; text: string; }) => Promise<void>;
	selectToExport: (type: FolderContext, id: string, checked: boolean) => void;
	toggleToExport: (type: FolderContext, id: string) => void;
}
export interface ActionsInit {
	setServerConfig: () => Promise<void>;
	setUser: () => Promise<void>;
	setEntities: () => Promise<void>;
}
export interface ActionsRelate {
	addPointToPoints: (p: {
		point: Point;
		entity: Route | Measure;
		index?: number;
		name?: string;
		description?: string;
	}) => void;
	removePointFromPoints: (p: { index: number; entity: Route | Measure; }) => void;
}
export interface ActionsService {
	onServerOut: () => void;
	onServerOn: () => void;
	setOffline: (offlineMode?: boolean) => void;
	setPointAltitude: (entity: Point) => Promise<void>;
}
export interface ActionsSettings {
	applySettings: (preserveKeys?: SettingKeyEnum[]) => void;
	clearSettings: () => void;
	clearSettingsEnums: () => void;
	clearSettingsGroups: () => void;
	clearSettingsOptions: () => void;
	clearSettingsUsersVoc: () => void;
	clearSettingsUser: () => void;
	resetSettingsUser: (ids?: string[]) => void;
	setSetting: (rec: SettingsVocRec, val: SettingType) => void;
	setSettingsEnums: () => Promise<void>;
	setSettingsGroups: () => Promise<void>;
	setSettingsOptions: () => Promise<void>;
	setSettingsUsersVoc: () => Promise<void>;
	setSettingsUser: () => Promise<void>;
}
export interface ActionsUI {
	changeMode: (mode: Mode) => void;
	setBusy: (busy: boolean) => void;
	clearMessagesTiming: () => void;
	setMessage: (message: string, secondsForAll?: number, secondsForOne?: number) => void;
	deleteMessage: (index: number) => void;
	clearMessages: (polyubasu?: boolean) => void;
	folderOpenClose: (p: { folder: Folder; open?: boolean; }) => void;
	openTreeTo: (object: Place | Route) => void;
	openTreeToCurrent: (current: Place | Route | null) => void;
	centerMarkerShowHide: (show?: boolean) => void;
	markersShowHide: (show?: boolean) => void;
	commonMarkersShowHide: (show?: boolean) => void;
	commonRoutesShowHide: (show?: boolean) => void;
	showHideGeomarks: (p: { object: Folder | Place | Route, show: GeomarksState }) => void;
	showInRange: (range: number | null) => void;
	updateMap: (p: { latitude?: number; longitude?: number; zoom?: number; }) => void;
}

export type StoreMain =
	StoreMainStateRefs &
	StoreMainMethods &
	GettersEntity &
	GettersOther &
	GettersRelate &
	GettersSettings &
	GettersTree &
	ActionsBackup &
	ActionsDB &
	ActionsEntity &
	ActionsImport &
	ActionsInit &
	ActionsRelate &
	ActionsService &
	ActionsSettings &
	ActionsUI
;

// SEC Admin

export interface AdminState {
	groups: Record<string, Group>,
	groupsSortBy: GroupKey,
	savedGroups: boolean;
	savedSettings: boolean;
	savedUsers: boolean;
	saving: boolean;
	settings: SettingsAdmin,
	settingsEnumsSortBy: SettingsEnumKey,
	settingsOptionsSortBy: SettingsOptionKey,
	settingsSortBy: SettingsVocRecKey,
	treeParams: Record<string, Tree>;
	users: Record<string, User>,
	usersSortBy: UserKey,
}

export type StoreAdminStateRefs = {
	[K in keyof AdminState]: Ref<AdminState[K]>;
};

export type GettersAdmin = ReturnType<typeof useGettersAdmin>;
export type GettersOtherAdmin = ReturnType<typeof useGettersOtherAdmin>;
export type GettersSettingsAdmin = ReturnType<typeof useGettersSettingsAdmin>;

export type AdminStateKey = keyof AdminState;
export type GroupKey = keyof Group;
export type UserGroupKey = UserKey & GroupKey;
export type UserKey = keyof User;

export interface ActionsAdmin {
	setUsers: (ids?: string[]) => Promise<void>;
	setGroups: () => Promise<void>;
}
export interface ActionsDBAdmin {
	savedToDB: (
		context: 'users' | 'groups' | 'settings',
		payload: Partial<User>[] | Partial<Group>[] | SettingCollection,
	) => void;
	updateSavedStatus: () => void;
}
export interface ActionsEntityAdmin {
	changeFolder: (p: { entity: Folder, change: Partial<Folder> }) => void;
}
export interface ActionsSettingsAdmin {
	changeSettingsEnum: (p: { entity: SettingsEnum; change: Partial<SettingsEnum>; }) => void;
	changeSettingsOption: (p: { entity: SettingsOption; change: Partial<SettingsOption>; }) => void;
	changeSettingsVocRec: (p: { entity: SettingsVocRec; change: Partial<SettingsVocRec>; }) => void;
	clearSettings: () => void;
	clearSettingsEnums: () => void;
	clearSettingsGroups: () => void;
	clearSettingsOptions: () => void;
	clearSettingsUsersVoc: () => void;
	deleteInSettings: (objects: Record<
		string, Folder | SettingsEnum | SettingsOption | SettingsVocRec
	>) => void;
	prepareGroupDelete: (
		groupId: string,
		mode: 'delete' | 'toroot',
	) => Record<string, Folder | SettingsVocRec>;
	resetSettingsUsersVoc: () => void;
	restoreInSettings: (objects: Record<
		string, Folder | SettingsEnum | SettingsOption | SettingsVocRec
	>) => void;
	setSettingsEnums: () => Promise<void>;
	setSettingsGroups: () => Promise<void>;
	setSettingsOptions: () => Promise<void>;
	setSettingsUsersVoc: () => Promise<void>;
	upsertFolder: (params?: BaseUpsertParams<Folder>) => Folder | null;
	upsertSettingsEnum: (
		params?: BaseUpsertParams<SettingsEnum>
	) => SettingsEnum | null;
	upsertSettingsEnumFollowing: (
		entity: SettingsEnum | null | undefined,
		params?: BaseUpsertParams<SettingsEnum>,
	) => SettingsEnum | null;
	upsertSettingsOption: (
		params?: BaseUpsertParams<SettingsOption>
	) => SettingsOption | null;
	upsertSettingsOptionFollowing: (
		entity: SettingsOption | null | undefined,
		params?: BaseUpsertParams<SettingsOption>,
	) => SettingsOption | null;
	upsertSettingsVocRec: (
		params?: BaseUpsertParams<SettingsVocRec>
	) => SettingsVocRec | null;
	upsertSettingsVocRecFollowing: (
		entity: SettingsVocRec | null | undefined,
		params?: BaseUpsertParams<SettingsVocRec>,
	) => SettingsVocRec | null;
}
export interface ActionsUIAdmin {
	folderOpenClose: (p: { folder: Folder; open?: boolean; }) => void;
}

export type StoreAdmin =
	StoreAdminStateRefs &
	GettersAdmin &
	GettersOtherAdmin &
	GettersSettingsAdmin &
	GettersTree &
	ActionsAdmin &
	ActionsDBAdmin &
	ActionsEntityAdmin &
	ActionsSettingsAdmin &
	ActionsUIAdmin
;
