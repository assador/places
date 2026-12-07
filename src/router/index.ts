import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { processLink } from '@/services/link';

const Account = () => import('@/components/account/Account.vue');
const AccountDelete = () => import('@/components/account/AccountDelete.vue');
const Admin = () => import('@/components/admin/Admin.vue');
const Auth = () => import('@/components/Auth.vue');
const Home = () => import('@/components/Home.vue');
const PopupFolder = () => import('@/components/popups/PopupFolder.vue');
const PopupFolderDelete = () => import('@/components/popups/PopupFolderDelete.vue');
const PopupImage = () => import('@/components/popups/PopupImage.vue');
const PopupText = () => import('@/components/popups/PopupText.vue');
const Settings = () => import('@/components/settings/Settings.vue');

const routes: RouteRecordRaw[] = [
	{
		path: '/to',
		name: 'To',
		component: Home,
		beforeEnter: async (to) => {
			await processLink(to.query);
			return { name: 'Home', replace: true };
		},
	}, {
		path: '/auth',
		name: 'Auth',
		component: Auth,
		children: [
			{
				path: 'text/:what',
				name: 'AuthText',
				component: PopupText,
				props: true,
			},
		],
	}, {
		path: '/home',
		name: 'Home',
		component: Home,
		children: [
			{
				path: 'text/:what',
				name: 'HomeText',
				component: PopupText,
				props: true,
			}, {
				path: 'folder',
				name: 'HomeFolder',
				component: PopupFolder,
				props: route => ({
					parent: route.query.parent || null,
					context: route.query.context || 'places',
				}),
			}, {
				path: 'deletefolder?id=:id&type=:type?',
				name: 'HomeDeleteFolder',
				component: PopupFolderDelete,
				props: true,
			},
		],
	}, {
		path: '/account',
		name: 'Account',
		component: Account,
		children: [
			{
				path: 'delete',
				name: 'AccountDelete',
				component: AccountDelete,
			},
		],
	}, {
		path: '/settings',
		name: 'Settings',
		component: Settings,
	}, {
		path: '/images/:id',
		name: 'Images',
		component: PopupImage,
		props: true,
	}, {
		path: '/about',
		name: 'About',
		component: PopupText,
	}, {
		path: '/admin',
		name: 'Admin',
		component: Admin,
	}, {
		path: '/:catchAll(.*)*',
		redirect: '/home',
	},
];

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes,
});

router.beforeEach((to) => {
	const isAuthenticated = !!localStorage.getItem('places-session');
	const allowedWithoutAuth = ['Auth', 'About', 'AuthText', 'To'];
	if (!isAuthenticated && !allowedWithoutAuth.includes(to.name as string)) {
		return { name: 'Auth' };
	}
	return true;
});

export default router;
