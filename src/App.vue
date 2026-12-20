<template>
	<div
		ref="container"
		id="container"
		:class="[
			`app-container`,
			`colortheme-${mainStore.colorTheme}`,
		]"
	>
		<div id="popup-root" />
		<PopupConfirm />
		<Popup
			v-if="isMounted"
			:show="mainStore.busy"
			:position="popupBusy.position"
			:closeButton="false"
			:closeOnClick="false"
		>
			<template #popupSlot>
				<div class="spinner icon icon-eye-open-circled" />
			</template>
		</Popup>
		<router-view />
	</div>
</template>

<script setup lang="ts">
import { ref, provide, onMounted, onUnmounted, watch } from 'vue'
import { PopupProps } from '@/types';
import { session } from '@/services/session';
import { logout } from '@/services/auth';
import { useMainStore } from '@/stores/main';
import { useRouter } from 'vue-router';
import { usePWAInstall } from '@/shared/usepwainstall';

import PopupConfirm from '@/components/popups/PopupConfirm.vue';
import Popup from '@/components/popups/Popup.vue';

const pwa = usePWAInstall();
provide('pwa', pwa);

const mainStore = useMainStore();
const router = useRouter();

const popupBusy = ref<PopupProps>({
	show: false,
	position: {
		top: '0',
		right: '0',
		bottom: '0',
		left: '0',
	},
});
const isMounted = ref(false);
let stopWatchingActions: (() => void) | null = null;

onMounted(() => {
	isMounted.value = true;
	mainStore.restoreObjectsAsLinks();
	if (mainStore.ready) session.activate();
	stopWatchingActions = mainStore.$onAction((): void => {
		session.onActivity();
	});
});

onUnmounted(() => {
	stopWatchingActions?.();
});

watch(
	() => session.isTimedOut,
	(isTimedOut) => {
		if (isTimedOut) logout(router, true);
	},
);
</script>

<style lang="scss">
@use '@/assets/styles/style.scss';
@use '@/assets/styles/layout.scss';
</style>
