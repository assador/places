import { useMainStore } from '@/stores/main';
import { common } from '@/services/common';
import { calculatePopupPosition } from '@/shared/common';

export const putOnMap = ({ lat, lon, evt }: {
	lat: number;
	lon: number;
	evt?: PointerEvent;
}) => {
	const mainStore = useMainStore();
	if (mainStore.mode === 'normal' && !evt?.shiftKey) {
		if (mainStore.mode === 'normal' && !evt?.shiftKey) {
			const entity = !mainStore.currentPlaceId
				? mainStore.upsertPlace({
					props: { latitude: lat, longitude: lon },
					center: false,
				})
				: mainStore.upsertPlaceFollowing(mainStore.currentPlace, {
					props: { latitude: lat, longitude: lon },
					center: false,
				})
			;
			if (entity && evt) {
				common.setPointInfo({ id: entity.pointid, entity });
				common.showPopup(calculatePopupPosition(evt));
			}
		}

	} else if (mainStore.mode === 'routes' && mainStore.currentRouteId) {
		const route = mainStore.currentRoute;
		if (route) {
			const entity = mainStore.upsertPoint({
				props: { latitude: lat, longitude: lon },
				where: mainStore.points,
				whom: route,
			});
			if (entity && evt) {
				common.setPointInfo({ id: entity.id, entity: route });
				common.showPopup(calculatePopupPosition(evt));
			}
		}
	} else if (
	 	mainStore.mode === 'measure' ||
		(mainStore.mode === 'normal' && evt?.shiftKey)
	) {
		const entity = mainStore.upsertPoint({
			props: { latitude: lat, longitude: lon },
			where: mainStore.temps,
		});
		if (mainStore.mode === 'measure' && entity) {
			mainStore.addPointToPoints({
				point: entity,
				entity: mainStore.measure,
			});
		}
	}
}
