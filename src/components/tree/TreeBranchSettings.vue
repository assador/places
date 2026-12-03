<template>
	<li
		:id="
			(instanceid === 'popupexporttree' ? 'to-export-' : '') +
			'tree-menu-folder-' + folder.id
		"
		:srt="folder.srt"
		:title="mainStore.t.s.desc[folder.description as DictionaryDescKey]"
		class="folder"
		:class="{
			'folder_open': folder.open,
			'folder_closed': !folder.open,
			'unparented': !folder.parent,
		}"
	>
		<div
			:id="folder.virtual && folder.context === 'settings'
				? 'settings-header'
				: undefined
			"
			class="folder-subs"
			:class="{
				'folder_editable': common.folderEditability,
				'folder-subs-to-export': folder.virtual && instanceid === 'popupexporttree',
			}"
		>
			<div
				v-if="common.folderEditability"
				class="icon icon-triangle"
				:class="folder.open ? 'icon-triangle_down' : 'icon-triangle_right'"
				@click.stop="mainStore.folderOpenClose({ folder })"
			/>
			<label
				v-if="instanceid === 'popupexporttree'"
				class="tree-item-checkbox-container"
			>
				<input
					:id="'to-export-tree-menu-folder-checkbox-' + folder.id"
					name="folderCheckbox"
					type="checkbox"
					class="tree-item-checkbox"
					:checked="common.foldersCheckedIds.has(folder.id ?? 'null')"
					@change="e => selectFolderToExport(
						folder.id,
						(e.currentTarget as HTMLInputElement).checked,
					)"
				/>
			</label>
			<div
				v-if="common.folderEditability"
				:id="
					(instanceid === 'popupexporttree' ? 'to-export-' : '') +
					'tree-menu-folder-link-' + folder.id
				"
				class="tree-folder__content"
			>
				<input
					:value="mainStore.t.s.name[folder.name as DictionaryNameKey]"
					:placeholder="mainStore.t.i.captions.name"
					class="tree-folder__name fieldwidth_100"
					@change="e => {
						if (!props.editable) return;
						mainStore.changeFolder({
							entity: folder,
							change: { name: (e.currentTarget as HTMLInputElement).value },
						});
					}"
					@click.stop.prevent
				/>
				<textarea
					:value="mainStore.t.s.desc[folder.description as DictionaryDescKey]"
					rows="2"
					:placeholder="mainStore.t.i.captions.description"
					class="tree-folder__description fieldwidth_100"
					@change="e => {
						if (!props.editable) return;
						mainStore.changeFolder({
							entity: folder,
							change: { description: (e.currentTarget as HTMLInputElement).value },
						});
					}"
					@click.stop.prevent
				/>
			</div>

<!-- SEC Folder -->

			<div
				v-if="!common.folderEditability"
				class="tree-folder"
			    @click.stop="mainStore.folderOpenClose({ folder })"
				@contextmenu.stop.prevent="e => common.toggleEntityMenuPopup(
					e,
					folder.id ? folders[folder.id] : mainStore.trees[folder.context],
					props.what,
				)"
			>
				<div
					:id="
						(instanceid === 'popupexporttree' ? 'to-export-' : '') +
						'tree-menu-folder-link-' + folder.id
					"
					class="tree-folder__content"
				>
					<div
						class="icon icon-triangle"
						:class="folder.open ? 'icon-triangle_down' : 'icon-triangle_right'"
					/>
					<h2
						v-if="folder.virtual"
						class="color-01"
					>
						{{ mainStore.t.i.captions[folder.context] }}
					</h2>
					<div v-else>
						{{
							mainStore.t.s.name[folder.name as DictionaryNameKey] ||
							folder.name ||
							folder.description ||
							mainStore.t.i.captions.folder
						}}
					</div>
				</div>
			</div>
		</div>
		<div class="folder-subfolders">
			<ul
				v-if="folder.children && Object.keys(folder.children).length"
				class="margin_bottom_0"
			>
				<TreeSubfolder
					v-for="(child, index) in folder.children"
					:key="`${index}-${child.id}`"
					:instanceid="instanceid"
					:editable="props.editable"
					:what="props.what"
					:folder="child"
					:parent="folder"
				/>
			</ul>
		</div>
		<div
			:id="
				(instanceid === 'popupexporttree' ? 'to-export-folder-' : '') +
				folder.id
			"
			class="folder-items"
			:class="{
				'folder_open': folder.open,
				'folder_closed': !folder.open,
				'unparented': !folder.id,
			}"
		>

<!-- SEC Setting -->

			<template
				v-for="object in entities"
				:key="object.id"
			>
				<label
					:id="'setting-' + object.id"
					:type="object.type"
					:srt="object.srt"
					:title="mainStore.t.s.name[object.name as DictionaryNameKey]"
					class="tree-item"
					@click.stop.prevent
				>
					<div
						v-if="instanceid === 'popupexporttree'"
						class="tree-item-checkbox-container"
					>
						<input
							:id="'to-export-setting-checkbox-' + object.id"
							name="settingCheckbox"
							type="checkbox"
							class="to-export-setting-checkbox tree-item-checkbox"
							:checked="mainStore.selectedToExport[props.what].includes(object.id)"
							@change="e => mainStore.selectToExport(
								props.what,
								object.id,
								(e.currentTarget as HTMLInputElement).checked,
							)"
							@click.stop
						/>
					</div>
					<div
						class="tree-item__content"
						:class="{ placeholder: !object.name }"
					>
						<div class="tree-item__name">
							{{
								mainStore.t.s.name[object.name as DictionaryNameKey] ||
								object.name ||
								mainStore.t.i.captions.untitled
							}}
						</div>
						<div class="tree-item__control">
							<button
								v-if="
									object.folderid !== null &&
									mainStore.settings.groups[object.folderid].name?.startsWith('keybindings')
								"
								type="button"
								class="button-read"
								:class="{ 'button-pressed': reading === object.id }"
								:title="mainStore.t.i.buttons.read"
								@click="reading = object.id"
							>
								<span class="icon icon icon-triangle icon-triangle_right" />
							</button>
							<select
								v-if="object.enumid !== undefined"
								class="fieldwidth_100"
								:value="mainStore.getSettingValue(object.id)"
								@change="e => {
									mainStore.setSetting(
										object,
										(e.currentTarget as HTMLSelectElement).value,
									);
								}"
							>
								<option
									v-for="(o, i) in mainStore.getOptionsForEnumId(object.enumid)"
									:key="i"
									:value="o.val"
								>
									{{ mainStore.getOptionLabel(o) }}
								</option>
							</select>
							<input
								v-else-if="object.valtype === 1"
								type="checkbox"
								:checked="mainStore.getSettingValue(object.id) === true"
								.indeterminate="mainStore.getSettingValue(object.id) === null"
								@change="e => {
									mainStore.setSetting(
										object,
										(e.currentTarget as HTMLInputElement).checked,
									);
								}"
							/>
							<span v-else-if="object.valtype === 0" />
								<input v-else
									type="text"
									class="fieldwidth_100"
									:value="mainStore.getSettingValue(object.id)"
									@change="e => {
										mainStore.setSetting(
											object,
											(e.currentTarget as HTMLInputElement).value,
										);
									}"
								/>
						</div>
						<div
							class="tree-item__reset icon icon-undo"
							:title="mainStore.t.s.extra.resetUserSetting"
							@click.stop="mainStore.resetSettingsUser([object.id])"
						/>
					</div>
				</label>
			</template>
		</div>
	</li>
</template>

<script lang="ts">
export default {
	name: 'TreeSubfolder',
};
</script>

<script setup lang="ts">
import _ from 'lodash';
import { ref, computed, watch } from 'vue';
import { useMainStore } from '@/stores/main';
import {
	Dictionary,
	Folder,
	FolderContext,
} from '@/types';
import { SettingsVocRec } from '@/types/settings';
import { common } from '@/services/common';

interface TreeBranchProps {
	instanceid?: string | null;
	editable?: boolean;
	what: FolderContext;
	folder: Folder;
	parent: Folder | null;
}
const props = withDefaults(defineProps<TreeBranchProps>(), {
	instanceid: null,
	editable: true,
});

const mainStore = useMainStore();

type DictionaryNameKey = keyof Dictionary['s']['name'];
type DictionaryDescKey = keyof Dictionary['s']['desc'];

const reading = ref<string | null>(null);

const folders = computed((): Record<string, Folder> => {
	return mainStore.treeParams[props.what].folders;
});
const settings = computed((): SettingsVocRec[] => {
	const array: SettingsVocRec[] = [];
	const dict = mainStore.settings.usersvoc;
	for (const id in dict) {
		if (!Object.hasOwn(dict, id)) continue;
		const s = dict[id];
		if (s.folderid === props.folder.id) array.push(s);
	}
	return _.chain(array).sortBy('srt').value();
});
const entities = computed((): SettingsVocRec[] => {
	switch (props.what) {
		case 'settings':
			return settings.value;
		default:
			return [];
	}
});
const selectFolderToExport = (id: string | null, select: boolean): void => {
	const currentArray = mainStore.selectedToExport[props.what];
	const descendantsSet = mainStore.getDescendants(id, props.what);
	if (select) {
		mainStore.selectedToExport[props.what] = [
			...new Set(currentArray).union(descendantsSet),
		];
	} else {
		mainStore.selectedToExport[props.what] = [
			...new Set(currentArray).difference(descendantsSet),
		];
	}
};
watch(() => mainStore.selectedToExport[props.what], (newIds) => {
	if (props.what === 'settingsvoc') return;
	const checkedFolders = new Set<string>();
	if (newIds) {
		for (const id of newIds) {
			const directFolderId =
				props.what === 'settings'
					? mainStore[props.what].usersvoc[id]?.folderid
					: mainStore[props.what][id]?.folderid
			;
			if (directFolderId) {
				checkedFolders.add(directFolderId);
				const ancestors = mainStore.getAncestors(directFolderId, props.what);
				for (const ancestorId of ancestors) {
					checkedFolders.add(ancestorId);
				}
			}
		}
	}
	common.foldersCheckedIds = checkedFolders;
}, { deep: true, immediate: true });
</script>

<style lang="scss" scoped>
ul {
	padding-left: 0;
}
.folder {
	display: flex;
	flex-direction: column;
	position: relative;
	padding-left: 16px;
	&::before {
		display: none;
	}
	& > .folder-subs {
		display: flex;
		z-index: 20;
	}
	&.unparented {
		padding: 0;
	} // So poetic and sad!
	&.folder_open:is(
		.points,
		#tree-menu-folder-null
	) > .folder-subs:has(~ .folder-subfolders *),
	#settings-header:has(~ .folder-items:not(:empty)) {
		margin-bottom: 12px;
	}
	&.folder-root {
		> .folder-subfolders > * > .folder {
			padding: 0;
		}
	}
	&_editable {
		display: grid !important;
		grid-template-columns: auto 1fr;
		align-items: start !important;
		margin: 6px 0;
		.control-buttons {
			flex: 0 1 auto;
			flex-flow: column wrap;
		}
		.tree-folder {
			margin: 0 -8px 8px -1px;
			&__content {
				display: flex;
				flex-direction: column;
				gap: 8px;
			}
			input, textarea {
				display: block;
			}
		}
		.icon-triangle {
			margin-top: 6px;
			cursor: pointer;
		}
		input, textarea {
			min-width: 0;
		}
		&#settings-header {
			grid-template-columns: auto 1fr auto;
		}
	}
	.folder-distances {
		margin-top: -6px;
		align-self: end;
		text-align: right;
	}
}
.folder_closed {
	> .folder-subfolders {
		display: none;
	}
	> .folder-items {
		display: none !important;
	}
}
.folder_open {
	> .folder-subfolders {
		display: block;
	}
	&::before {
		content: '';
		display: block;
		position: absolute;
		top: 1.5em; bottom: 2px; left: 0;
		width: 1px;
		margin: 0;
		float: none;
	}
}
.tree-item, .tree-folder {
	position: relative;
	gap: 8px;
	align-items: center;
	touch-action: none;
	user-select: none;
	h2 {
		line-height: 1;
	}
	&__content {
		min-height: 1lh;
	}
	&__control {
		display: flex;
		gap: 8px;
		flex-wrap: nowrap;
		align-items: baseline;
		.button-read {
			align-self: center;
			display: flex;
			align-items: center;
			justify-content: center;
			.icon::before {
				background-color: var(--color-68);
			}
		}
	}
}
.folder-items {
	display: grid !important;
	grid-template-columns: auto 1fr auto;
	padding: 6px 0;
	.tree-item, .tree-item:hover {
		box-shadow: none;
		background: none;
	}
}
.tree-item {
	grid-column: span 3;
	display: grid;
	grid-template-columns: subgrid;
	padding: 2px 8px 6px 8px;
	border-left: 1px solid var(--color-60);
	&__content {
		grid-column: span 3;
		display: grid;
		grid-template-columns: subgrid;
		gap: 8px;
		align-items: baseline;
	}
	&__name {
		text-align: right;
	}
	&__reset {
		top: 5px;
		cursor: pointer;
	}
	.tree-item-checkbox-container {
		margin-right: 8px;
	}}
.tree-folder {
	flex: 1 0 auto;
	display: flex;
	flex-flow: row nowrap;
	z-index: 0;
	cursor: pointer;
	&__content {
		display: flex;
		gap: 8px;
		align-items: baseline;
	}
}
@media (pointer: coarse) {
	.tree-folder {
		padding-top: 4px;
		padding-bottom: 4px;
	}
}
:not(:is(.folder-root)) > .folder-items:is(:not(.unparented)) {
	display: block;
	margin-left: 18px;
}
.folder-subs {
	display: flex;
	gap: 8px;
	align-items: center;
	&-to-export {
		margin-bottom: 12px;
	}
}
#settings-header {
	z-index: 10;
	&.folder-subs {
		z-index: 20;
	}
	.control-buttons {
		justify-content: end;
	}
	.tree-folder {
		grid-template-columns: 1fr auto;
		&__description {
			height: 44px;
		}
	}
}
.icon-triangle {
	flex: 0 0 10px;
	width: 10px; height: 10px;
	min-width: 0; min-height: 0;
	line-height: 0;
	&::before {
		background-color: var(--color-23);
	}
}
</style>
