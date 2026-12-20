import { Folder } from '@/types';

export type SettingsContext = 'user' | 'admin';
export type SettingType = null | boolean | number | string;
export const typeNumber = {
	bigint: 2,
	symbol: 3,
	undefined: 0,
	object: 0,
	function: 0,
	null: 0,
	boolean: 1,
	number: 2,
	string: 3,
} as const;

export interface Setting {
	type: 'setting';
	id: string;
	val: SettingType;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface SettingsVocRec {
	type: 'settingsvocrec';
	id: string;
	valtype: number;
	baseval: SettingType;
	folderid: string | null;
	srt: number;
	public: boolean;
	enumid?: string;
	name?: string;
	description?: string;
	checked?: boolean;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface SettingsEnum {
	type: 'settingsenum';
	id: string;
	valtype: number;
	srt: number;
	name?: string;
	description?: string;
	checked?: boolean;
	open?: boolean;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface SettingsOption {
	type: 'settingsoption';
	id: string;
	enumid: string | null;
	val: Exclude<SettingType, null | boolean>;
	srt: number;
	enabled: boolean;
	extra?: string;
	checked?: boolean;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface Settings {
	enums: Record<string, SettingsEnum>;
	groups: Record<string, Folder>;
	options: Record<string, SettingsOption>;
	usersvoc: Record<string, SettingsVocRec>;
	user?: Record<string, Setting>;
}
export interface SettingsMain extends Settings {
	user: Record<string, Setting>;
}
export interface SettingsAdmin extends Settings {
	usersvoc: Record<string, SettingsVocRec>;
}

export interface DBSettingsGroup {
	id: number;
	parent: number | null,
	srt: number,
	name?: string;
	description?: string;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface DBSettingsEnum {
	id: number;
	type: number;
	srt: number;
	name?: string;
	description?: string;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface DBSettingsOption {
	id: number;
	enumid: number,
	value: Exclude<SettingType, null | boolean>;
	srt: number,
	enabled: boolean;
	extra?: string;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface DBSettingsVocRec {
	id: number;
	groupid: number | null,
	type: number;
	baseval: SettingType;
	srt: number;
	public: boolean;
	enumid?: number,
	name?: string;
	description?: string;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}
export interface DBSettingsUser {
	settingid: number,
	value: SettingType;
	added?: boolean;
	deleted?: boolean;
	updated?: boolean;
}

export type SettingKey = keyof Setting;
export type SettingsEnumKey = keyof SettingsEnum;
export type SettingsOptionKey = keyof SettingsOption;
export type SettingsVocRecKey = keyof SettingsVocRec;

export const SETTING_COLLECTION_KEYS = ['enums', 'groups', 'options', 'usersvoc', 'user'] as const;
export type SettingCollectionKey = typeof SETTING_COLLECTION_KEYS[number];
export interface SettingCollection {
	enums?: Partial<SettingsEnum>[];
	groups?: Partial<Folder>[];
	options?: Partial<SettingsOption>[];
	usersvoc?: Partial<SettingsVocRec>[];
	user?: Partial<Setting>[];
}
export interface SettingCollectionToBack {
	enums?: Partial<DBSettingsEnum>[];
	groups?: Partial<DBSettingsGroup>[];
	options?: Partial<DBSettingsOption>[];
	usersvoc?: Partial<DBSettingsVocRec>[];
	user?: Partial<DBSettingsUser>[];
}

export const BUFFER_SETTING_COLLECTION_KEYS = ['user'] as const;
export type BufferSettingCollectionKey = typeof BUFFER_SETTING_COLLECTION_KEYS[number];
export type BufferSettingCollection = SettingCollection;

export enum SettingKeyEnum {
	ColorTheme = '2',
	Lang = '1',
	MapGeolocationOnLogin = '4',
	MapLatitude = '24',
	MapLongitude = '25',
	MapPrecision = '27',
	MapProvider = '3',
	MapZoom = '26',
	SessionInactivityTimeout = '28',
};

export const vocLangs = [
	{ val: 'en' , extra: 'langEn' },
	{ val: 'ru' , extra: 'langRu' },
	{ val: 'zh' , extra: 'langZh' },
	{ val: 'es' , extra: 'langEs' },
	{ val: 'fr' , extra: 'langFr' },
	{ val: 'de' , extra: 'langDe' },
	{ val: 'hi' , extra: 'langHi' },
];
export const vocColorThemes = [
	{ val: 'dark'         , extra: 'colorthemeDark'        },
	{ val: 'light'        , extra: 'colorthemeLight'       },
//	{ val: 'darker'       , extra: 'colorthemeDarker'      },
//	{ val: 'lighter'      , extra: 'colorthemeLighter'     },
	{ val: 'brown'        , extra: 'colorthemeBrown'       },
	{ val: 'purple'       , extra: 'colorthemePurple'      },
	{ val: 'blue'         , extra: 'colorthemeBlue'        },
	{ val: 'green'        , extra: 'colorthemeGreen'       },
	{ val: 'purple-light' , extra: 'colorthemePurpleLight' },
	{ val: 'blue-light'   , extra: 'colorthemeBlueLight'   },
	{ val: 'green-light'  , extra: 'colorthemeGreenLight'  },
	{ val: 'pink-light'   , extra: 'colorthemePinkLight'   },
];
