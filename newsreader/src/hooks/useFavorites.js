/* global localStorage */
import {useState, useCallback, useRef} from 'react';
import {STORAGE_KEYS, LIMITS} from '../constants';

function load () {
	try {
		const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
}

function save (items) {
	try {
		localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(items));
		return true;
	} catch {
		return false; // storage full or unavailable
	}
}

export function useFavorites () {
	const [favorites, setFavorites] = useState(() => load());
	const [saveError, setSaveError] = useState(null);
	// Ref captures save result inside functional updater (runs synchronously in React)
	const saveResultRef = useRef(true);

	const addFavorite = useCallback((article, sourceId, sourceLabel) => {
		saveResultRef.current = true;
		setSaveError(null);
		setFavorites(prev => {
			const id = `${sourceId}::${article.link}`;
			if (prev.some(f => f.id === id)) return prev;
			// Store only essential metadata to reduce localStorage usage
			const entry = {
				id,
				title: article.title,
				link: article.link,
				imageUrl: article.imageUrl,
				pubDate: article.pubDate,
				description: article.description ? article.description.slice(0, LIMITS.DESC_TRUNCATE) : '',
				sourceId,
				sourceLabel,
				savedAt: new Date().toISOString(),
			};
			const next = [entry, ...prev].slice(0, LIMITS.MAX_FAVORITES);
			const saved = save(next);
			saveResultRef.current = saved;
			if (!saved) setSaveError('Could not save to storage. Storage may be full.');
			return saved ? next : prev;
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

	return {favorites, addFavorite, removeFavorite, isFavorite, clearAll, saveError};
}
