<template>
a
<!--

<div
	v-if="currentRec && currentRec.valtype > 1"
	class="setting-enum"
>
	<h2>{{ mainStore.t.i.captions.enum }}</h2>
	<div class="setting-enum__before">
		<div
			class="icon icon-plus-circled"
			@click.stop="adminStore.addValueToSettingEnum({
				rec: currentRec,
				idx: null,
			})"
		/>
	</div>
	<div
		v-for="(e, n) in currentRec.enum"
		:key="n"
	>
		<div>
			<input
				type="checkbox"
				:placeholder="mainStore.t.i.captions[e.enabled ? 'enabled' : 'disabled']"
				:checked="e.enabled"
				@change="e => {
					if (!currentRec) return;
					adminStore.changeEnabledInSettingEnum({
						rec: currentRec,
						idx: n,
						enb: (e.target as HTMLInputElement).checked,
					});
				}"
			/>
		</div>
		<div>
			<input
				type="text"
				class="fieldswidth_100"
				:placeholder="mainStore.t.i.captions.value"
				:value="e.val"
				@change="e => {
					if (!currentRec) return;
					const v = convertSettingValue(
						(e.target as HTMLInputElement).value,
						currentRec.valtype,
					);
					if (v === null || typeof v === 'boolean') {
						(e.target as HTMLInputElement).value =
							String(currentRec.enum?.[n]?.val ?? '')
						;
						return;
					}
					adminStore.changeValueInSettingEnum({
						rec: currentRec,
						idx: n,
						val: v,
					});
				}"
			/>
		</div>
		<div>
			<input
				type="text"
				class="fieldswidth_100"
				:placeholder="mainStore.t.i.captions.valueExtra"
				:value="e.extra ?? ''"
				@change="e => {
					if (!currentRec) return;
					adminStore.changeExtraInSettingEnum({
						rec: currentRec,
						idx: n,
						ext: (e.target as HTMLInputElement).value || null,
					});
				}"
			/>
		</div>
		<div
			class="icon icon-cross-45-circled"
			@click.stop="adminStore.deleteValueFromSettingEnum({
				rec: currentRec,
				idx: n,
			})"
		/>
		<div
			class="icon icon-plus-circled"
			@click.stop="adminStore.addValueToSettingEnum({
				rec: currentRec,
				idx: n,
			})"
		/>
	</div>
	<div class="setting-enum__after">
		<div
			class="icon icon-plus-circled"
			@click.stop="adminStore.addValueToSettingEnum({ rec: currentRec })"
		/>
	</div>
</div>

<div
	v-if="currentRec && currentRec.valtype > 1"
	class="setting-enum"
>
	<h2>{{ mainStore.t.i.captions.listOfValues }}</h2>
	<div class="setting-enum__before">
		<div
			class="icon icon-plus-circled"
			@click.stop="adminStore.addValueToSettingEnum({
				rec: currentRec,
				idx: null,
			})"
		/>
	</div>
	<div
		v-for="(e, n) in currentRec.enum"
		:key="n"
	>
		<div>
			<input
				type="checkbox"
				:placeholder="mainStore.t.i.captions[e.enabled ? 'enabled' : 'disabled']"
				:checked="e.enabled"
				@change="e => {
					if (!currentRec) return;
					adminStore.changeEnabledInSettingEnum({
						rec: currentRec,
						idx: n,
						enb: (e.target as HTMLInputElement).checked,
					});
				}"
			/>
		</div>
		<div>
			<input
				type="text"
				class="fieldswidth_100"
				:placeholder="mainStore.t.i.captions.value"
				:value="e.val"
				@change="e => {
					if (!currentRec) return;
					const v = convertSettingValue(
						(e.target as HTMLInputElement).value,
						currentRec.valtype,
					);
					if (v === null || typeof v === 'boolean') {
						(e.target as HTMLInputElement).value =
							String(currentRec.enum?.[n]?.val ?? '')
						;
						return;
					}
					adminStore.changeValueInSettingEnum({
						rec: currentRec,
						idx: n,
						val: v,
					});
				}"
			/>
		</div>
		<div>
			<input
				type="text"
				class="fieldswidth_100"
				:placeholder="mainStore.t.i.captions.valueExtra"
				:value="e.extra ?? ''"
				@change="e => {
					if (!currentRec) return;
					adminStore.changeExtraInSettingEnum({
						rec: currentRec,
						idx: n,
						ext: (e.target as HTMLInputElement).value || null,
					});
				}"
			/>
		</div>
		<div
			class="icon icon-cross-45-circled"
			@click.stop="adminStore.deleteValueFromSettingEnum({
				rec: currentRec,
				idx: n,
			})"
		/>
		<div
			class="icon icon-plus-circled"
			@click.stop="adminStore.addValueToSettingEnum({
				rec: currentRec,
				idx: n,
			})"
		/>
	</div>
	<div class="setting-enum__after">
		<div
			class="icon icon-plus-circled"
			@click.stop="adminStore.addValueToSettingEnum({ rec: currentRec })"
		/>
	</div>
</div>

-->

</template>

<script setup lang="ts">
</script>

<style lang="scss" scoped>
</style>
