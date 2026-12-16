import { ref } from 'vue';
import { useMainStore } from '@/stores/main';

const LOOP_INTERVAL = 1000;

class SessionService {
	private store: ReturnType<typeof useMainStore> | null = null;
	private timedOut = ref(false);
	private idleIntervalId: number | null = null;
	private lastActivity = 0;

	activate(): void {
		if (this.idleIntervalId !== null) return;
		this.lastActivity = Date.now();
		this.timedOut.value = false;
		this.store = useMainStore();
		this.startIdleLoop();
	}

	deactivate(): void {
		this.stopIdleLoop();
		this.lastActivity = 0;
		this.store = null;
	}

	onActivity(): void {
		this.lastActivity = Date.now();
	}

	get isTimedOut(): boolean {
		return this.timedOut.value;
	}

	private startIdleLoop(): void {
		if (this.idleIntervalId !== null) return;
		this.idleIntervalId = window.setInterval(
			() => this.checkIdleTime(),
			LOOP_INTERVAL,
		);
		this.checkIdleTime();
	}

	private stopIdleLoop(): void {
		if (this.idleIntervalId !== null) {
			clearInterval(this.idleIntervalId);
			this.idleIntervalId = null;
		}
	}

	private checkIdleTime(): void {
		if (!this.store || this.idleIntervalId === null) return;
		const t = this.store.getSessionInactivityTimeout;
		if (t === 0) return;
		if (Date.now() - this.lastActivity >= t * 60_000) {
			this.timedOut.value = true;
			this.deactivate();
		}
	}
}

export const session = new SessionService();
