import {TIMEOUTS, LIMITS} from '../constants';
import {isWebOS, webOSFetch} from './webOSFetch';
import {isValidHttpUrl} from './urlValidator';

// Unified CORS proxy list with normalized extractBody interface.
// Each proxy knows how to build its URL and extract the response body.
export const CORS_PROXIES = [
	{
		name: 'corsproxy.io',
		buildUrl: (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
		extractBody: (res) => res.text(),
	},
	{
		name: 'allorigins-json',
		buildUrl: (url) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
		extractBody: async (res) => {
			const json = await res.json();
			return json.contents || '';
		},
	},
	{
		name: 'allorigins-raw',
		buildUrl: (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
		extractBody: (res) => res.text(),
	},
];

// On webOS TV: tries the native Luna HTTP service first (no CORS, no third parties),
// then falls back to CORS proxies if the direct fetch fails.
// In browser/dev: uses CORS proxies directly.
// Throws with the last error message if all options fail.
export async function proxyFetch (rawUrl, timeoutMs = TIMEOUTS.FEED_MS) {
	if (!isValidHttpUrl(rawUrl)) {
		throw new Error('Invalid URL');
	}

	let lastError = null;

	if (isWebOS()) {
		try {
			return await webOSFetch(rawUrl, timeoutMs);
		} catch (err) {
			lastError = err;
		}
	}

	const proxyRace = CORS_PROXIES.map(proxy => {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeoutMs);
		return fetch(proxy.buildUrl(rawUrl), {signal: controller.signal})
			.then(async res => {
				clearTimeout(timer);
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				const body = await proxy.extractBody(res);
				if (!body || body.trim().length === 0) throw new Error('Empty response');
				if (body.length > LIMITS.MAX_RESPONSE_BYTES) throw new Error('Response too large');
				return body;
			})
			.catch(err => {
				clearTimeout(timer);
				throw err;
			});
	});

	try {
		return await Promise.any(proxyRace);
	} catch (err) {
		throw new Error(lastError?.message || 'All proxies failed');
	}
}
