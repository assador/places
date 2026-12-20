import api from '@/api';
import { SettingKeyEnum } from '@/types/settings';
import { session } from '@/services/session';
import { ping } from '@/services/ping';
import { buffer } from '@/services/buffer';
import { confirm } from '@/services/confirm';
import { useMainStore } from '@/stores/main';
import type { Router } from 'vue-router';

const preserveSettings = new Set<SettingKeyEnum>();
export const preserveSetting = (key: SettingKeyEnum): void => {
	preserveSettings.add(key);
};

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

const killSession = (): {
	userid: string | null,
	sessionid: string | null,
} => {
	const userid = localStorage.getItem('places-useruuid');
	const sessionid = localStorage.getItem('places-session');
	session.deactivate();
	ping.deactivate();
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
		mainStore.applySettings([...preserveSettings]);
		await mainStore.setEntities();
		mainStore.ready = true;
		session.activate();
		ping.activate();
		buffer.init();
	} catch (error) {
	// If there's something strange in this piece of shit
	// Who you gonna call?
	// Exception!
		killSession();
		throw error;
	}
};
export const endSession = async (sure = false): Promise<{
	userid: string | null,
	sessionid: string | null,
} | false> => {
	const mainStore = useMainStore();

// TODO This is temporary. Implement encrypted store in IndexedDB and authentication in offline mode.
	if (mainStore.offlineMode || !mainStore.online) {
		mainStore.setMessage(mainStore.t.i.text.offlineExit, 3);
		return false;
	}
// TODO />

	if (!mainStore.saved && !sure) {
		const confirmed = await confirm.open(mainStore.t.i.text.notSaved);
		if (!confirmed) return false;
	}
	return killSession();
};

export const login = async (login: string, password: string): Promise<void> => {
	await startSession(await loginRoutine(login, password));
};
export const logout = async (router: Router, sure = false): Promise<void> => {
	const response = await endSession(sure);
	if (response === false) return;
	router.push({ name: 'Auth' });
	try {
		await logoutRoutine(response.userid, response.sessionid);
	} catch {
		// Server session will expire automatically.
	}
};
