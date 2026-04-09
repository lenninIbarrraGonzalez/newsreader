/* global DOMParser */
import {LIMITS} from '../constants';

function stripHtml (html) {
	if (!html) return '';
	const doc = new DOMParser().parseFromString(html, 'text/html');
	return doc.body.textContent || '';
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

function getImageFromItem (item) {
	// Try <media:content url="...">
	const mediaContent = item.querySelector('content');
	if (mediaContent && mediaContent.getAttribute('url')) {
		return mediaContent.getAttribute('url');
	}
	// Try <media:thumbnail url="...">
	const mediaThumbnail = item.querySelector('thumbnail');
	if (mediaThumbnail && mediaThumbnail.getAttribute('url')) {
		return mediaThumbnail.getAttribute('url');
	}
	// Try <enclosure url="..." type="image/...">
	const enclosure = item.querySelector('enclosure');
	if (enclosure && enclosure.getAttribute('type') && enclosure.getAttribute('type').startsWith('image')) {
		return enclosure.getAttribute('url');
	}
	// Try to find an image URL inside description HTML
	const description = item.querySelector('description, summary, content');
	if (description) {
		const match = (description.innerHTML || '').match(/https?:\/\/[^\s"']+\.(jpg|jpeg|png|webp|gif)/i);
		if (match) return match[0];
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
		const description = stripHtml(item.querySelector('description')?.textContent || '');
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
		const link = linkEl?.getAttribute('href') ||
			entry.querySelector('id')?.textContent?.trim() || String(idx);
		const summary = entry.querySelector('summary, content');
		const description = stripHtml(summary?.textContent || summary?.innerHTML || '');
		const pubDate = formatDate(
			entry.querySelector('updated')?.textContent ||
			entry.querySelector('published')?.textContent
		);
		const imageUrl = getImageFromItem(entry);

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
