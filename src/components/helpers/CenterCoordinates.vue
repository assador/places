<template>
	<button
		type="button"
		class="link copy-center-coordinates"
		@click.stop="copy('coords')"
	>
		{{ mainStore.t.i.text[copied.coords.value ? 'copied' : 'copyCoords'] }}
	</button>
	<button
		type="button"
		class="link copy-center-link"
		@click.stop="copy('link')"
	>
		{{ mainStore.t.i.text[copied.link.value ? 'copied' : 'copyLink'] }}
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
import { copyCoordsOrLink } from '@/shared/ui';
import { useMainStore } from '@/stores/main';

const mainStore = useMainStore();

const copied = {
	coords: ref(false),
	link: ref(false),
};
const copy = (context: 'coords' | 'link') => {
	copyCoordsOrLink({
		context,
		copied: copied[context],
		lat: mainStore.map.center.latitude,
		lon: mainStore.map.center.longitude,
	});
};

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
</script>

<style lang="scss">
.copy-center-coordinates, .copy-center-link {
	position: absolute;
	left: 10px;
}
.copy-center-coordinates {
	top: 6px;
}
.copy-center-link {
	top: calc(6px + 1lh);
}
.center-coordinates {
	display: grid;
	grid-template-areas:
		"lat   lon"
		"dms   dms"
	;
	gap: 12px 8px;
	margin-top: 10px;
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
