<template>
	<div
		v-html="html"
		ref="root"
		class="popup-text about readable"
		@click="onClick"
	/>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useMainStore } from '@/stores/main';

const mainStore = useMainStore();

const loaders = import.meta.glob<string>('/src/generated/manual/*.html', {
	query: '?raw',
	import: 'default',
});
const pick = (lang: string) =>
	loaders[`/src/generated/manual/${lang}.html`]
	?? loaders['/src/generated/manual/en.html']
;
const root = ref<HTMLElement | null>(null);
const html = ref('');

watch(() => mainStore.lang, async (lang) => {
	html.value = await pick(lang)();
}, { immediate: true });

function onClick(e: PointerEvent) {
	const a = (e.target as HTMLElement).closest('a[href^="#"]');
	if (!a) return;
	e.preventDefault();
	const id = decodeURIComponent(a.getAttribute('href')!.slice(1));
	root.value?.querySelector(`[id="${id}"]`)?.scrollIntoView({ behavior: 'smooth' });
}
</script>
