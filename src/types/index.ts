import {
	BufferSettingCollection, BUFFER_SETTING_COLLECTION_KEYS,
	Setting,
	SettingsEnum,
	SettingsOption,
	SettingsVocRec,
	SettingCollection,
} from '@/types/settings';
import 'axios';

declare module 'axios' {
	export interface AxiosRequestConfig {
		silent?: boolean;
	}
	export interface InternalAxiosRequestConfig {
		silent?: boolean;
	}
}

// SEC Entities

export type Identifiable = { id: string | null };

export interface Image {
	type: string;
	id: string;
	file: string;
	lastmodified: number;
	size: number;
	srt: number;
	placeid?: string;
	routeid?: string;
	new?: boolean;
	raw?: File;
}
export interface RawImage {
	id: string;
	raw: File;
	entityid: string;
	entitytype: 'place' | 'route';
}

export interface Entity {
	type: string;
	id: string | null;
	userid: string | null;
	common?: boolean;
	enabled: boolean;
	show: boolean;
	added: boolean;
	deleted: boolean;
	updated: boolean;
}
export interface ImageableEntity extends Entity {
	images?: Record<string, Image>;
}
export interface Folder extends Entity {
	type: 'folder';
	context: FolderContext;
	virtual?: boolean;
	parent: string | null;
	name?: string;
	description?: string;
	srt: number;
	open: boolean;
	geomarks?: GeomarksState;
	children?: Record<string, Folder> | Folder[];
}
export interface Point extends Entity {
	type: 'point';
	id: string;
	latitude: number;
	longitude: number;
	altitude?: number | null;
}
export interface Place extends ImageableEntity {
	type: 'place';
	id: string;
	folderid: string | null;
	pointid: string;
	name?: string;
	description?: string;
	link?: string;
	time?: number;
	srt: number;
	geomark: number | boolean;
	home?: boolean;
}
export interface Route extends ImageableEntity {
	type: 'route';
	id: string;
	folderid: string | null;
	points: PointDescription[];
	name?: string;
	description?: string;
	link?: string;
	time?: number;
	srt: number;
	geomarks: GeomarksState;
}
export interface TreeEntityCollection {
	folders: Record<string, Folder>;
	places: Record<string, Place>;
	routes: Record<string, Route>;
	settings: Record<string, Setting>;
}
export interface Tree {
	context: string;
	name?: string;
	open?: boolean;
	folders: Record<string, Folder>;
	entities: Record<string, Place | Route | SettingsVocRec>;
}
export interface User {
	id: string;
	login: string;
	confirmed: boolean;
	testaccount: boolean;
	homeplace: string | null;
	name?: string;
	email?: string;
	phone?: string;
	lastupdates?: number;
	confirmbefore?: number;
	groups?: Record<string, Group>;
	checked?: boolean;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface Account extends User {
	password?: string,
	passwordnew?: string,
	passwordnewrepeat?: string,
}
export interface Group {
	id: string;
	parent: string | null;
	owner: string;
	system: boolean;
	haschildren: boolean;
	name?: string;
	description?: string;
	checked?: boolean;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface PointDescription {
	id: string;
	name?: string;
	description?: string;
}
export interface FatPointDescription extends PointDescription {
	point: Point;
	context?: PointInfoContext;
	index?: number;
	key?: string;
}
export interface Measure {
	type: string;
	points: PointDescription[];
	show: boolean;
	id?: string;
	name?: string;
	description?: string;
}
export interface FatPointsPack {
	type: 'pointspack';
	name: string;
	points: FatPointDescription[];
	show: boolean;
	id?: string;
}
export interface PointInfo extends FatPointDescription {
	of?: Place | Route | Measure | FatPointsPack;
}
export interface FirstShow {
	show: boolean;
	first: boolean;
}

// SEC Maps

export const MAP_KEYS = [
	'osm',
	'yandex',
] as const;
export type MapKey = typeof MAP_KEYS[number];

export interface GeoCoordinates {
	latitude: number;
	longitude: number;
	altitude?: number | null;
}
export interface MapState {
	provider: MapKey;
	precision: number;
	center: GeoCoordinates;
	zoom: number;
}

// SEC Types

export const DICT_KEYS = [
	'folders',
	'groups',
	'places',
	'points',
	'routes',
	'user',
	'usersvoc',
] as const;
export type DictKey = typeof DICT_KEYS[number];

export const IMAGEABLE_CONTEXT = ['places', 'routes'] as const;
export type ImageableContext = typeof IMAGEABLE_CONTEXT[number];

export const ENTITY_COLLECTION_KEYS = ['folders', 'points', 'places', 'routes', 'images'] as const;
export type EntityCollectionKey = typeof ENTITY_COLLECTION_KEYS[number];
export interface EntityCollection {
	folders?: Partial<Folder>[];
	points?: Partial<Point>[];
	places?: Partial<Place>[];
	routes?: Partial<Route>[];
	images?: Partial<Image>[];
}

export const BUFFER_ENTITY_COLLECTION_KEYS = ['folders', 'points', 'places', 'routes'] as const;
export type BufferEntityCollectionKey = typeof BUFFER_ENTITY_COLLECTION_KEYS[number];
export type BufferEntityCollection = Omit<EntityCollection, 'images'>;

export const BUFFER_COLLECTION_KEYS = [
	...BUFFER_ENTITY_COLLECTION_KEYS,
	...BUFFER_SETTING_COLLECTION_KEYS,
] as const;
export type BufferCollectionKey = typeof BUFFER_COLLECTION_KEYS[number];
export type BufferCollection = BufferEntityCollection & BufferSettingCollection;

export type EntityPartial =
	| Partial<Folder>
	| Partial<Point>
	| Partial<Place>
	| Partial<Route>
	| Partial<Image>
;

export const TREE_ITEM_TYPES = ['folder', 'place', 'route', 'settingsvocrec'] as const;
export type TreeItemType = typeof TREE_ITEM_TYPES[number];

export type Context =
	| 'folders'
	| 'images'
	| 'measure'
	| 'places'
	| 'points'
	| 'routes'
	| 'settings'
	| 'settingsvoc'
	| 'temps'
;
export type PointContext =
	| 'points'
	| 'temps'
;
export type MetaEntityContext =
	| 'places'
	| 'routes'
	| 'settings'
	| 'settingsvoc'
;
export type PointInfoContext =
	| 'measure'
	| 'places'
	| 'routes'
	| 'temps'
;
export type PointCollectionContext =
	| 'measure'
	| 'routes'
	| 'temps'
;
export type Mode =
	| 'measure'
	| 'normal'
	| 'routes'
;
export type FolderContext =
	| 'places'
	| 'routes'
	| 'settings'
	| 'settingsvoc'
;
export type ImportExportFormat =
	| 'gpx'
	| 'json'
;
export enum GeomarksState {
	None = 0,
	All = 1,
	Partial = 2,
};

// SEC Buffer

export interface BufferItems {
	entities?: EntityCollection;
	settings?: SettingCollection;
	home?: string | null;
}

// SEC Popups

export interface PopupPosition {
	top: string;
	right: string;
	bottom: string;
	left: string;
}
export interface PopupProps {
	show: boolean;
	what?: string;
	closeButton?: boolean;
	closeOnClick?: boolean;
	position: PopupPosition;
}
export interface PopupEntityMenuProps extends PopupProps {
	object: Folder | Place | Route | SettingsEnum | SettingsOption | SettingsVocRec | null;
	context: MetaEntityContext | null;
	lastEvent: PointerEvent | null;
}

// SEC DnD

export interface DragPayload {
	id: string | null;
	type:
		| 'folder'
		| 'place'
		| 'route'
		| 'point'
		| 'image'
		| 'setting'
		| 'settingsenum'
		| 'settingsoption'
		| 'settingsvocrec'
	;
	context: string;
}
export interface DragEntityPayload extends DragPayload {
	context: Context;
	parentId?: string;
	index?: number;
	dragging?: boolean;
	position?: 'before' | 'onto' | 'after';
	ghostSelector?: string;
	startTime?: number;
	nondraggable?: boolean;
}
export interface DragFolderPayload extends DragEntityPayload {
	context: FolderContext;
}
export interface DragPointPayload extends DragEntityPayload {
	context: 'points' | 'temps';
	id: string;
}
export interface DragPlacePayload extends DragEntityPayload {
	context: 'places';
	id: string;
}
export interface DragRoutePayload extends DragEntityPayload {
	context: 'routes';
	id: string;
}
export interface DragSettingPayload extends DragEntityPayload {
	context: 'settings';
	id: string;
}
export interface DragSettingsVocRecPayload extends DragEntityPayload {
	context: 'settingsvoc';
	id: string;
}
export interface DragPointInListPayload extends DragEntityPayload {
	context: 'routes' | 'measure';
	id: string;
	index: number;
}
export interface DragImagePayload extends DragEntityPayload {
	context: 'places' | 'routes';
	id: string;
	index: number;
}
export type DragHandler = (payload: DragPayload, target: HTMLElement) => void;

// SEC Langs

import { getT } from '@/lang/en';
export type Dictionary = ReturnType<typeof getT>;
