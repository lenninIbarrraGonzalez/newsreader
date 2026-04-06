import {useState, useEffect, useCallback} from 'react';
import {parseRss} from '../services/rssParser';

const PROXIES = [
	{
		// corsproxy.io: retorna XML crudo directamente
		buildUrl: (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
		extractXml: async (res) => res.text(),
	},
	{
		// allorigins.win: retorna JSON con { contents: "<xml>" }
		buildUrl: (url) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
		extractXml: async (res) => {
			const json = await res.json();
			return json.contents || '';
		},
	},
	{
		// allorigins raw: retorna el contenido directamente
		buildUrl: (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
		extractXml: async (res) => res.text(),
	},
];

async function fetchFeed (rawUrl) {
	let lastError = null;

	for (const proxy of PROXIES) {
		try {
			const res = await fetch(proxy.buildUrl(rawUrl));
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const xmlString = await proxy.extractXml(res);
			if (!xmlString || xmlString.trim().length === 0) throw new Error('Empty response');
			return parseRss(xmlString);
		} catch (err) {
			lastError = err;
		}
	}

	throw new Error(lastError?.message || 'All proxies failed');
}

export function useFeed (source) {
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const load = useCallback(async () => {
		if (!source) return;
		setLoading(true);
		setError(null);
		try {
			const results = await fetchFeed(source.rawUrl);
			setItems(results);
		} catch (err) {
			setError(err.message || 'Failed to load feed');
			setItems([]);
		} finally {
			setLoading(false);
		}
	}, [source]);

	useEffect(() => {
		load();
	}, [load]);

	return {items, loading, error, reload: load};
}
