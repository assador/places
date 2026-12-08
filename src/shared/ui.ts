import type { Ref } from 'vue';
import { coords2string } from '@/shared/converters';
import { useMainStore } from '@/stores/main';

export const copyCoordsOrLink = async ({ context, copied, lat, lon, alt }: {
	context: 'coords' | 'link';
	copied: Ref<boolean>;
	lat: number;
	lon: number;
	alt?: number;
}) => {
	if (copied.value) return;
	let text: string;
	if (context === 'coords') {
		text = `${lat}\n${lon}\n${coords2string([lat, lon])}`;
		if (alt !== undefined) text += `\n${alt}`;
	} else {
		const url = new URL('/to', window.location.origin);
		url.searchParams.set('lat', String(lat));
		url.searchParams.set('lon', String(lon));
		if (alt !== undefined) url.searchParams.set('alt', String(alt));
		text = url.href;
	}
	await navigator.clipboard.writeText(text);
	copied.value = true;
	setTimeout(() => (copied.value = false), 2000);
};
export const showTitle = (e: Event) => {
	const target = e.currentTarget;
	if (!(target instanceof HTMLElement)) return;
	if (!target.hasAttribute('title')) return;
	const mainStore = useMainStore();
	mainStore.setMessage(target.title, 3);
}
