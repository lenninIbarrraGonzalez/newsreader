/* global localStorage */
import {STORAGE_KEYS, TIMEOUTS} from '../constants';

// In-memory cache — avoids repeated JSON.parse on every access
let memCache = null;

function loadCache () {
	if (memCache) return memCache;
	try {
		const raw = localStorage.getItem(STORAGE_KEYS.FEED_CACHE);
		memCache = raw ? JSON.parse(raw) : {};
	} catch {
		memCache = {};
	}
	return memCache;
}

function saveCache (cache) {
	memCache = cache;
	try {
		localStorage.setItem(STORAGE_KEYS.FEED_CACHE, JSON.stringify(cache));
	} catch {
		// Storage full — operate without persisting cache
	}
}

export function getCachedFeed (url) {
	const cache = loadCache();
	const entry = cache[url];
	if (!entry) return null;
	if (Date.now() - entry.timestamp > TIMEOUTS.FEED_CACHE_TTL_MS) return null;
	return entry.items;
}

export function setCachedFeed (url, items) {
	const cache = loadCache();
	cache[url] = {items, timestamp: Date.now()};
	saveCache(cache);
}

export function invalidateFeedCache (url) {
	const cache = loadCache();
	delete cache[url];
	saveCache(cache);
}
