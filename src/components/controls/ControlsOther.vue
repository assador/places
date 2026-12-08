<template>
	<div class="action-button-group">
		<button
			v-if="common.compact === 2"
			type="button"
			class="action-button"
			:title="mainStore.t.i.captions.mapCenterCoords"
			@click="e => {
				popupCenterProps.position = calculatePopupPosition(e);
				popupCenterProps.show = !popupCenterProps.show;
			}"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-cross" />
		</button>
<!--
		<button
			type="button"
			class="action-button"
			:title="mainStore.t.i.hints.centerTo"
			@click="() => { if (!centerTo()) mainStore.setMessage('Ахахаха!!!', 3); }"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-cross" />
		</button>
-->
		<button
			v-if="common.compact === 2"
			type="button"
			class="action-button"
			:title="mainStore.t.i.hints.hideCells"
			@click="hideCells"
			@contextmenu.stop.prevent="showTitle"
		>
			<span class="icon icon-expand" />
		</button>
		<PopupCenter v-if="common.compact === 2" />
	</div>
</template>

<script setup lang="ts">
import { ref, Ref, provide, inject } from 'vue';
import { PopupProps } from '@/types';
import { common } from '@/services/common';
import { useMainStore } from '@/stores/main';
import { calculatePopupPosition } from '@/shared/common';
import { showTitle } from '@/shared/ui';
import PopupCenter from '@/components/popups/PopupCenter.vue';

const mainStore = useMainStore();

const cells = inject<Ref<{
	top: boolean,
	right: boolean,
	bottom: boolean,
	left: boolean,
}>>('cells', ref({
	top: false,
	right: false,
	bottom: false,
	left: false,
}));

/*
const centerTo = (): boolean => {
	let point: Point | undefined = undefined;
	if (mainStore.currentPointId) {
		point = mainStore.getPointById(mainStore.currentPointId);
	}
	if (point) {
		mainStore.map.center = {
			latitude: point.latitude,
			longitude: point.longitude,
		};
		return true;
	}
	return false;
};
*/
const hideCells = () => {
	cells.value = {
		top: false,
		right: false,
		bottom: false,
		left: false,
	}
};
const popupCenterProps = ref<PopupProps>({
	show: false,
	position: {
		top: 'auto',
		right: 'auto',
		bottom: 'auto',
		left: 'auto',
	},
});
provide('popupCenterProps', popupCenterProps);
</script>
