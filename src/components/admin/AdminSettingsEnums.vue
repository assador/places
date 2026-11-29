<template>
	<div
		v-if="rowsArray.length"
		class="folder-items table table-1"
		:style="{
			gridTemplateColumns: [
				'auto', 'auto', 'auto', 'auto',
				...keysArray.map(getColumnWidth),
			].join(' '),
		}"
	>
		<div class="table-item formed">
			<div />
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
					:id="'setting-' + object.id"
					:type="object.type"
					:srt="object.srt"
					class="table-item formed"
					:class="{
						active: object.checked,
						chosen: false,
						back_added: object.added,
						back_updated: object.updated,
						back_deleted: object.deleted,
						back_error: !isValidSettingsEnum(object),
						draggable: true,
						dragging: dragging,
					}"
					:data-entity-id="object.id"
					:data-entity-type="object.type"
					:data-entity-context="'enums'"
				>
					<div
						class="setting-drag dragging-area icon icon-expand"
						@pointerdown.stop="e => onPointerDown(e, {
							id: object.id,
							type: object.type,
							context: props.what,
						})"
					    @pointermove.stop="onPointerMove"
					    @pointerup.stop="e => onPointerUp(e, () => {})"
						@pointercancel.stop="onPointerUp"
					/>
					<div
						class="setting-menu icon icon-menu"
						@click.stop.prevent="e => common.toggleEntityMenuPopup(
							e,
							object,
							props.what,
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
						<div
							v-else-if="key === 'baseval'"
							class="table-item__baseval"
						>
							<select
								v-if="object.enumid !== undefined"
								class="fieldwidth_100"
								:class="{ focused: key === adminStore.settingsSortBy }"
								:value="object.baseval"
								@change="changeValue(object, 'baseval', $event)"
							>
								<option
									v-for="(o, i) in adminStore.getOptionsForEnumId(object.enumid)"
									:key="i"
									:value="o.val"
								>
									{{ o.val }}
								</option>
							</select>
							<input
								v-else-if="object.valtype === 1"
								type="checkbox"
								:checked="object.baseval === true"
								.indeterminate="object.baseval === null"
								:class="{ focused: key === adminStore.settingsSortBy }"
								@change="changeValue(
									object,
									'baseval',
									$event,
									($event.target as HTMLInputElement).checked,
								)"
							/>
							<span v-else-if="object.valtype === 0" />
							<span v-else>
								<input
									type="text"
									:class="{ focused: key === adminStore.settingsSortBy }"
									:value="object.baseval"
									@change="changeValue(object, 'baseval', $event)"
								/>
							</span>
						</div>
						<div v-else-if="key === 'valtype'">
							<select
								:class="{ focused: key === adminStore.settingsSortBy }"
								:value="object.valtype"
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
						<div
							v-else-if="key === 'enumid'"
							class="table-item__enumid"
						>
							<select
								v-if="Object.keys(adminStore.settings.enums).length"
								class="fieldwidth_100"
								:class="{ focused: key === adminStore.settingsSortBy }"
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
						<div v-else-if="key === 'srt' || key === 'folderid'">
							<input
								type="number"
								:class="{ focused: key === adminStore.settingsSortBy }"
								:value="object[key]"
								@change="changeValue(object, key, $event)"
							/>
						</div>
						<div v-else-if="key === 'public'">
							<input
								type="checkbox"
								:checked="object.public"
								@change="changeValue(
									object,
									'public',
									$event,
									($event.target as HTMLInputElement).checked
								)"
							/>
						</div>
						<div v-else>
							<input
								type="text"
								:class="{ focused: key === adminStore.settingsSortBy }"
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
import { ref, Ref, computed, inject } from 'vue';
import { SettingsEnum } from '@/types/settings';
import { isValidSettingsEnum } from '@/guards';
import { SettingsEnumFields, useSettingsEnumFields } from '@/shared/settings';
import { usePointerDnD } from '@/services/dnd';
import { useMainStore } from '@/stores/main';
import { useAdminStore } from '@/stores/admin';

const mainStore = useMainStore();
const adminStore = useAdminStore();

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
	id: '6em',
	enumid: '6em',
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

// SEC DnD

const dragging = inject<Ref<boolean>>('dragging', ref(false));
const dragTargetId = inject<Ref<string | null>>('dragTargetId', ref(null));
const dragTargetContext = inject<Ref<string | null>>('dragTargetContext', ref(null));

const canAcceptDrop = (target: HTMLElement): boolean => {
	const { entityId, entityContext, entityType } = target.dataset;
	if (!entityType || !mainStore.currentDrag) return false;
	return (
		mainStore.currentDrag.context === entityContext &&
		!(mainStore.currentDrag.id === entityId && mainStore.currentDrag.type === entityType) &&
		!(mainStore.currentDrag.type === 'folder' && entityType === 'setting')
	);
};
const updateHighlights = (target: HTMLElement | null): void => {
	dragTargetId.value = null;
	if (!target || !mainStore.currentDrag) return;
	const area = target.closest('.sorting-area-onto, .sorting-area-before, .sorting-area-after');
	if (area) {
		const item = area.closest('[data-entity-id]') as HTMLElement;
		if (!item || !item.dataset.entityId || !item.dataset.entityContext) return;
		dragTargetId.value = item.dataset.entityId;
		dragTargetContext.value = item.dataset.entityContext;
		if (area.classList.contains('sorting-area-onto')) mainStore.currentDrag.position = 'onto';
		else if (area.classList.contains('sorting-area-before')) mainStore.currentDrag.position = 'before';
		else if (area.classList.contains('sorting-area-after')) mainStore.currentDrag.position = 'after';
	}
};

const noop = () => {};

const dnd = computed(() => {
	return usePointerDnD({
	    canAcceptDrop,
	    updateHighlights,
	    onDragStateChange: (value) => { dragging.value = value; },
		overrides: {
			changeFolder: adminStore.changeFolder,
			changeSettingsVocRec: adminStore.changeSettingsVocRec,
			getDict: adminStore.getDict,
			treeParams: adminStore.treeParams,
		}
	});
});
const onPointerDown = computed(() => dnd.value?.onPointerDown || noop);
const onPointerMove = computed(() => dnd.value?.onPointerMove || noop);

const onPointerUp = computed(() => {
	if (dnd.value) return dnd.value.onPointerUp;
	return (_event: PointerEvent, click?: () => void) => click?.();
});
</script>

<style lang="scss" scoped>
@use '@/assets/styles/table';
</style>
