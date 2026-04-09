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

// On webOS TV: uses the native Luna HTTP service (no CORS, no third parties).
// In browser/dev: falls back to CORS proxies.
// Throws with the last error message if all options fail.
export async function proxyFetch (rawUrl, timeoutMs = TIMEOUTS.FEED_MS) {
	if (!isValidHttpUrl(rawUrl)) {
		throw new Error('Invalid URL');
	}
	if (isWebOS()) {
		return webOSFetch(rawUrl, timeoutMs);
	}

	let lastError = null;

	for (const proxy of CORS_PROXIES) {
		try {
			const res = await fetch(proxy.buildUrl(rawUrl), {
				signal: AbortSignal.timeout(timeoutMs),
			});
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const body = await proxy.extractBody(res);
			if (!body || body.trim().length === 0) throw new Error('Empty response');
			if (body.length > LIMITS.MAX_RESPONSE_BYTES) throw new Error('Response too large');
			return body;
		} catch (err) {
			lastError = err;
		}
	}

	throw new Error(lastError?.message || 'All proxies failed');
}
