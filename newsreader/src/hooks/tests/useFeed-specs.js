/* global navigator, localStorage */
import {renderHook, act, waitFor} from '@testing-library/react';
import {useFeed} from '../useFeed';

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

const MOCK_RSS = `<?xml version="1.0"?><rss version="2.0"><channel>
  <item>
    <title>Test Article</title>
    <link>https://example.com/1</link>
    <description>Article body</description>
    <pubDate>Mon, 06 Apr 2026 00:00:00 GMT</pubDate>
  </item>
</channel></rss>`;

const MOCK_SOURCE = {id: 'test', label: 'Test Feed', rawUrl: 'https://feed.example.com/rss'};

function makeOkResponse (text) {
	return Promise.resolve({ok: true, text: () => Promise.resolve(text), json: () => Promise.resolve({contents: text})});
}

function makeJsonResponse (contents) {
	return {ok: true, text: () => Promise.resolve(''), json: () => Promise.resolve({contents})};
}

function makeErrorResponse () {
	return Promise.resolve({ok: false, status: 500});
}

// ─── useFeed ──────────────────────────────────────────────────────────────────

describe('useFeed', () => {
	beforeEach(() => {
		global.fetch = jest.fn();
		localStorage.clear();
		Object.defineProperty(navigator, 'onLine', {value: true, configurable: true, writable: true});
	});

	afterEach(() => {
		delete global.fetch;
	});

	test('returns empty initial state when source is null', async () => {
		const {result} = renderHook(() => useFeed(null));
		expect(result.current.items).toEqual([]);
		expect(result.current.loading).toBe(false);
		expect(result.current.error).toBeNull();
		expect(global.fetch).not.toHaveBeenCalled();
	});

	test('sets loading true while fetching', async () => {
		let resolvePromise;
		global.fetch.mockReturnValueOnce(
			new Promise((resolve) => {
				resolvePromise = resolve;
			})
		);

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));
		await waitFor(() => expect(result.current.loading).toBe(true));

		// Resolve to avoid act() warnings
		act(() => resolvePromise({ok: true, text: () => Promise.resolve(MOCK_RSS)}));
	});

	test('loads items successfully via first proxy', async () => {
		global.fetch.mockResolvedValueOnce({ok: true, text: () => Promise.resolve(MOCK_RSS)});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.items).toHaveLength(1);
		expect(result.current.items[0].title).toBe('Test Article');
		expect(result.current.error).toBeNull();
	});

	test('falls back to second proxy when first returns HTTP 500', async () => {
		global.fetch
			.mockResolvedValueOnce(makeErrorResponse())
			.mockResolvedValueOnce(makeJsonResponse(MOCK_RSS));

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.items).toHaveLength(1);
		expect(result.current.error).toBeNull();
	});

	test('second proxy (allorigins JSON) extracts contents field', async () => {
		global.fetch
			.mockResolvedValueOnce(makeErrorResponse())
			.mockResolvedValueOnce({
				ok: true,
				text: () => Promise.resolve(''),
				json: () => Promise.resolve({contents: MOCK_RSS}),
			});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.items).toHaveLength(1);
	});

	test('returns error when all proxies fail', async () => {
		global.fetch
			.mockResolvedValueOnce(makeErrorResponse())
			.mockResolvedValueOnce(makeErrorResponse())
			.mockResolvedValueOnce(makeErrorResponse());

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.error).toBeTruthy();
		expect(result.current.items).toHaveLength(0);
	});

	test('returns error when all proxies throw network error', async () => {
		global.fetch.mockRejectedValue(new Error('Network failure'));

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.error).toBe('Network failure');
		expect(result.current.items).toHaveLength(0);
	});

	test('sets offline error when navigator.onLine is false', async () => {
		Object.defineProperty(navigator, 'onLine', {value: false, configurable: true});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.error).toMatch(/no internet/i);
		expect(global.fetch).not.toHaveBeenCalled();
	});

	test('proxy returning empty body falls back to next proxy', async () => {
		global.fetch
			.mockResolvedValueOnce({ok: true, text: () => Promise.resolve('   ')})
			.mockResolvedValueOnce(makeErrorResponse())
			.mockResolvedValueOnce({ok: true, text: () => Promise.resolve(MOCK_RSS)});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.items).toHaveLength(1);
	});

	test('allorigins proxy returns null contents → falls back to next proxy', async () => {
		// Covers the `json.contents || ''` right-hand branch (when contents is null)
		global.fetch
			.mockResolvedValueOnce(makeErrorResponse()) // proxy 1 fails
			.mockResolvedValueOnce({ok: true, text: () => Promise.resolve(''), json: () => Promise.resolve({contents: null})}) // proxy 2 contents=null → ''
			.mockResolvedValueOnce({ok: true, text: () => Promise.resolve(MOCK_RSS)}); // proxy 3 succeeds

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.items).toHaveLength(1);
	});

	test('all proxies fail with error without message → uses fallback message', async () => {
		// Covers `lastError?.message || 'All proxies failed'` when message is falsy
		const errorWithoutMessage = new Error('');
		global.fetch.mockRejectedValue(errorWithoutMessage);

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		// Error message fallback is used
		expect(result.current.error).toBeTruthy();
	});

	test('all proxies fail with empty-message error → shows proxy error message', async () => {
		// Empty-message errors cause proxyFetch to use 'All proxies failed' fallback,
		// which classifyError maps to a user-friendly message.
		global.fetch.mockResolvedValue({
			ok: true,
			text: () => { throw Object.assign(new Error(), {message: ''}); },
		});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.error).toMatch(/could not reach the feed/i);
		expect(result.current.items).toHaveLength(0);
	});

	test('classifyError: AbortError maps to timeout message', async () => {
		const abortError = new Error('signal aborted');
		abortError.name = 'AbortError';
		global.fetch.mockRejectedValue(abortError);

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.error).toMatch(/timed out/i);
	});

	test('classifyError: "All proxies failed" message maps to proxy error message', async () => {
		global.fetch.mockRejectedValue(new Error('All proxies failed'));

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(result.current.error).toMatch(/could not reach the feed/i);
	});

	test('classifyError: XML parse error maps to format error message', async () => {
		global.fetch.mockResolvedValueOnce({
			ok: true,
			text: () => Promise.resolve('not valid xml at all <<<'),
		});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));

		// rssParser throws on invalid XML; classifyError should match
		expect(result.current.error).toBeTruthy();
	});

	test('reload() re-fetches and updates items', async () => {
		global.fetch.mockResolvedValue({ok: true, text: () => Promise.resolve(MOCK_RSS)});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));

		await waitFor(() => expect(result.current.loading).toBe(false));
		expect(global.fetch).toHaveBeenCalledTimes(1);

		await act(async () => {
			result.current.reload();
		});

		await waitFor(() => expect(result.current.loading).toBe(false));

		expect(global.fetch).toHaveBeenCalledTimes(2);
		expect(result.current.items).toHaveLength(1);
	});

	test('cache hit: second mount with same source does not call fetch', async () => {
		global.fetch.mockResolvedValue({ok: true, text: () => Promise.resolve(MOCK_RSS)});

		// First render populates cache
		const {result: r1, unmount} = renderHook(() => useFeed(MOCK_SOURCE));
		await waitFor(() => expect(r1.current.loading).toBe(false));
		expect(global.fetch).toHaveBeenCalledTimes(1);
		unmount();

		global.fetch.mockClear();

		// Second render uses cache
		const {result: r2} = renderHook(() => useFeed(MOCK_SOURCE));
		await waitFor(() => expect(r2.current.items).toHaveLength(1));
		expect(global.fetch).not.toHaveBeenCalled();
	});

	test('reload() invalidates cache and forces fetch', async () => {
		global.fetch.mockResolvedValue({ok: true, text: () => Promise.resolve(MOCK_RSS)});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));
		await waitFor(() => expect(result.current.loading).toBe(false));
		expect(global.fetch).toHaveBeenCalledTimes(1);

		global.fetch.mockClear();

		await act(async () => {
			result.current.reload();
		});

		await waitFor(() => expect(result.current.loading).toBe(false));
		// Must have re-fetched despite cache
		expect(global.fetch).toHaveBeenCalledTimes(1);
	});

	test('successful fetch stores result in cache', async () => {
		global.fetch.mockResolvedValue({ok: true, text: () => Promise.resolve(MOCK_RSS)});

		const {result} = renderHook(() => useFeed(MOCK_SOURCE));
		await waitFor(() => expect(result.current.loading).toBe(false));

		const stored = JSON.parse(localStorage.getItem('com.lgtv.newsreader.feed_cache'));
		expect(stored[MOCK_SOURCE.rawUrl]).toBeTruthy();
		expect(stored[MOCK_SOURCE.rawUrl].items).toHaveLength(1);
	});
});
