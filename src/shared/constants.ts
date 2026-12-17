export const constants = {
	version: 'v6.8.9:0',
	dirs: {
		uploads: {
			images: {
				big: '/uploads/images/big/',
				small: '/uploads/images/small/',
				orphanedbig: '/uploads/images/big/orphaned/',
				orphanedsmall: '/uploads/images/small/orphaned/',
			},
		},
	},
	sessionMinInactivityTimeout: 0.5,
	backupscount: 10,
	commonplacesonpagecount: 5,
	commonroutesonpagecount: 5,
	sidebars: {
		top    : { act: 95, min: 0, max: Infinity },
		right  : { act: 250, min: 0, max: Infinity },
		bottom : { act: 58, min: 0, max: Infinity },
		left   : { act: 250, min: 0, max: Infinity },
		center : { min: 200 },
	},
	sidebarsCompact: {
		top    : { act: 80, min: 0, max: Infinity },
		right  : { act: 200, min: 0, max: Infinity },
		bottom : { act: 54, min: 0, max: Infinity },
		left   : { act: 200, min: 0, max: Infinity },
		center : { min: 200 },
	},
	sidebarsCompactUltra: {
		top    : { act: 80, min: 0, max: Infinity },
		right  : { act: 0, min: 0, max: Infinity },
		bottom : { act: 54, min: 0, max: Infinity },
		left   : { act: 0, min: 0, max: Infinity },
		center : { min: 200 },
	},
	compact: 1000,
	compactUltra: 800,
	earthRadius: 6371,
	links: {
		service: 'https://places.scrofa-tridens.ru/',
		repository: 'https://github.com/assador/places',
		contacts: {
			email: 'mailto:places@scrofa-tridens.ru',
		},
		publications: {
			habr: [
				'https://habr.com/ru/articles/1009226/',
				'https://habr.com/ru/articles/1115666/',
			],
		},
		donate: {
			boosty: 'https://boosty.to/assador/donate',
		},
	},
	leafletProviders: {
		osm: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
		satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
		topography: 'https://api.thunderforest.com/landscape/{z}/{x}/{y}.png?apikey=4857a14b2e4941b6a587f313a2ae6144',
		tourists: 'https://api.thunderforest.com/outdoors/{z}/{x}/{y}.png?apikey=4857a14b2e4941b6a587f313a2ae6144',
		transport: 'https://api.thunderforest.com/transport/{z}/{x}/{y}.png?apikey=4857a14b2e4941b6a587f313a2ae6144',
		aero: 'https://tileserver.memomaps.de/tilegen/{z}/{x}/{y}.png',
		bicycles: 'https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',
		railroads: 'https://{s}.tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png',
	},
};
