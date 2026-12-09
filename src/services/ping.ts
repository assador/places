import api from '@/api';
import { ref, watch, type WatchStopHandle } from 'vue';
import { useMainStore } from '@/stores/main';

const PING_INTERVAL = 7000;
const PING_TIMEOUT = 3000;
const PING_FAILURE_TOLERANCE = 3;

class PingService {
	private store: ReturnType<typeof useMainStore> | null = null;
	private stopWatching: WatchStopHandle | null = null;
	private pingIntervalId: number | null = null;
	private isPinging = false;
	private allFailedPingsCount = ref(0);
	private curFailedPingsCount = ref(0);
	private disconnectionsCount = ref(0);
	private intervalDuration = PING_INTERVAL;
	private pingUrl = 'ping.php';

	activate(): void {
		if (this.stopWatching) return;
		this.store = useMainStore();
		this.stopWatching = watch(
			() => this.store?.offlineMode,
			(isOffline) => {
				if (isOffline) {
					this.stopPingLoop();
				} else {
					this.startPingLoop();
				}
			},
			{ immediate: true },
		);
	}

	deactivate(): void {
		this.stopWatching?.();
		this.stopWatching = null;
		this.stopPingLoop();
		this.store = null;
	}

	get allFailedPings(): number {
		return this.allFailedPingsCount.value;
	}
	get curFailedPings(): number {
		return this.curFailedPingsCount.value;
	}
	get disconnections(): number {
		return this.disconnectionsCount.value;
	}

	private async checkServer(): Promise<boolean | null> {
		if (this.isPinging) return null;
		this.isPinging = true;
		const controller = new AbortController();
		const timeoutId = setTimeout(
			() => controller.abort(),
			PING_TIMEOUT,
		);
		try {
			await api.get(this.pingUrl, {
				signal: controller.signal,
				silent: true,
				headers: {
					'Cache-Control': 'no-cache, no-store, must-revalidate',
					'Pragma': 'no-cache',
					'Expires': '0',
				},
			});
			return true;
		} catch {
			return false;
		} finally {
			clearTimeout(timeoutId);
			this.isPinging = false;
		}
	}

	private startPingLoop(): void {
		if (this.pingIntervalId !== null) return;
		this.executePing();
		this.pingIntervalId = window.setInterval(
			() => this.executePing(),
			this.intervalDuration,
		);
	}

	private stopPingLoop(): void {
		if (this.pingIntervalId !== null) {
			clearInterval(this.pingIntervalId);
			this.pingIntervalId = null;
		}
		this.curFailedPingsCount.value = 0;
	}

	private async executePing(): Promise<void> {
		if (!this.store || this.store.offlineMode) return;
		const isAlive = await this.checkServer();
		if (isAlive === null) return;
		if (!this.store || this.store.offlineMode) return;
		if (isAlive) {
			this.curFailedPingsCount.value = 0;
			if (!this.store.online) {
				this.store.online = true;
				this.store.onServerOn();
			}
		} else {
			this.allFailedPingsCount.value++;
			this.curFailedPingsCount.value++;
			if (
				this.curFailedPingsCount.value >= PING_FAILURE_TOLERANCE &&
				this.store.online
			) {
				this.disconnectionsCount.value++;
				this.store.online = false;
				this.store.onServerOut();
			}
		}
	}
}

export function createPing() {
	return new PingService();
}

export const ping = createPing();
