/* global DOMParser */
import {LIMITS, TIMEOUTS} from '../constants';
import {proxyFetch} from '../utils/proxyFetch';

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
		.filter(t => t.length > LIMITS.MIN_PARAGRAPH_LENGTH);

	return paragraphs.length > 0 ? paragraphs.join('\n\n') : '';
}

export async function fetchArticleText (url) {
	try {
		const html = await proxyFetch(url, TIMEOUTS.ARTICLE_MS);
		const text = extractText(html);
		return text.length > LIMITS.MIN_ARTICLE_LENGTH ? text : null;
	} catch (err) {
		console.warn('fetchArticleText failed:', err?.message || err);
		return null;
	}
}
