import { computed } from 'vue';
import {
	SettingsEnum,
	SettingsEnumKey,
	SettingsOption,
	SettingsOptionKey,
	SettingsVocRec,
	SettingsVocRecKey,
} from '@/types/settings';
import { useMainStore } from '@/stores/main';

const mainStore = useMainStore();

const getCaption = (key: string): string => {
	const captions = mainStore.t.i.captions as Record<string, string>;
	return captions[key + 'Short'] ?? captions[key];
};

type SettingsEnumField<K extends keyof SettingsEnum> = {
	caption: string;
	sortBy?: SettingsEnumKey;
	formatter?: (value: Exclude<SettingsEnum[K], undefined>) => unknown;
	parser?: (value: string) => Exclude<SettingsEnum[K], undefined>;
};
type SettingsOptionField<K extends keyof SettingsOption> = {
	caption: string;
	sortBy?: SettingsOptionKey;
	formatter?: (value: Exclude<SettingsOption[K], undefined>) => unknown;
	parser?: (value: string) => Exclude<SettingsOption[K], undefined>;
};
type SettingsVocRecField<K extends keyof SettingsVocRec> = {
	caption: string;
	sortBy?: SettingsVocRecKey;
	formatter?: (value: Exclude<SettingsVocRec[K], undefined>) => unknown;
	parser?: (value: string) => Exclude<SettingsVocRec[K], undefined>;
};

export type SettingsEnumFields = {
	[K in keyof SettingsEnum]?: SettingsEnumField<K>;
};
export type SettingsOptionFields = {
	[K in keyof SettingsOption]?: SettingsOptionField<K>;
};
export type SettingsVocRecFields = {
	[K in keyof SettingsVocRec]?: SettingsVocRecField<K>;
};

export const useSettingsEnumFields = () => {
	return computed<SettingsEnumFields>(() => ({
		id: {
			caption: getCaption('id'),
			parser: (value) => value,
		},
		name: {
			caption: getCaption('name'),
			parser: (value) => value,
		},
		description: {
			caption: getCaption('description'),
			parser: (value) => value,
		},
		valtype: {
			caption: getCaption('type'),
			parser: (value) => Number(value),
		},
		srt: {
			caption: getCaption('srt'),
			parser: (value) => Number(value),
		},
	}));
};
export const useSettingsOptionFields = () => {
	return computed<SettingsOptionFields>(() => ({
		id: {
			caption: getCaption('id'),
			parser: (value) => value,
		},
		enumid: {
			caption: getCaption('enum'),
			parser: (value) => value,
		},
		val: {
			caption: getCaption('value'),
		},
		extra: {
			caption: getCaption('extra'),
			parser: (value) => value,
		},
		srt: {
			caption: getCaption('srt'),
			parser: (value) => Number(value),
		},
		enabled: {
			caption: getCaption('enabled'),
			parser: (value) => value === 'true',
		},
	}));
};
export const useSettingsVocRecFields = () => {
	return computed<SettingsVocRecFields>(() => ({
		id: {
			caption: getCaption('id'),
			parser: (value) => value,
		},
		name: {
			caption: getCaption('name'),
			parser: (value) => value,
		},
		description: {
			caption: getCaption('description'),
			parser: (value) => value,
		},
		valtype: {
			caption: getCaption('type'),
			parser: (value) => Number(value),
		},
		baseval: {
			caption: getCaption('default'),
			sortBy: 'baseval',
		},
		enumid: {
			caption: getCaption('enum'),
			parser: (value) => value,
		},
		folderid: {
			caption: getCaption('folder'),
			parser: (value) => (value === '' ? null : value),
		},
		srt: {
			caption: getCaption('srt'),
			parser: (value) => Number(value),
		},
		public: {
			caption: getCaption('public'),
			parser: (value) => value === 'true',
		},
	}));
};
