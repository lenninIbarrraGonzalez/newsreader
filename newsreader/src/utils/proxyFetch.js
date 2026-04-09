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
		name: 'codetabs',
		buildUrl: (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
		extractBody: (res) => res.text(),
	},
	{
		name: 'thingproxy',
		buildUrl: (url) => `https://thingproxy.freeboard.io/fetch/${encodeURIComponent(url)}`,
		extractBody: (res) => res.text(),
	},
];

// On webOS TV: tries Luna service + direct fetch + CORS proxies all in parallel.
// Direct fetch works on packaged webOS apps without CORS restrictions.
// In browser/dev: uses CORS proxies directly.
// Throws if all options fail.
export async function proxyFetch (rawUrl, timeoutMs = TIMEOUTS.FEED_MS) {
	if (!isValidHttpUrl(rawUrl)) {
		throw new Error('Invalid URL');
	}

	function makeDirectFetch (url) {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeoutMs);
		return fetch(url, {signal: controller.signal})
			.then(async res => {
				clearTimeout(timer);
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				const body = await res.text();
				if (!body || body.trim().length === 0) throw new Error('Empty response');
				if (body.length > LIMITS.MAX_RESPONSE_BYTES) throw new Error('Response too large');
				return body;
			})
			.catch(err => {
				clearTimeout(timer);
				throw err;
			});
	}

	const allAttempts = [];

	if (isWebOS()) {
		// Luna native HTTP service — no CORS, no third parties
		allAttempts.push(webOSFetch(rawUrl, timeoutMs));
		// Direct fetch — packaged webOS apps bypass same-origin policy
		allAttempts.push(makeDirectFetch(rawUrl));
	}

	// CORS proxies for browser/dev and as additional fallback on webOS
	for (const proxy of CORS_PROXIES) {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeoutMs);
		allAttempts.push(
			fetch(proxy.buildUrl(rawUrl), {signal: controller.signal})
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
				})
		);
	}

	try {
		return await Promise.any(allAttempts);
	} catch {
		throw new Error('All proxies failed');
	}
}
