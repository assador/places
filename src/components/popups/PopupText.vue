<template>
	<transition name="fade">
		<div
			v-if="show"
			ref="popupRef"
			class="popup"
		>
			<About v-if="props.what === 'about'" />
			<button
				type="button"
				class="link close"
				@click.prevent="close"
			>
				×
			</button>
			<button
				type="button"
				class="link up"
				@click.prevent="scrollToTop"
			>
				^
			</button>
		</div>
	</transition>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import About from '@/components/About.vue';

const props = withDefaults(defineProps<{ what?: string }>(), {
	what: 'about',
});

const show = ref(false);
const popupRef = ref<HTMLElement | null>(null);

const router = useRouter();
const route = useRoute();

watch(() => props.what, () => {
	show.value = (props.what === '' ? false : true);
});
const close = (): void => {
	router.replace(route.matched[route.matched.length - 2].path);
};
const keyup = (event: KeyboardEvent): void => {
	if (event.key === 'Escape') close();
};
const scrollToTop = (): void => {
	if (popupRef.value) {
		const container = popupRef.value.querySelector('.readable');
		if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
	}
};

onMounted(() => {
	document.addEventListener('keyup', keyup, false);
	window.setTimeout(() => {
		show.value = (props.what === '' ? false : true);
	}, 1);
});
onUnmounted(() => {
	document.removeEventListener('keyup', keyup);
});
</script>
