<template>
	<button
		type="button"
		:class="{ 'action-button': props.compact }"
		:title="mainStore.t.i.captions.mapCenterCoords"
		@pointerdown.stop
		@pointerup.stop="e => {
			popupCenter.position = calculatePopupPosition(e);
			popupCenter.show = !popupCenter.show;
		}"
	>
		<span v-if="!props.compact">{{ mainStore.t.i.captions.center }}</span>
		<span v-else class="icon icon-cross" />
	</button>
	<Popup
		class="messages"
		:show="popupCenter.show"
		:position="popupCenter.position"
		:closeOnClick="false"
		@update:show="popupCenter.show = $event"
	>
		<template #popupSlot>
			<CenterCoordinates />
		</template>
	</Popup>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { PopupProps } from '@/types';
import { calculatePopupPosition } from '@/shared/common';
import { useMainStore } from '@/stores/main';
import CenterCoordinates from '@/components/helpers/CenterCoordinates.vue';
import Popup from '@/components/popups/Popup.vue';

const props = withDefaults(defineProps<{
	compact?: boolean,
}>(), {
	compact: false,
});

const mainStore = useMainStore();

const popupCenter = ref<PopupProps>({
	show: false,
	position: {
		top: 'auto',
		right: 'auto',
		bottom: 'auto',
		left: 'auto',
	},
});
</script>
