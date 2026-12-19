import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const FILES = { 'MANUAL.md': 'en', 'MANUAL.ru.md': 'ru' };
const OUT = 'src/generated/manual';

const unescapeHtml = (s) => s
	.replace(/&lt;/g, '<')
	.replace(/&gt;/g, '>')
	.replace(/&quot;/g, '"')
	.replace(/&#0*39;/g, "'")
	.replace(/&amp;/g, '&')
;
const slugify = (t) => t
	.trim()
	.toLowerCase()
	.replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, '')
	.replace(/ /g, '-')
;
mkdirSync(OUT, { recursive: true });

for (const [file, lang] of Object.entries(FILES)) {
	let html = execFileSync('md2html', ['--github', file], {
		encoding: 'utf8',
	});
	const used = new Map();
	html = html.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
		const base = slugify(unescapeHtml(inner.replace(/<[^>]+>/g, '')));
		const n = used.get(base) ?? 0;
		used.set(base, n + 1);
		return `<h${level} id="${n ? `${base}-${n}` : base}">${inner}</h${level}>`;
	});
	html = html.replace(
		/<a href="(https?:\/\/[^"]+)"/g,
		'<a href="$1" target="_blank" rel="noopener"',
	);
	const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
	for (const [, href] of html.matchAll(/href="#([^"]+)"/g)) {
		if (!ids.has(decodeURIComponent(href)))
			console.warn(`${file}: мёртвый якорь #${decodeURIComponent(href)}`);
	}
	writeFileSync(`${OUT}/${lang}.html`, html);
}
