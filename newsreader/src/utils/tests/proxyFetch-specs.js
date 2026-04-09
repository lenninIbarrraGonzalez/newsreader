import {proxyFetch, CORS_PROXIES} from '../proxyFetch';
import {TIMEOUTS} from '../../constants';

jest.mock('../webOSFetch', () => ({
	isWebOS: jest.fn(() => false),
	webOSFetch: jest.fn(),
}));

import {isWebOS, webOSFetch} from '../webOSFetch';

// AbortSignal.timeout is not available in jsdom — polyfill it
beforeAll(() => {
	if (typeof AbortSignal !== 'undefined' && !AbortSignal.timeout) {
		AbortSignal.timeout = jest.fn(() => new AbortController().signal);
	} else if (typeof AbortSignal !== 'undefined') {
		jest.spyOn(AbortSignal, 'timeout').mockReturnValue(new AbortController().signal);
	}
});

afterAll(() => {
	if (AbortSignal.timeout && AbortSignal.timeout.mockRestore) {
		AbortSignal.timeout.mockRestore();
	}
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeOkText (body) {
	return {ok: true, text: () => Promise.resolve(body), json: () => Promise.resolve({contents: body})};
}

function makeOkJson (contents) {
	return {ok: true, text: () => Promise.resolve(''), json: () => Promise.resolve({contents})};
}

function makeHttpError (status = 500) {
	return {ok: false, status};
}

// ─── webOS branch ─────────────────────────────────────────────────────────────

describe('proxyFetch — webOS device', () => {
	const RAW_URL = 'https://feed.example.com/rss';
	const BODY = '<rss>content</rss>';

	beforeEach(() => {
		isWebOS.mockReturnValue(true);
		webOSFetch.mockResolvedValue(BODY);
	});

	afterEach(() => {
		isWebOS.mockReturnValue(false);
		webOSFetch.mockReset();
	});

	test('delegates to webOSFetch when on webOS', async () => {
		const result = await proxyFetch(RAW_URL);

		expect(webOSFetch).toHaveBeenCalledWith(RAW_URL, TIMEOUTS.FEED_MS);
		expect(result).toBe(BODY);
	});

	test('passes custom timeout to webOSFetch', async () => {
		await proxyFetch(RAW_URL, 3000);

		expect(webOSFetch).toHaveBeenCalledWith(RAW_URL, 3000);
	});

	test('does not call fetch (CORS proxies) on webOS', async () => {
		global.fetch = jest.fn();
		await proxyFetch(RAW_URL);

		expect(global.fetch).not.toHaveBeenCalled();
		delete global.fetch;
	});

	test('propagates webOSFetch rejection', async () => {
		webOSFetch.mockRejectedValue(new Error('Luna service error'));

		await expect(proxyFetch(RAW_URL)).rejects.toThrow('Luna service error');
	});
});

// ─── CORS_PROXIES structure ────────────────────────────────────────────────────

describe('CORS_PROXIES', () => {
	test('exports an array of 3 proxies', () => {
		expect(CORS_PROXIES).toHaveLength(3);
	});

	test('each proxy has name, buildUrl and extractBody', () => {
		CORS_PROXIES.forEach(proxy => {
			expect(typeof proxy.name).toBe('string');
			expect(typeof proxy.buildUrl).toBe('function');
			expect(typeof proxy.extractBody).toBe('function');
		});
	});

	test('corsproxy.io builds URL with encoded target', () => {
		const url = 'https://example.com/feed?a=1&b=2';
		expect(CORS_PROXIES[0].buildUrl(url)).toContain(encodeURIComponent(url));
	});

	test('allorigins-json builds URL with encoded target', () => {
		const url = 'https://example.com/feed';
		expect(CORS_PROXIES[1].buildUrl(url)).toContain(encodeURIComponent(url));
	});
});

// ─── proxyFetch ───────────────────────────────────────────────────────────────

describe('proxyFetch', () => {
	const RAW_URL = 'https://feed.example.com/rss';
	const BODY = '<rss><channel><item><title>Hello</title></item></channel></rss>';

	beforeEach(() => {
		global.fetch = jest.fn();
	});

	afterEach(() => {
		delete global.fetch;
	});

	test('returns body from first proxy when successful', async () => {
		global.fetch.mockResolvedValueOnce(makeOkText(BODY));

		const result = await proxyFetch(RAW_URL);

		expect(result).toBe(BODY);
		expect(global.fetch).toHaveBeenCalledTimes(1);
	});

	test('falls back to second proxy when first returns HTTP error', async () => {
		global.fetch
			.mockResolvedValueOnce(makeHttpError(500))
			.mockResolvedValueOnce(makeOkJson(BODY));

		const result = await proxyFetch(RAW_URL);

		expect(result).toBe(BODY);
		expect(global.fetch).toHaveBeenCalledTimes(2);
	});

	test('falls back to third proxy when first two fail', async () => {
		global.fetch
			.mockResolvedValueOnce(makeHttpError())
			.mockResolvedValueOnce(makeHttpError())
			.mockResolvedValueOnce(makeOkText(BODY));

		const result = await proxyFetch(RAW_URL);

		expect(result).toBe(BODY);
		expect(global.fetch).toHaveBeenCalledTimes(3);
	});

	test('throws when all proxies return HTTP errors', async () => {
		global.fetch.mockResolvedValue(makeHttpError(503));

		await expect(proxyFetch(RAW_URL)).rejects.toThrow();
		expect(global.fetch).toHaveBeenCalledTimes(3);
	});

	test('throws when all proxies throw network errors', async () => {
		global.fetch.mockRejectedValue(new Error('Network failure'));

		await expect(proxyFetch(RAW_URL)).rejects.toThrow('Network failure');
	});

	test('skips proxy that returns empty body and tries next', async () => {
		global.fetch
			.mockResolvedValueOnce(makeOkText('   '))  // empty → skip
			.mockResolvedValueOnce(makeHttpError())
			.mockResolvedValueOnce(makeOkText(BODY));

		const result = await proxyFetch(RAW_URL);

		expect(result).toBe(BODY);
		expect(global.fetch).toHaveBeenCalledTimes(3);
	});

	test('uses default FEED_MS timeout when no timeout argument given', async () => {
		global.fetch.mockResolvedValueOnce(makeOkText(BODY));

		await proxyFetch(RAW_URL);

		expect(AbortSignal.timeout).toHaveBeenCalledWith(TIMEOUTS.FEED_MS);
	});

	test('uses custom timeout when provided', async () => {
		global.fetch.mockResolvedValueOnce(makeOkText(BODY));

		await proxyFetch(RAW_URL, 3000);

		expect(AbortSignal.timeout).toHaveBeenCalledWith(3000);
	});

	test('throws "All proxies failed" fallback when last error has empty message', async () => {
		global.fetch.mockResolvedValue({
			ok: true,
			text: () => { throw Object.assign(new Error(), {message: ''}); },
			json: () => { throw Object.assign(new Error(), {message: ''}); },
		});

		await expect(proxyFetch(RAW_URL)).rejects.toThrow('All proxies failed');
	});

	test('throws "Invalid URL" for non-http URL and does not call fetch', async () => {
		await expect(proxyFetch('javascript:alert(1)')).rejects.toThrow('Invalid URL');
		expect(global.fetch).not.toHaveBeenCalled();
	});

	test('throws "Invalid URL" for empty string URL and does not call fetch', async () => {
		await expect(proxyFetch('')).rejects.toThrow('Invalid URL');
		expect(global.fetch).not.toHaveBeenCalled();
	});

	test('throws "Response too large" when body exceeds 2 MB', async () => {
		const bigBody = 'x'.repeat(2 * 1024 * 1024 + 1);
		// All 3 proxies must return the oversized body so the error propagates
		global.fetch.mockResolvedValue(makeOkText(bigBody));

		await expect(proxyFetch(RAW_URL)).rejects.toThrow('Response too large');
	});

	test('accepts body exactly at the 2 MB limit', async () => {
		const limitBody = 'x'.repeat(2 * 1024 * 1024);
		global.fetch.mockResolvedValueOnce(makeOkText(limitBody));

		await expect(proxyFetch(RAW_URL)).resolves.toBe(limitBody);
	});
});
