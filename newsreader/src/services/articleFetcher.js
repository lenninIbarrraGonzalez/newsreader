/* global DOMParser */

const PROXIES = [
	(url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
	(url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
];

// Selectors tried in order to find the main article content container
const ARTICLE_SELECTORS = [
	'article',
	'[role="main"] .article-body',
	'[role="main"] .story-body',
	'.article-body',
	'.story-body',
	'.post-content',
	'.entry-content',
	'main',
	'[role="main"]',
];

function extractText (html) {
	const doc = new DOMParser().parseFromString(html, 'text/html');

	// Remove noise elements
	['script', 'style', 'nav', 'header', 'footer', 'aside', 'figure', 'figcaption', '[class*="related"]', '[class*="advertisement"]'].forEach(sel => {
		doc.querySelectorAll(sel).forEach(el => el.remove());
	});

	let container = null;
	for (const sel of ARTICLE_SELECTORS) {
		container = doc.querySelector(sel);
		if (container) break;
	}
	if (!container) container = doc.body;

	const paragraphs = Array.from(container.querySelectorAll('p'))
		.map(p => p.textContent.trim())
		.filter(t => t.length > 60);

	return paragraphs.length > 0 ? paragraphs.join('\n\n') : '';
}

export async function fetchArticleText (url) {
	for (const buildUrl of PROXIES) {
		try {
			const res = await fetch(buildUrl(url), {signal: AbortSignal.timeout(8000)});
			if (!res.ok) continue;
			const html = await res.text();
			const text = extractText(html);
			if (text.length > 200) return text;
		} catch (e) {
			// try next proxy
		}
	}
	return null;
}
