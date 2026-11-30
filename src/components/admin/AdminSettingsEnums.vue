<template>
	<div
		v-if="rowsArray.length"
		class="table table-1 margin_bottom"
		:style="{
			gridTemplateColumns: [
				'auto', 'auto', 'auto',
				...keysArray.map(getColumnWidth),
			].join(' '),
		}"
	>
		<div class="table-item formed">
			<div />
			<div>
				<input
					type="checkbox"
					:checked="checked === 1"
					.indeterminate="checked === 2"
					:title="mainStore.t.i.buttons[checked ? 'uncheckAll' : 'checkAll']"
					@change="checkAll(checked === 2 ? true : !checked)"
				/>
			</div>
			<div />
			<h3
				v-for="key in keysArray"
				:key="key"
				class="table-column-caption margin_bottom_0"
				:class="'table-item__' + key"
				@click="sortBy(key)"
			>
				<div
					v-if="key === adminStore.settingsEnumsSortBy"
					class="icon icon-triangle"
					:class="isReverse ? 'icon-triangle_down' : 'icon-triangle_up'"
				/>
				<button
					v-if="settingsEnumFields[key]"
					type="button"
					class="link"
				>
					{{ settingsEnumFields[key].caption }}
				</button>
			</h3>
		</div>
		<template
			v-for="n in rowsArray.length"
			:key="n"
		>
			<template v-for="object in [getRow(n)]" :key="object.id">
				<div
					class="table-item formed"
					:class="{
						active: object.checked,
						chosen: false,
						back_added: object.added,
						back_updated: object.updated,
						back_deleted: object.deleted,
						back_error: !isValidSettingsEnum(object),
					}"
				>
					<div
						class="setting-menu icon icon-menu"
						@click.stop.prevent="e => common.toggleEntityMenuPopup(
							e,
							object,
							'settingsvoc',
						)"
					/>
					<div class="setting-actions">
						<input
							type="checkbox"
							v-model="object.checked"
						/>
					</div>
					<div class="setting-status">
						<span v-if="object.added">A</span>
						<span v-if="object.updated">U</span>
						<span v-if="object.deleted">D</span>
					</div>
					<template
						v-for="key in keysArray"
						:key="key"
					>
						<div
							v-if="key === 'id'"
							class="table-item__id"
						>
							{{ object.id }}
						</div>
<!-- Validate the value!
						<div
							v-else-if="key === 'val'"
							class="table-item__baseval"
						>
							<input
								type="text"
								class="fieldwidth_100"
								:class="{ focused: key === adminStore.settingsEnumsSortBy }"
								:value="object.val"
								@change="changeValue(object, 'val', $event)"
							/>
						</div>
-->
						<div v-else-if="key === 'valtype'">
							<select
								:class="{ focused: key === adminStore.settingsEnumsSortBy }"
								:value="object.valtype"
								:disabled="adminStore.enumHasOptions(object.id)"
								:title="adminStore.enumHasOptions(object.id)
									? mainStore.t.m.errors.settings.enumHasOptions
									: undefined
								"
								@change="changeValue(object, 'valtype', $event)"
							>
								<option
									v-for="(t, k) in types"
									:key="k"
									:value="k"
								>
									{{ t }}
								</option>
							</select>
						</div>
<!--
						<div
							v-else-if="key === 'enumid'"
							class="table-item__enumid"
						>
							<select
								v-if="Object.keys(adminStore.settings.enums).length"
								class="fieldwidth_100"
								:class="{ focused: key === adminStore.settingsEnumsSortBy }"
								:value="object.enumid"
								@change="changeValue(object, 'enumid', $event)"
							>
								<option
									v-for="e in adminStore.settings.enums"
									:key="e.id"
									:value="e.id"
								>
									{{ e.name ? e.name : e.description ? e.id : e.id }}
								</option>
							</select>
						</div>
-->
						<div v-else-if="key === 'srt'">
							<input
								type="number"
								:class="{ focused: key === adminStore.settingsEnumsSortBy }"
								:value="object.srt"
								@change="changeValue(object, 'srt', $event)"
							/>
						</div>
						<div v-else>
							<input
								type="text"
								:class="{ focused: key === adminStore.settingsEnumsSortBy }"
								:value="object[key]"
								@change="changeValue(object, key, $event)"
							/>
						</div>
					</template>
				</div>
			</template>
		</template>
	</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { SettingsEnum } from '@/types/settings';
import { isValidSettingsEnum } from '@/guards';
import { common } from '@/services/common';
import { SettingsEnumFields, useSettingsEnumFields } from '@/shared/settings';
import { useMainStore } from '@/stores/main';
import { useAdminStore } from '@/stores/admin';

const mainStore = useMainStore();
const adminStore = useAdminStore();

const types = {
	2: 'number',
	3: 'string',
} as const;

const isReverse = ref(false);

const settingsEnumFields = useSettingsEnumFields();
const hiddenFields = ref<Partial<Record<keyof SettingsEnumFields, boolean>>>({
});
const keysArray = computed(() =>
    (Object.keys(settingsEnumFields.value) as (keyof SettingsEnum)[])
        .filter(key => settingsEnumFields.value[key] && !hiddenFields.value[key])
);
const rowsArray = computed(() => {
	const key = adminStore.settingsEnumsSortBy;
	const by = settingsEnumFields.value[key]?.sortBy ?? key;
	return adminStore.getSorted({
		what: 'enums',
		by,
		of: adminStore.settings.enums,
	}) as SettingsEnum[];
});

const columnWidths: Record<string, string> = {
	id: '3em',
	srt: '7em',
};
const getColumnWidth = (key: string) => columnWidths[key] ?? 'minmax(0, 1fr)';

const sortBy = (key: keyof SettingsEnum): void => {
	if (key !== adminStore.settingsEnumsSortBy) {
		adminStore.settingsEnumsSortBy = key;
	} else {
		isReverse.value = !isReverse.value;
	}
};

const check = (id: string, val: boolean): void => {
	adminStore.settings.enums[id].checked = val;
};
const checked = computed((): number => {
	let prev: boolean | undefined;
	for (const row of rowsArray.value) {
		const current = Boolean(row.checked);
		if (prev === undefined) {
			prev = current;
			continue;
		} else {
			if (current !== prev) return 2;
		}
		prev = current;
	}
	return Number(prev);
});
const checkAll = (val: boolean): void => {
	for (const row of rowsArray.value) {
		check(row.id, val);
	}
};

const getRow = (n: number) =>
	rowsArray.value[isReverse.value ? rowsArray.value.length - n : n - 1]
;
const changeValue = <K extends keyof SettingsEnum>(
	o: SettingsEnum,
	k: K,
	e: Event,
	r?: unknown,
) => {
	const raw = (e.target as HTMLInputElement).value;
	const field = settingsEnumFields.value[k];
	const value = r !== undefined ? r : (field?.parser ? field.parser(raw) : raw);
	adminStore.changeSettingsEnum({
		entity: o,
		change: { [k]: value } as Pick<SettingsEnum, K>,
	});
};
</script>

<style lang="scss" scoped>
@use '@/assets/styles/table';
</style>
