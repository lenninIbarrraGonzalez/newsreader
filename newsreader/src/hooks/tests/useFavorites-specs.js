/* global localStorage */
import {renderHook, act} from '@testing-library/react';
import {useFavorites} from '../useFavorites';

const STORAGE_KEY = 'com.lgtv.newsreader.favorites';

const mockArticle = (overrides = {}) => ({
	title: 'Test Article',
	link: 'https://example.com/article',
	description: 'Article description',
	pubDate: '6 abr 2026',
	imageUrl: 'https://example.com/img.jpg',
	...overrides,
});

describe('useFavorites', () => {
	beforeEach(() => {
		localStorage.clear();
	});

	test('initializes with empty array when localStorage is empty', () => {
		const {result} = renderHook(() => useFavorites());
		expect(result.current.favorites).toEqual([]);
	});

	test('initializes from existing localStorage data', () => {
		const existing = [{id: 'src::https://x.com', title: 'Saved', link: 'https://x.com'}];
		localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

		const {result} = renderHook(() => useFavorites());
		expect(result.current.favorites).toHaveLength(1);
		expect(result.current.favorites[0].title).toBe('Saved');
	});

	test('returns empty array when localStorage contains invalid JSON', () => {
		localStorage.setItem(STORAGE_KEY, 'not-json{{{');
		const {result} = renderHook(() => useFavorites());
		expect(result.current.favorites).toEqual([]);
	});

	test('addFavorite adds article to favorites', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'source-id', 'Source Label');
		});

		expect(result.current.favorites).toHaveLength(1);
		expect(result.current.favorites[0].title).toBe('Test Article');
	});

	test('addFavorite persists to localStorage', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'source-id', 'Source Label');
		});

		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
		expect(stored).toHaveLength(1);
	});

	test('addFavorite stores correct metadata', () => {
		const {result} = renderHook(() => useFavorites());
		const article = mockArticle();

		act(() => {
			result.current.addFavorite(article, 'src-1', 'My Source');
		});

		const fav = result.current.favorites[0];
		expect(fav.id).toBe('src-1::https://example.com/article');
		expect(fav.sourceId).toBe('src-1');
		expect(fav.sourceLabel).toBe('My Source');
		expect(fav.savedAt).toBeTruthy();
	});

	test('addFavorite does not duplicate existing entry', () => {
		const {result} = renderHook(() => useFavorites());
		const article = mockArticle();

		act(() => {
			result.current.addFavorite(article, 'src', 'Label');
			result.current.addFavorite(article, 'src', 'Label');
		});

		expect(result.current.favorites).toHaveLength(1);
	});

	test('addFavorite truncates description to 300 chars', () => {
		const {result} = renderHook(() => useFavorites());
		const longDesc = 'x'.repeat(500);

		act(() => {
			result.current.addFavorite(mockArticle({description: longDesc}), 'src', 'Label');
		});

		expect(result.current.favorites[0].description.length).toBe(300);
	});

	test('addFavorite handles null description gracefully', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle({description: null}), 'src', 'Label');
		});

		expect(result.current.favorites[0].description).toBe('');
	});

	test('addFavorite respects MAX_FAVORITES limit of 100', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			for (let i = 0; i < 110; i++) {
				result.current.addFavorite(
					mockArticle({link: `https://example.com/${i}`}),
					'src',
					'Label'
				);
			}
		});

		expect(result.current.favorites).toHaveLength(100);
	});

	test('removeFavorite removes the correct entry', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'src', 'Label');
		});

		const id = result.current.favorites[0].id;

		act(() => {
			result.current.removeFavorite(id);
		});

		expect(result.current.favorites).toHaveLength(0);
	});

	test('removeFavorite updates localStorage', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'src', 'Label');
		});

		const id = result.current.favorites[0].id;

		act(() => {
			result.current.removeFavorite(id);
		});

		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
		expect(stored).toHaveLength(0);
	});

	test('removeFavorite with non-existent id does nothing', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'src', 'Label');
		});

		act(() => {
			result.current.removeFavorite('does-not-exist');
		});

		expect(result.current.favorites).toHaveLength(1);
	});

	test('isFavorite returns true for saved article', () => {
		const {result} = renderHook(() => useFavorites());
		const article = mockArticle();

		act(() => {
			result.current.addFavorite(article, 'src-1', 'Label');
		});

		expect(result.current.isFavorite(article.link, 'src-1')).toBe(true);
	});

	test('isFavorite returns false for unsaved article', () => {
		const {result} = renderHook(() => useFavorites());

		expect(result.current.isFavorite('https://not-saved.com', 'src-1')).toBe(false);
	});

	test('isFavorite returns false after removal', () => {
		const {result} = renderHook(() => useFavorites());
		const article = mockArticle();

		act(() => {
			result.current.addFavorite(article, 'src-1', 'Label');
		});

		const id = result.current.favorites[0].id;

		act(() => {
			result.current.removeFavorite(id);
		});

		expect(result.current.isFavorite(article.link, 'src-1')).toBe(false);
	});

	test('clearAll empties favorites array', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'src', 'Label');
			result.current.addFavorite(mockArticle({link: 'https://example.com/b'}), 'src', 'Label');
		});

		act(() => {
			result.current.clearAll();
		});

		expect(result.current.favorites).toHaveLength(0);
	});

	test('clearAll stores empty array in localStorage', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'src', 'Label');
		});

		act(() => {
			result.current.clearAll();
		});

		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
		expect(stored).toEqual([]);
	});

	test('does not crash when localStorage.setItem throws', () => {
		const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('Storage full');
		});

		const {result} = renderHook(() => useFavorites());

		expect(() => {
			act(() => {
				result.current.addFavorite(mockArticle(), 'src', 'Label');
			});
		}).not.toThrow();

		// State is NOT updated when save fails (consistency between memory and storage)
		expect(result.current.favorites).toHaveLength(0);

		spy.mockRestore();
	});

	test('saveError is null initially', () => {
		const {result} = renderHook(() => useFavorites());
		expect(result.current.saveError).toBeNull();
	});

	test('saveError is null after a successful addFavorite', () => {
		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'src', 'Label');
		});

		expect(result.current.saveError).toBeNull();
	});

	test('saveError is set when localStorage.setItem throws', () => {
		const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('Storage full');
		});

		const {result} = renderHook(() => useFavorites());

		act(() => {
			result.current.addFavorite(mockArticle(), 'src', 'Label');
		});

		expect(result.current.saveError).toBeTruthy();
		expect(result.current.saveError).toMatch(/storage/i);

		spy.mockRestore();
	});
});
