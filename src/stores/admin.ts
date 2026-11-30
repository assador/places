import { ref } from 'vue';
import { defineStore } from 'pinia';
import { StoreAdmin } from './types';
import { User, Group, Tree } from '@/types';
import { SettingsAdmin } from '@/types/settings';

import { useGettersAdmin } from './getters/admin';
import { useGettersOtherAdmin } from './getters/other';
import { useGettersSettingsAdmin } from './getters/settings';
import { useGettersTree } from './getters/tree';

import { useActionsAdmin } from './actions/admin';
import { useActionsDBAdmin } from './actions/db';
import { useActionsEntityAdmin } from './actions/entity';
import { useActionsSettingsAdmin } from './actions/settings';
import { useActionsUIAdmin } from './actions/ui';

export const useAdminStore = defineStore('admin', () => {

	const settings = ref<SettingsAdmin>({
		enums: {},
		groups: {},
		options: {},
		usersvoc: {},
	});
	const treeParams = ref<Record<string, Tree>>({
		settingsvoc: {
			context: 'settingsvoc',
			open: true,
			get folders() { return settings.value.groups; },
			get entities() { return settings.value.usersvoc; },
		},
	});
	const store = {
		groups: ref<Record<string, Group>>({}),
		groupsSortBy: ref<string>('srt'),
		savedGroups: ref<boolean>(true),
		savedSettings: ref<boolean>(true),
		savedUsers: ref<boolean>(true),
		saving: ref<boolean>(false),
		settings,
		settingsEnumsSortBy: ref<string>('id'),
		settingsOptionsSortBy: ref<string>('enumid'),
		settingsSortBy: ref<string>('srt'),
		treeParams,
		users: ref<Record<string, User>>({}),
		usersSortBy: ref<string>('login'),
	} as StoreAdmin;

	// const state = shallowReactive({ ...store });

	const gettersAdmin         = useGettersAdmin(store);
	const gettersOtherAdmin    = useGettersOtherAdmin(store);
	const gettersSettingsAdmin = useGettersSettingsAdmin(store);
	const gettersTree          = useGettersTree(store);

	const getters = {
		...gettersAdmin,
		...gettersOtherAdmin,
		...gettersSettingsAdmin,
		...gettersTree,
	};
	Object.assign(store, getters);

	const actionsAdmin         = useActionsAdmin(store);
	const actionsDBAdmin       = useActionsDBAdmin(store);
	const actionsEntityAdmin   = useActionsEntityAdmin(store);
	const actionsSettingsAdmin = useActionsSettingsAdmin(store);
	const actionsUIAdmin       = useActionsUIAdmin(store);

	const actions = {
		...actionsAdmin,
		...actionsDBAdmin,
		...actionsEntityAdmin,
		...actionsSettingsAdmin,
		...actionsUIAdmin,
	};
	Object.assign(store, actions);

	return store;
});
