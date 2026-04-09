export const PANELS = {
	SOURCES: 0,
	FEED: 1,
	DETAIL: 2,
	FAVORITES: 3,
};

export const STORAGE_KEYS = {
	FAVORITES: 'com.lgtv.newsreader.favorites',
	FEED_CACHE: 'com.lgtv.newsreader.feed_cache',
};

export const LIMITS = {
	MAX_FAVORITES: 100,
	DESC_TRUNCATE: 300,
	FEED_MAX_ITEMS: 30,
	FEED_DESC_MAX_LENGTH: 2000,
	MIN_PARAGRAPH_LENGTH: 60,
	MIN_ARTICLE_LENGTH: 200,
	MAX_RESPONSE_BYTES: 2 * 1024 * 1024, // 2 MB
};

export const TIMEOUTS = {
	FEED_MS: 10000,
	ARTICLE_MS: 8000,
	FEED_CACHE_TTL_MS: 5 * 60 * 1000, // 5 minutes
};

export const CATEGORY_COLORS = {
	World: '#2196f3',
	Tech: '#9c27b0',
	Reddit: '#ff5722',
	Science: '#4caf50',
	default: '#555',
};

export const ITEM_SIZE = 180;
