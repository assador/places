<template>
	<button
		type="button"
		class="link copy-center-coordinates"
		@click.stop="copyCoords"
	>
		{{ mainStore.t.i.text[copied ? 'copied' : 'copy'] }}
	</button>
	<div class="center-coordinates">
		<div class="center-coordinates__lat">
			<input
				v-model.number.trim="mainStore.map.center.latitude"
				type="text"
				:title="mainStore.t.i.captions.latitude"
			/>
			<span>°N</span>
		</div>
		<div class="center-coordinates__lon">
			<input
				v-model.number.trim="mainStore.map.center.longitude"
				type="text"
				:title="mainStore.t.i.captions.longitude"
			/>
			<span>°E</span>
		</div>
		<div class="center-coordinates__dms">
			<input
				type="text"
				:title="mainStore.t.i.captions.coordsMinSec"
				:value="currentCoords"
				@change="onChangeCoords"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { coords2string, string2coords } from '@/shared/converters';
import { useMainStore } from '@/stores/main';

const mainStore = useMainStore();

const currentCoords = computed(() => {
	return coords2string([
		mainStore.map.center.latitude,
		mainStore.map.center.longitude,
	]);
});
const onChangeCoords = (e: Event) => {
	const coords = string2coords((e.currentTarget as HTMLInputElement).value.trim());
	if (!coords) return;
	mainStore.map.center.latitude = coords[0];
	mainStore.map.center.longitude = coords[1];
};
const copied = ref(false);
const copyCoords = async () => {
	if (copied.value) return;
	const lat = mainStore.map.center.latitude;
	const lon = mainStore.map.center.longitude;
	await navigator.clipboard.writeText(
		`${lat}\n${lon}\n${coords2string([lat, lon])}`
	);
	copied.value = true;
	setTimeout(() => copied.value = false, 2000);
};
</script>

<style lang="scss">
.copy-center-coordinates {
	position: absolute;
	top: 6px; left: 10px;
}
.center-coordinates {
	display: grid;
	grid-template-areas:
		"lat   lon"
		"dms   dms"
	;
	gap: 12px 8px;
	padding: 20px;
	&__lat {
		grid-area: lat;
	}
	&__lon {
		grid-area: lon;
	}
	&__dms {
		grid-area: dms;
		input {
			width: 100%;
		}
	}
}
</style>
