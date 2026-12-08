<template>
	<div class="action-button-group">
		<button
			type="button"
			id="mode-normal"
			class="action-button"
			:class="{ 'button-pressed': mainStore.mode === 'normal' }"
			:title="mainStore.t.i.captions.modeNormal"
			accesskey="m"
			@click="mainStore.changeMode('normal')"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-geomark-1" />
			<span>{{ mainStore.t.i.buttons.normal }}</span>
		</button>
		<button
			type="button"
			id="mode-routes"
			class="action-button"
			:class="{ 'button-pressed': mainStore.mode === 'routes' }"
			:title="mainStore.t.i.captions.modeRoutes"
			accesskey="m"
			@click="mainStore.changeMode('routes')"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-route" />
			<span>{{ mainStore.t.i.buttons.routes }}</span>
		</button>
		<button
			type="button"
			id="mode-measure"
			class="action-button"
			:class="{ 'button-pressed': mainStore.mode === 'measure' }"
			:title="mainStore.t.i.captions.modeMeasure"
			accesskey="m"
			@click="mainStore.changeMode('measure')"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-ruler" />
			<span>{{ mainStore.t.i.buttons.measure }}</span>
		</button>
	</div>
</template>

<script setup lang="ts">
import { showTitle } from '@/shared/ui';
import { useMainStore } from '@/stores/main';

const mainStore = useMainStore();
</script>
