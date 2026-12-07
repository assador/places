<template>
	<Popup
		class="messages"
		:show="popupCenterProps?.show ?? false"
		:position="popupCenterProps?.position ?? {
			top: 'auto', right: 'auto', bottom: 'auto', left: 'auto',
		}"
		:closeOnClick="false"
		@update:show="e => { if (popupCenterProps?.show) popupCenterProps.show = e; }"
	>
		<template #popupSlot>
			<CenterCoordinates />
		</template>
	</Popup>
</template>

<script setup lang="ts">
import { Ref, inject } from 'vue';
import { PopupProps } from '@/types';
import CenterCoordinates from '@/components/helpers/CenterCoordinates.vue';
import Popup from '@/components/popups/Popup.vue';

const popupCenterProps = inject<Ref<PopupProps>>('popupCenterProps');
</script>
