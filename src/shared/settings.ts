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
	const mainStore = useMainStore();

	return computed<SettingsEnumFields>(() => ({
		id: {
			caption: mainStore.t.i.captions.id,
			parser: (value) => value,
		},
		name: {
			caption: mainStore.t.i.captions.name,
			parser: (value) => value,
		},
		description: {
			caption: mainStore.t.i.captions.description,
			parser: (value) => value,
		},
		valtype: {
			caption: mainStore.t.i.captions.type,
			parser: (value) => Number(value),
		},
		srt: {
			caption: mainStore.t.i.captions.srt,
			parser: (value) => Number(value),
		},
	}));
};
export const useSettingsOptionFields = () => {
	const mainStore = useMainStore();

	return computed<SettingsOptionFields>(() => ({
		id: {
			caption: mainStore.t.i.captions.id,
			parser: (value) => value,
		},
		enumid: {
			caption: mainStore.t.i.captions.enum,
			parser: (value) => value,
		},
		val: {
			caption: mainStore.t.i.captions.value,
		},
		extra: {
			caption: mainStore.t.i.captions.extra,
			parser: (value) => value,
		},
		srt: {
			caption: mainStore.t.i.captions.srt,
			parser: (value) => Number(value),
		},
		enabled: {
			caption: mainStore.t.i.captions.enabled,
			parser: (value) => value === 'true',
		},
	}));
};
export const useSettingsVocRecFields = () => {
	const mainStore = useMainStore();

	return computed<SettingsVocRecFields>(() => ({
		id: {
			caption: mainStore.t.i.captions.id,
			parser: (value) => value,
		},
		name: {
			caption: mainStore.t.i.captions.name,
			parser: (value) => value,
		},
		description: {
			caption: mainStore.t.i.captions.description,
			parser: (value) => value,
		},
		valtype: {
			caption: mainStore.t.i.captions.type,
			parser: (value) => Number(value),
		},
		baseval: {
			caption: mainStore.t.i.captions.default,
			sortBy: 'baseval',
		},
		enumid: {
			caption: mainStore.t.i.captions.enum,
			parser: (value) => value,
		},
		folderid: {
			caption: mainStore.t.i.captions.folder,
			parser: (value) => (value === '' ? null : value),
		},
		srt: {
			caption: mainStore.t.i.captions.srt,
			parser: (value) => Number(value),
		},
		public: {
			caption: mainStore.t.i.captions.public,
			parser: (value) => value === 'true',
		},
	}));
};
