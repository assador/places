<template>
	<div v-if="mainStore.user?.groups?.admins">
		<div id="grid">
			<div id="top-basic" class="app-cell">
				<Header />
				<Messages />
			</div>
			<div id="top-right" class="app-cell">
				<div class="control-buttons">
					<button
						type="button"
						id="actions-home"
						class="action-button"
						:title="mainStore.t.i.buttons.home"
						@click="router.push('/home')"
					>
						<span class="icon icon-undo" />
						<span>{{ mainStore.t.i.buttons.home }}</span>
					</button>
					<button
						type="button"
						id="actions-exit"
						class="action-button"
						:title="mainStore.t.i.hints.exit"
						@click="logout(router)"
					>
						<span class="icon icon-exit" />
						<span>{{ mainStore.t.i.buttons.exit }}</span>
					</button>
				</div>
			</div>
			<div id="basic-basic" class="app-cell">
				<div id="admin-basic">
<!-- Ну а где ещё? Будет здесь для регрессионных проверок, когда в очередной раз что-то переколбасим.
<div>
	<div>roundTo(1.005, 2): {{ roundTo(1.005, 2) }}</div>
	<div>roundTo(-1.005, 2): {{ roundTo(-1.005, 2) }}</div>
	<div>roundTo(2.5, 0): {{ roundTo(2.5, 0) }}</div>
	<div>roundTo(-2.5, 0): {{ roundTo(-2.5, 0) }}</div>
	<div>roundTo(1.499, 0): {{ roundTo(1.499, 0) }}</div>
	<div>roundTo(1.5, 0): {{ roundTo(1.5, 0) }}</div>
	<div>roundTo(1.501, 0): {{ roundTo(1.501, 0) }}</div>
	<div>roundTo(-1.499, 0): {{ roundTo(-1.499, 0) }}</div>
	<div>roundTo(-1.5, 0): {{ roundTo(-1.5, 0) }}</div>
	<div>roundTo(-1.501, 0): {{ roundTo(-1.501, 0) }}</div>
</div>
<div>
	<div>roundTo(9.999, 2): {{ roundTo(9.999, 2) }}</div>
	<div>roundTo(99.999, 2): {{ roundTo(99.999, 2) }}</div>
	<div>roundTo(0.999, 2): {{ roundTo(0.999, 2) }}</div>
	<div>roundTo(0.00999, 2): {{ roundTo(0.00999, 2) }}</div>
	<div>roundTo(0.000999, 3): {{ roundTo(0.000999, 3) }}</div>
	<div>roundTo(999.999, 0): {{ roundTo(999.999, 0) }}</div>
	<div>roundTo(9999.5, 0): {{ roundTo(9999.5, 0) }}</div>
	<div>roundTo(-9999.5, 0): {{ roundTo(-9999.5, 0) }}</div>
</div>
<div>
	<div>roundTo(1.23456789, 0): {{ roundTo(1.23456789, 0) }}</div>
	<div>roundTo(1.23456789, 2): {{ roundTo(1.23456789, 2) }}</div>
	<div>roundTo(1.23456789, 7): {{ roundTo(1.23456789, 7) }}</div>
	<div>roundTo(1.23456789, 10): {{ roundTo(1.23456789, 10) }}</div>
	<div>roundTo(1.23456789, 100): {{ roundTo(1.23456789, 100) }}</div>
	<div>roundTo(1.23456789, 1000): {{ roundTo(1.23456789, 1000) }}</div>
	<div>roundTo(1.23456789, -1): {{ roundTo(1.23456789, -1) }}</div>
	<div>roundTo(1.23456789, 1.5): {{ roundTo(1.23456789, 1.5) }}</div>
</div>
<div>
	<div>roundTo(1e-7, 7): {{ roundTo(1e-7, 7) }}</div>
	<div>roundTo(1.5e-7, 7): {{ roundTo(1.5e-7, 7) }}</div>
	<div>roundTo(8.185452315956354e-11, 2): {{ roundTo(8.185452315956354e-11, 2) }}</div>
	<div>roundTo(5e-8, 7): {{ roundTo(5e-8, 7) }}</div>
	<div>roundTo(-5e-8, 7): {{ roundTo(-5e-8, 7) }}</div>
	<div>roundTo(4.9e-8, 7): {{ roundTo(4.9e-8, 7) }}</div>
	<div>roundTo(5.1e-8, 7): {{ roundTo(5.1e-8, 7) }}</div>
	<div>roundTo(1e-20, 7): {{ roundTo(1e-20, 7) }}</div>
	<div>roundTo(-1e-20, 7): {{ roundTo(-1e-20, 7) }}</div>
</div>
<div>
	<div>roundTo(1e21, 7): {{ roundTo(1e21, 7) }}</div>
	<div>roundTo(1.7976931348623157e308, 7): {{ roundTo(1.7976931348623157e308, 7) }}</div>
	<div>roundTo(1.7976931348623157e308, 0): {{ roundTo(1.7976931348623157e308, 0) }}</div>
	<div>roundTo(-1.7976931348623157e308, 0): {{ roundTo(-1.7976931348623157e308, 0) }}</div>
	<div>roundTo(Number.MIN_VALUE, 7): {{ roundTo(Number.MIN_VALUE, 7) }}</div>
	<div>roundTo(-Number.MIN_VALUE, 7): {{ roundTo(-Number.MIN_VALUE, 7) }}</div>
	<div>roundTo(Number.MAX_VALUE, 1000): {{ roundTo(Number.MAX_VALUE, 1000) }}</div>
</div>
<div>
	<div>roundTo(0, 7): {{ roundTo(0, 7) }}</div>
	<div>roundTo(-0, 7): {{ roundTo(-0, 7) }}</div>
	<div>roundTo(NaN, 7): {{ roundTo(NaN, 7) }}</div>
	<div>roundTo(Infinity, 7): {{ roundTo(Infinity, 7) }}</div>
	<div>roundTo(-Infinity, 7): {{ roundTo(-Infinity, 7) }}</div>
</div>
<div>
	<div>roundTo(0.0005, 3): {{ roundTo(0.0005, 3) }}</div>
	<div>roundTo(-0.0005, 3): {{ roundTo(-0.0005, 3) }}</div>
	<div>roundTo(0.00049, 3): {{ roundTo(0.00049, 3) }}</div>
	<div>roundTo(0.00051, 3): {{ roundTo(0.00051, 3) }}</div>
	<div>roundTo(9.999999, 5): {{ roundTo(9.999999, 5) }}</div>
	<div>roundTo(1e-7, 6): {{ roundTo(1e-7, 6) }}</div>
	<div>roundTo(1e-7, 8): {{ roundTo(1e-7, 8) }}</div>
	<div>roundTo(1e-323, 7): {{ roundTo(1e-323, 7) }}</div>
	<div>Object.is(roundTo(-0, 7), -0): {{ Object.is(roundTo(-0, 7), -0) }}</div>
</div>
-->
					<component :is="components[component].component" />
				</div>
			</div>
			<div id="basic-right" class="app-cell">
				<AdminNavigation />
			</div>
			<router-view />
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, defineAsyncComponent, provide, type Component } from 'vue';
import { useMainStore } from '@/stores/main';
import { useRouter } from 'vue-router';
import { logout } from '@/services/auth';
// import { roundTo } from '@/shared/common';
import Header from '@/components/Header.vue';
import Messages from '@/components/Messages.vue';
import AdminNavigation from '@/components/admin/AdminNavigation.vue';

const mainStore = useMainStore();
const router = useRouter();

const component = ref('users');
provide('component', component);

const components: Record<string, { name: string, component: Component }> = {
	settings: {
		name: 'AdminSettings',
		component: defineAsyncComponent(() =>
			import('@/components/admin/AdminSettings.vue')
		),
	},
	users: {
		name: 'AdminUsers',
		component: defineAsyncComponent(() =>
			import('@/components/admin/AdminUsers.vue')
		),
	},
	groups: {
		name: 'AdminGroups',
		component: defineAsyncComponent(() =>
			import('@/components/admin/AdminGroups.vue')
		),
	},
};
</script>

<style lang="scss" scoped>
#grid {
	grid-template-areas:
		"top-basic     top-right"
		"basic-basic   basic-right"
	;
	grid-template-columns: 1fr auto;
	grid-template-rows: auto 1fr;
}
#admin-basic {
	display: grid;
	gap: 20px;
}
#basic-basic {
	overflow: auto;
}
#basic-right nav > * {
	margin-bottom: 8px;
	cursor: pointer;
}
.control-buttons .action-button {
	flex-basis: calc(50% - 4px);
}
@media screen and (max-width: 800px) {
	#grid {
		grid-template-areas:
			"top-basic    top-basic"
			"basic-right  top-right"
			"basic-basic  basic-basic"
		;
		grid-template-columns: 1fr auto;
		grid-template-rows: auto auto 1fr;
		#top-right {
			display: block;
		}
		#basic-basic {
			padding: 12px;
		}
		#basic-right {
			margin: 0;
			padding: 12px;
			nav {
				display: flex;
				flex-flow: row wrap;
				gap: 8px;
				& > * {
					flex: 1 1 auto;
					display: flex;
					align-items: center;
					justify-content: center;
					min-width: 50px;
					min-height: 30px;
					margin: 0;
					padding-top: 0;
					padding-bottom: 0;
				}
			}
		}
	}
}
</style>
