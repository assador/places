<template>
	<Popup
		v-if="object && common.popupEntityMenu"
		:show="common.popupEntityMenu.show"
		:position="common.popupEntityMenu.position"
		:closeOnClick="false"
		class="tree-item-popup messages"
		@update:show="handlePopupUpdate"
	>
		<template #popupSlot>
			<h2
				v-if="hasProperty(object, 'name')"
				class="menu-link message border_1"
			>
				{{ object.name }}
			</h2>
			<button
				v-if="
					context !== 'settings' && context !== 'settingsvoc' && (
						object.type === 'folder' ||
						object.type === 'place' ||
						object.type === 'route'
					)
				"
				type="button"
				class="link menu-link message border_1"
				@pointerdown.stop
				@pointerup.stop
				@click.stop="mainStore.showHideGeomarks({
					object: object,
					show: Number(isPlace(object)
						? !object.geomark
						: !object.geomarks
					),
				})"
			>
				<span
					class="icon"
					:class="`icon-geomark-${isPlace(object)
						? Number(object.geomark)
						: object.geomarks
					}-circled`"
				/>
				{{ `${
					(isPlace(object)
						? !object.geomark
						: !object.geomarks
					)
						? mainStore.t.i.hints.show
						: mainStore.t.i.hints.hide
				} ${mainStore.t.i.hints.onMap}` }}
			</button>
			<button
				v-if="object.type === 'place' || object.type === 'route'"
				class="link menu-link message border_1"
				@pointerdown.stop
				@pointerup.stop
				@click.stop="if (isFileInput(inputUploadFiles)) { inputUploadFiles.click(); }"
			>
				<span class="icon icon-plus-circled" />
				{{ mainStore.t.i.buttons.addPhotos }}
				<input
					ref="inputUploadFiles"
					type="file"
					name="files"
					accept="image/*"
					capture="environment"
					multiple
					class="images-add__input"
					@change="addImages(object, $event.target as HTMLInputElement)"
				/>
			</button>
			<button
				class="link menu-link message border_1"
				:title="object.type !== 'folder' ? (
					mainStore.t.i.hints[
						object.type === 'place' ? 'addPlace' :
						object.type === 'route' ? 'addRoute' :
						object.type === 'settingsenum' ? 'addEnum' :
						object.type === 'settingsoption' ? 'addOption' :
						'addSetting'
					] + ' ' +
					mainStore.t.i.hints.addNext
				) : undefined"
				@pointerdown.stop
				@pointerup.stop
				@click.stop="() => {
					if (!object) return;
					if (object.type === 'place') {
						mainStore.upsertPlaceFollowing(object, {
							props: {
								latitude: mainStore.center.latitude,
								longitude: mainStore.center.longitude,
							},
						});
					} else if (object.type === 'route') {
						mainStore.upsertRouteFollowing(object);
					} else if (object.type === 'settingsenum') {
						adminStore.upsertSettingsEnumFollowing(object);
					} else if (object.type === 'settingsoption') {
						adminStore.upsertSettingsOptionFollowing(object);
					} else if (object.type === 'settingsvocrec') {
						adminStore.upsertSettingsVocRecFollowing(object);
					} else if (object.type === 'folder' && context === 'places') {
						mainStore.upsertPlace({
							props: {
								latitude: mainStore.center.latitude,
								longitude: mainStore.center.longitude,
								folderid: object.id,
							},
						});
					} else if (object.type === 'folder' && context === 'routes') {
						mainStore.upsertRoute({ props: { folderid: object.id } });
					} else if (object.type === 'folder' && context === 'settingsvoc') {
						adminStore.upsertSettingsVocRec({ props: { folderid: object.id } });
					}
					if (context === 'places') focusCurrent(currentPlaceNameInputRef);
					else if (context === 'routes') focusCurrent(currentRouteNameInputRef);
					show = false;
				}"
			>
				<span class="icon icon-plus-circled" />
				{{ mainStore.t.i.hints[
					context === 'places' ? 'addPlace' :
					context === 'routes' ? 'addRoute' :
					context === 'settings' || context === 'settingsvoc' ? (
						object.type === 'settingsenum' ? 'addEnum' :
						object.type === 'settingsoption' ? 'addOption' :
						'addSetting'
					) : 'addSetting'
				] }}
			</button>
			<button
				v-if="object.type === 'settingsenum'"
				class="link menu-link message border_1"
				:title="mainStore.t.i.hints.addOption"
				@pointerdown.stop
				@pointerup.stop
				@click.stop="() => {
					if (!object) return;
					adminStore.upsertSettingsOption({ props: { enumid: object.id } });
					show = false;
				}"
			>
				<span class="icon icon-plus-circled" />
				{{ mainStore.t.i.hints.addOption }}
			</button>
			<button
				v-if="
					context === 'places' ||
					object.type === 'route' && mainStore.currentRoute?.points.length
				"
				class="link menu-link message border_1"
				:title="
					(mainStore.t.i.hints[context === 'places' ? 'addPlace' : 'addPoint']) + ' ' +
					mainStore.t.i.hints.usingGeoLocation +
					(context === 'places' ? ` ${mainStore.t.i.hints.addNext}` : '')
				"
				@pointerdown.stop
				@pointerup.stop
				@click.stop="async () => {
					if (!object) return;
					const loc = await geoLocation.getLocation();
					if (object.type === 'place') {
						mainStore.upsertPlaceFollowing(object, {
							props: {
								latitude: loc.latitude,
								longitude: loc.longitude,
							},
						});
					} else if (object.type === 'route') {
						mainStore.upsertPoint({
							where: mainStore.points,
							whom: object,
							props: {
								latitude: loc.latitude,
								longitude: loc.longitude,
							},
						});
					} else if (object.type === 'folder' && context === 'places') {
						mainStore.upsertPlace({
							props: {
								folderid: object.id,
								latitude: loc.latitude,
								longitude: loc.longitude,
							},
						});
					}
					if (context === 'places') focusCurrent(currentPlaceNameInputRef);
					else focusCurrent(currentRouteNameInputRef);
					show = false;
				}"
			>
				<span class="icon icon-plus-net" />
				{{ mainStore.t.i.hints[context === 'places' ? 'addPlace' : 'addPoint'] }}
				{{ mainStore.t.i.hints.usingGeoLocation }}
			</button>
			<button
				v-if="object.type === 'folder'"
				class="link menu-link message border_1"
				:title="mainStore.t.i.hints.addFolderIn"
				@pointerdown.stop
				@pointerup.stop
				@click.stop="() => {
					if (!object) return;
					if (context !== 'settingsvoc') {
						router.push({
							name: 'HomeFolder',
							query: {
								parent: object.id,
								context: (object as Folder).context,
							},
						});
					} else {
						adminStore.upsertFolder({
							props: {
								parent: object.id,
								context: context,
							},
						});
					}
					show = false;
				}"
			>
				<span class="icon icon-plus-circled-folder" />
				{{ mainStore.t.i.hints.addFolder }}
			</button>
			<button
				v-if="object.type !== 'folder' || !object.virtual"
				class="link menu-link message border_1"
				@pointerdown.stop
				@pointerup.stop
				@click.stop="() => {
					if (!object) return;
					if (context !== 'settingsvoc' && object.type !== 'settingsvocrec') {
						if (object.type === 'folder') {
							router.push({
								name: 'HomeDeleteFolder',
								params: {
									id: object.id,
									type: (object as Folder).context,
								},
							});
							show = false;
						} else if (object.type === 'place' || object.type === 'route') {
							mainStore.deleteEntities({
								[object.id]: object,
							})
						}
					} else if (
						typeof object.id === 'string' && (
							object.type === 'settingsenum' ||
							object.type === 'settingsoption' ||
							object.type === 'settingsvocrec'
						)
					) {
						if (!object.deleted) {
							adminStore.deleteInSettings({ [object.id]: object });
						} else {
							adminStore.restoreInSettings({ [object.id]: object });
						}
					} else if (
						typeof object.id === 'string' &&
						object.type === 'folder'
					) {
						const all = adminStore.prepareGroupDelete(object.id, 'delete');
						if (!object.deleted) adminStore.deleteInSettings(all);
						else adminStore.restoreInSettings(all);
					}
					show = false;
				}"
			>
				<span :class="`icon icon-cross-45-circled${
					object.type === 'folder' ? '-folder' : ''
				}`" />
				{{
					mainStore.t.i.buttons[
						object.type === 'place' ? 'deletePlace' :
						object.type === 'route' ? 'deleteRoute' :
						object.type === 'settingsenum' ? (
							!object.deleted ? 'deleteEnum' : 'restoreEnum'
						) :
						object.type === 'settingsoption' ? (
							!object.deleted ? 'deleteOption' : 'restoreOption'
						) :
						object.type === 'settingsvocrec' ? (
							!object.deleted ? 'deleteSetting' : 'restoreSetting'
						) :
						object.type === 'folder' && object.deleted
							? 'restoreFolder' :'deleteFolder'
					]
				}}
			</button>
			<button
				v-if="
					object.type === 'place' && (
						mainStore.mode === 'measure' ||
						mainStore.mode === 'routes' && mainStore.currentRouteId
					)
				"
				class="link menu-link message border_1"
				@pointerdown.stop
				@pointerup.stop
				@click.stop="() => {
					const point = isPlace(object) ? mainStore.getPointById(object.pointid) : undefined;
					if (!point) return;
					if (mainStore.mode === 'measure') {
						mainStore.addPointToPoints({
							point: point,
							entity: mainStore.measure,
						});
					} else if (mainStore.mode === 'routes') {
						const route = mainStore.currentRoute;
						if (!route) return;
						mainStore.addPointToPoints({
							point: point,
							entity: route,
						});
					}
				}"
			>
				<span class="icon icon-plus-circled" />
				{{ mainStore.t.i.buttons[mainStore.mode === 'measure'
					? 'addPlacePointToMeasure'
					: 'addPlacePointToRoute'
				] }}
			</button>
		</template>
	</Popup>
</template>

<script setup lang="ts">
import { ref, Ref, computed, inject } from 'vue';
import { useMainStore } from '@/stores/main';
import { useAdminStore } from '@/stores/admin';
import { useRouter } from 'vue-router';
import { Folder } from '@/types';
import { isPlace, isFileInput } from '@/guards';
import { hasProperty } from '@/shared/common';
import { common, addImages } from '@/services/common';
import { useGeolocation } from '@/services/geolocation';
import Popup from '@/components/popups/Popup.vue';

const mainStore = useMainStore();
const adminStore = useAdminStore();
const router = useRouter();
const geoLocation = useGeolocation();

const focusCurrent = inject<(input: HTMLElement | null) => Promise<void>>('focusCurrent', async () => {});
const currentPlaceNameInputRef = inject<Ref<HTMLInputElement | null>>('currentPlaceNameInputRef', ref(null));
const currentRouteNameInputRef = inject<Ref<HTMLInputElement | null>>('currentRouteNameInputRef', ref(null));

const object = computed({
	get: () => common.popupEntityMenu?.object,
	set: (val) => common.updateEntityMenu({ object: val }),
});
const context = computed({
	get: () => common.popupEntityMenu?.context,
	set: (val) => common.updateEntityMenu({ context: val }),
});
const show = computed({
	get: () => common.popupEntityMenu?.show,
	set: (val) => common.updateEntityMenu({ show: val }),
});

const inputUploadFiles = ref<HTMLInputElement | null>(null);

const handlePopupUpdate = (show: boolean): void => {
	if (common.popupEntityMenu) common.popupEntityMenu.show = show;
};
</script>

<style lang="scss">
.popup.tree-item-popup {
	padding: 38px 12px 0 12px;
	* {
		user-select: none;
	}
	.popup-content .menu-link {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 8px;
		padding-right: 12px; padding-left: 12px;
		cursor: pointer;
		&:is(h2) {
			margin: -30px 0 0 0;
			padding-right: 40px;
			max-width: 10em;
			cursor: default;
		}
		.icon {
			width: 14px;
			height: 14px;
			&::before {
				display: flex;
				align-items: center;
				justify-content: center;
				line-height: 0;
			}
		}
	}
	.images-add__input {
		display: none;
	}
}
</style>
