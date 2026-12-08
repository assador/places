<template>
	<div class="action-button-group">
		<button
			type="button"
			id="actions-places"
			class="action-button"
			:class="{ 'button-pressed': mainStore.placesShow.show }"
			:title="mainStore.t.i.captions.places"
			accesskey="p"
			@click="() => mainStore.placesShow.show = !mainStore.placesShow.show"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-geomark-1" />
			<span>{{ mainStore.t.i.buttons.places }}</span>
		</button>
		<button
			type="button"
			id="actions-routes"
			class="action-button"
			:class="{ 'button-pressed': mainStore.routesShow.show }"
			:title="mainStore.t.i.captions.routes"
			accesskey="t"
			@click="() => mainStore.routesShow.show = !mainStore.routesShow.show"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-route" />
			<span>{{ mainStore.t.i.buttons.routes }}</span>
		</button>
		<button
			type="button"
			id="actions-points"
			class="action-button"
			:class="{ 'button-pressed': mainStore.tempsShow.show }"
			:title="mainStore.t.i.buttons.pointsTemporary"
			accesskey="t"
			@click="() => mainStore.tempsShow.show = !mainStore.tempsShow.show"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-geomark-3" />
			<span>{{ mainStore.t.i.buttons.points }}</span>
		</button>
		<button
			type="button"
			id="actions-range"
			class="action-button actions-button_bigger"
			:class="{ 'button-pressed': mainStore.rangeShow }"
			:title="mainStore.t.i.buttons.range"
			accesskey="r"
			@click="() => {
				mainStore.rangeShow = !mainStore.rangeShow;
				mainStore.rangeShow
					? mainStore.showInRange(mainStore.range)
					: mainStore.showInRange(null)
			}"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-compas" />
			<span>{{ mainStore.t.i.buttons.range }}</span>
		</button>
		<button
			type="button"
			id="actions-edit-folders"
			class="action-button"
			:class="{ 'button-pressed': common.folderEditability }"
			:title="mainStore.t.i.hints.editFolders"
			accesskey="c"
			@click="common.toggleFolderEditability"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-empty icon-empty-small">A|</span>
			<span>{{ mainStore.t.i.buttons.editFolders }}</span>
		</button>
	</div>
</template>

<script setup lang="ts">
import { common } from '@/services/common';
import { showTitle } from '@/shared/ui';
import { useMainStore } from '@/stores/main';

const mainStore = useMainStore();
</script>
