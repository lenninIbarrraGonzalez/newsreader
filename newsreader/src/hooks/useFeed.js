/* global navigator */
import {useState, useEffect, useCallback} from 'react';
import {parseRss} from '../services/rssParser';
import {proxyFetch} from '../utils/proxyFetch';
import {getCachedFeed, setCachedFeed, invalidateFeedCache} from '../utils/feedCache';

async function fetchFeed (rawUrl) {
	const xmlString = await proxyFetch(rawUrl);
	return parseRss(xmlString);
}

function classifyError (err) {
	const msg = (err.message || '').toLowerCase();
	if (err.name === 'TimeoutError' || err.name === 'AbortError' ||
		msg.includes('abort') || msg.includes('timed out')) {
		return 'Connection timed out. The source may be slow or unreachable.';
	}
	if (!navigator.onLine) {
		return 'No internet connection. Please check your network.';
	}
	if (err.message?.includes('All proxies failed')) {
		return 'Could not reach the feed. Try again later.';
	}
	if (err.message?.toLowerCase().includes('parse') || err.message?.toLowerCase().includes('xml')) {
		return 'The feed format is not supported or is corrupted.';
	}
	return err.message || 'Failed to load feed.';
}

export function useFeed (source) {
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const load = useCallback(async (forceRefresh = false) => {
		if (!source) return;
		if (!forceRefresh) {
			const cached = getCachedFeed(source.rawUrl);
			if (cached) {
				setItems(cached);
				setLoading(false);
				setError(null);
				return;
			}
		}
		if (!navigator.onLine) {
			setError('No internet connection. Please check your network.');
			setItems([]);
			return;
		}
		setLoading(true);
		setError(null);
		try {
			const results = await fetchFeed(source.rawUrl);
			setCachedFeed(source.rawUrl, results);
			setItems(results);
		} catch (err) {
			setError(classifyError(err));
			setItems([]);
		} finally {
			setLoading(false);
		}
	}, [source]);

	const reload = useCallback(() => {
		if (source) invalidateFeedCache(source.rawUrl);
		load(true);
	}, [source, load]);

	useEffect(() => {
		load();
	}, [load]);

	return {items, loading, error, reload};
}
