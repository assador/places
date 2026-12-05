export const constants = {
	version: 'v6.8.4:1',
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
	sessionlifetime: 3600,
	backupscount: 10,
	commonplacesonpagecount: 5,
	commonroutesonpagecount: 5,
	map: {
		initial: {
			latitude  : 0,
			longitude : 0,
			zoom      : 15,
		},
		precision: 7,
	},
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
			habr: 'https://habr.com/ru/articles/1009226/',
		},
		donate: {
			boosty: 'https://boosty.to/assador/donate',
		},
	},
};
