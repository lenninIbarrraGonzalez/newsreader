/* global localStorage */
import {useState, useCallback} from 'react';

const STORAGE_KEY = 'com.lgtv.newsreader.favorites';
const MAX_FAVORITES = 100;

function load () {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
}

function save (items) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
	} catch {
		// storage full or unavailable
	}
}

export function useFavorites () {
	const [favorites, setFavorites] = useState(() => load());

	const addFavorite = useCallback((article, sourceId, sourceLabel) => {
		setFavorites(prev => {
			const id = `${sourceId}::${article.link}`;
			if (prev.some(f => f.id === id)) return prev;
			const entry = {
				...article,
				id,
				sourceId,
				sourceLabel,
				savedAt: new Date().toISOString(),
			};
			const next = [entry, ...prev].slice(0, MAX_FAVORITES);
			save(next);
			return next;
		});
	}, []);

	const removeFavorite = useCallback((articleId) => {
		setFavorites(prev => {
			const next = prev.filter(f => f.id !== articleId);
			save(next);
			return next;
		});
	}, []);

	const isFavorite = useCallback((link, sourceId) => {
		const id = `${sourceId}::${link}`;
		return favorites.some(f => f.id === id);
	}, [favorites]);

	const clearAll = useCallback(() => {
		save([]);
		setFavorites([]);
	}, []);

	return {favorites, addFavorite, removeFavorite, isFavorite, clearAll};
}
