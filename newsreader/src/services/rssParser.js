/* global DOMParser */
import {LIMITS} from '../constants';

function stripHtml (html) {
	if (!html) return '';
	const doc = new DOMParser().parseFromString(html, 'text/html');
	return doc.body.textContent || '';
}

function cleanDescription (text) {
	if (!text) return '';
	// Hacker News: remove metadata fields (URLs, points, comment count)
	text = text.replace(/Article URL:\s*https?:\/\/\S+/gi, '');
	text = text.replace(/Comments? URL:\s*https?:\/\/\S+/gi, '');
	text = text.replace(/Points:\s*\d+/gi, '');
	text = text.replace(/#\s*Comments?:\s*\d+/gi, '');
	// Reddit: remove [link] / [comments] / [comentarios] noise tokens
	text = text.replace(/\[link\]|\[comments?\]|\[comentarios\]/gi, '');
	// Reddit: reformat "submitted by /u/username" → "/u/username"
	text = text.replace(/submitted by\s+(\/u\/\S+)/gi, '$1');
	return text.replace(/\s+/g, ' ').trim();
}

function formatDate (dateStr) {
	if (!dateStr) return '';
	try {
		return new Date(dateStr).toLocaleDateString(undefined, {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
		});
	} catch (e) {
		return dateStr;
	}
}

function resolveUrl (src) {
	if (!src) return null;
	return src.startsWith('//') ? 'https:' + src : src;
}

function getContentHtml (item) {
	// Try <content:encoded> (WordPress/NASA — colon makes it unsupported in querySelector)
	const byTagName = item.getElementsByTagName('content:encoded')[0] ||
		item.getElementsByTagName('encoded')[0];
	if (byTagName) return byTagName.textContent || '';
	// Fallback to description / summary / content
	const el = item.querySelector('description, summary, content');
	return el ? (el.textContent || '') : '';
}

function getImageFromItem (item) {
	// Try <media:content url="..."> — pick the one with the largest width when multiple exist
	const mediaContents = Array.from(item.querySelectorAll('content[url]'));
	if (mediaContents.length > 0) {
		const best = mediaContents.reduce((a, b) => {
			return (parseInt(b.getAttribute('width') || '0', 10) > parseInt(a.getAttribute('width') || '0', 10)) ? b : a;
		});
		return best.getAttribute('url');
	}
	// Try <media:thumbnail url="...">
	const mediaThumbnail = item.querySelector('thumbnail');
	if (mediaThumbnail && mediaThumbnail.getAttribute('url')) {
		return mediaThumbnail.getAttribute('url');
	}
	// Try <enclosure> — accept any URL that looks like an image, with or without type
	const enclosure = item.querySelector('enclosure');
	if (enclosure) {
		const url = enclosure.getAttribute('url');
		const type = enclosure.getAttribute('type') || '';
		if (url && (type.startsWith('image') || /\.(jpg|jpeg|png|webp|gif)/i.test(url))) {
			return url;
		}
	}
	// Parse content HTML (description, content:encoded, etc.) to find the first <img>
	const html = getContentHtml(item);
	if (html) {
		const htmlDoc = new DOMParser().parseFromString(html, 'text/html');
		const img = htmlDoc.querySelector('img[src]');
		if (img) return resolveUrl(img.getAttribute('src'));
		// Fallback regex — matches protocol-relative and URLs with query strings
		const match = html.match(/(https?:\/\/|\/\/)[^\s"'<>]+\.(jpg|jpeg|png|webp|gif)(\?[^\s"'<>]*)?/i);
		if (match) return resolveUrl(match[0]);
	}
	return null;
}

// For Reddit Atom feeds the <link> points to comments; extract the real article URL
// from the [link] anchor inside the content HTML.
function extractRedditArticleLink (entry) {
	const contentEl = entry.querySelector('content, summary');
	if (!contentEl) return null;
	const html = contentEl.textContent || '';
	const doc = new DOMParser().parseFromString(html, 'text/html');
	const anchors = Array.from(doc.querySelectorAll('a'));
	const linkAnchor = anchors.find(a => a.textContent.trim() === '[link]');
	if (linkAnchor && linkAnchor.href && !linkAnchor.href.includes('reddit.com')) {
		return linkAnchor.href;
	}
	return null;
}

export function parseRss (xmlString) {
	const parser = new DOMParser();
	const doc = parser.parseFromString(xmlString, 'text/xml');

	const parseError = doc.querySelector('parsererror');
	if (parseError) {
		throw new Error('XML parse error');
	}

	// Detect feed type
	const isAtom = !!doc.querySelector('feed');
	const items = isAtom ? parseAtom(doc) : parseRss2(doc);

	return items.slice(0, LIMITS.FEED_MAX_ITEMS);
}

function parseRss2 (doc) {
	const items = Array.from(doc.querySelectorAll('item'));
	return items.map((item, idx) => {
		const title = item.querySelector('title')?.textContent?.trim() || 'No title';
		const link = item.querySelector('link')?.textContent?.trim() ||
			item.querySelector('guid')?.textContent?.trim() || String(idx);
		const description = cleanDescription(stripHtml(item.querySelector('description')?.textContent || ''));
		const pubDate = formatDate(item.querySelector('pubDate')?.textContent);
		const imageUrl = getImageFromItem(item);

		return {
			id: link,
			title,
			description: description.length > LIMITS.FEED_DESC_MAX_LENGTH ? description.slice(0, LIMITS.FEED_DESC_MAX_LENGTH) + '…' : description,
			pubDate,
			link,
			imageUrl,
		};
	});
}

function parseAtom (doc) {
	const entries = Array.from(doc.querySelectorAll('entry'));
	return entries.map((entry, idx) => {
		const title = entry.querySelector('title')?.textContent?.trim() || 'No title';
		const linkEl = entry.querySelector('link[rel="alternate"], link');
		const commentsLink = linkEl?.getAttribute('href') ||
			entry.querySelector('id')?.textContent?.trim() || String(idx);
		// For Reddit: extract the real article URL from [link] anchor in content HTML
		const articleLink = extractRedditArticleLink(entry);
		const link = articleLink || commentsLink;
		const summary = entry.querySelector('summary, content');
		const description = cleanDescription(stripHtml(summary?.textContent || ''));
		const pubDate = formatDate(
			entry.querySelector('updated')?.textContent ||
			entry.querySelector('published')?.textContent
		);
		const imageUrl = getImageFromItem(entry);

		return {
			id: commentsLink,
			title,
			description: description.length > LIMITS.FEED_DESC_MAX_LENGTH ? description.slice(0, LIMITS.FEED_DESC_MAX_LENGTH) + '…' : description,
			pubDate,
			link,
			imageUrl,
		};
	});
}
