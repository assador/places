import api from '@/api';
import { ping } from '@/services/ping';
import { buffer } from '@/services/buffer';
import { confirm } from '@/services/confirm';
import { ennobleError } from '@/shared/response';
import { useMainStore } from '@/stores/main';
import type { Router } from 'vue-router';

export const loginRoutine = async (
	login: string,
	password: string,
): Promise<{
	userid: string,
	sessionid: string,
}> =>
	api.post('login.php', { login, password })
;
export const logoutRoutine = async (
	userid: string | null,
	sessionid: string | null,
): Promise<void> =>
	api.post('logout.php', { userid, sessionid })
;

const endSession = (): {
	userid: string | null,
	sessionid: string | null,
} => {
	const userid = localStorage.getItem('places-useruuid');
	const sessionid = localStorage.getItem('places-session');
	ping.destroy();
	useMainStore().$resetToDefault();
	localStorage.removeItem('places-useruuid');
	localStorage.removeItem('places-session');
	return { userid, sessionid };
};
export const startSession = async ({
	userid,
	sessionid,
}: {
	userid: string,
	sessionid: string,
}): Promise<void> => {
	try {
		localStorage.setItem('places-useruuid', userid);
		localStorage.setItem('places-session', sessionid);
		const mainStore = useMainStore();
		await mainStore.setUser();
		await mainStore.setServerConfig();
		await mainStore.setSettingsEnums();
		await mainStore.setSettingsOptions();
		await mainStore.setSettingsUsersVoc();
		await mainStore.setSettingsUser();
		await mainStore.setEntities();
		mainStore.ready = true;
		ping.init();
		buffer.init();
	} catch (error) {
		endSession();
		throw error;
	}
};
export const killSession = async (): Promise<{
	userid: string | null,
	sessionid: string | null,
} | false> => {
	const mainStore = useMainStore();

// TODO This is temporary. Implement encrypted store in IndexedDB and authentication in offline mode.
	if (mainStore.offlineMode || !mainStore.online) {
		mainStore.setMessage(mainStore.t.i.text.offlineExit, 3);
		return false;
	}
	if (!mainStore.saved) {
		const confirmed = await confirm.open(mainStore.t.i.text.notSaved);
		if (!confirmed) return false;
	}
	return endSession();
};

export const login = async (login: string, password: string): Promise<void> => {
	await startSession(await loginRoutine(login, password));
};
export const logout = async (router: Router): Promise<void> => {
	const mainStore = useMainStore();
	try {
		const response = await killSession();
		if (response) {
			router.push({ name: 'Auth' });
			await logoutRoutine(response.userid, response.sessionid);
		}
	} catch (error) {
		mainStore.setMessage(ennobleError(error));
	}
};
