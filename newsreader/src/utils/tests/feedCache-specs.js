/* global localStorage */
import {getCachedFeed, setCachedFeed, invalidateFeedCache} from '../feedCache';
import {TIMEOUTS} from '../../constants';

const STORAGE_KEY = 'com.lgtv.newsreader.feed_cache';
const URL = 'https://feed.example.com/rss';
const ITEMS = [{title: 'Article 1', link: 'https://example.com/1'}];

describe('feedCache', () => {
	beforeEach(() => {
		localStorage.clear();
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	// ─── getCachedFeed ───────────────────────────────────────────────────────────

	test('getCachedFeed returns null when cache is empty', () => {
		expect(getCachedFeed(URL)).toBeNull();
	});

	test('getCachedFeed returns items when within TTL', () => {
		setCachedFeed(URL, ITEMS);
		jest.advanceTimersByTime(TIMEOUTS.FEED_CACHE_TTL_MS - 1000);

		const result = getCachedFeed(URL);
		expect(result).toEqual(ITEMS);
	});

	test('getCachedFeed returns null when TTL has expired', () => {
		setCachedFeed(URL, ITEMS);
		jest.advanceTimersByTime(TIMEOUTS.FEED_CACHE_TTL_MS + 1);

		expect(getCachedFeed(URL)).toBeNull();
	});

	test('getCachedFeed returns null for unknown URL even if other URLs are cached', () => {
		setCachedFeed('https://other.com/rss', ITEMS);
		expect(getCachedFeed(URL)).toBeNull();
	});

	test('getCachedFeed returns empty array when cached items is []', () => {
		setCachedFeed(URL, []);
		expect(getCachedFeed(URL)).toEqual([]);
	});

	// ─── setCachedFeed ───────────────────────────────────────────────────────────

	test('setCachedFeed persists items and timestamp to localStorage', () => {
		const now = Date.now();
		setCachedFeed(URL, ITEMS);

		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
		expect(stored[URL].items).toEqual(ITEMS);
		expect(stored[URL].timestamp).toBeGreaterThanOrEqual(now);
	});

	test('setCachedFeed overwrites existing cache entry for same URL', () => {
		const original = [{title: 'Old'}];
		const updated = [{title: 'New'}];

		setCachedFeed(URL, original);
		setCachedFeed(URL, updated);

		expect(getCachedFeed(URL)).toEqual(updated);
	});

	test('setCachedFeed does not throw when localStorage.setItem throws', () => {
		const originalSetItem = localStorage.setItem.bind(localStorage);
		localStorage.setItem = jest.fn(() => { throw new Error('Full'); });

		expect(() => setCachedFeed(URL, ITEMS)).not.toThrow();

		localStorage.setItem = originalSetItem;
	});

	// ─── invalidateFeedCache ─────────────────────────────────────────────────────

	test('invalidateFeedCache removes the entry for a specific URL', () => {
		setCachedFeed(URL, ITEMS);
		invalidateFeedCache(URL);

		expect(getCachedFeed(URL)).toBeNull();
	});

	test('invalidateFeedCache does not affect other cached URLs', () => {
		const otherUrl = 'https://other.com/rss';
		setCachedFeed(URL, ITEMS);
		setCachedFeed(otherUrl, ITEMS);

		invalidateFeedCache(URL);

		expect(getCachedFeed(otherUrl)).toEqual(ITEMS);
	});

	test('invalidateFeedCache is a no-op for unknown URL', () => {
		expect(() => invalidateFeedCache('https://unknown.com')).not.toThrow();
	});
});
