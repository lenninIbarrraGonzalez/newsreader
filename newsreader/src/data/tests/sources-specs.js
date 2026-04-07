import {SOURCES} from '../sources';

describe('SOURCES data', () => {
	test('is a non-empty array', () => {
		expect(Array.isArray(SOURCES)).toBe(true);
		expect(SOURCES.length).toBeGreaterThan(0);
	});

	test('every source has an id field', () => {
		SOURCES.forEach((source) => {
			expect(typeof source.id).toBe('string');
			expect(source.id.length).toBeGreaterThan(0);
		});
	});

	test('every source has a label field', () => {
		SOURCES.forEach((source) => {
			expect(typeof source.label).toBe('string');
			expect(source.label.length).toBeGreaterThan(0);
		});
	});

	test('every source has a rawUrl starting with http', () => {
		SOURCES.forEach((source) => {
			expect(typeof source.rawUrl).toBe('string');
			expect(source.rawUrl).toMatch(/^https?:\/\//);
		});
	});

	test('every source has a category field', () => {
		SOURCES.forEach((source) => {
			expect(typeof source.category).toBe('string');
			expect(source.category.length).toBeGreaterThan(0);
		});
	});

	test('all source ids are unique', () => {
		const ids = SOURCES.map((s) => s.id);
		const uniqueIds = new Set(ids);
		expect(uniqueIds.size).toBe(ids.length);
	});

	test('categories are from the known set', () => {
		const validCategories = new Set(['World', 'Tech', 'Reddit', 'Science']);
		SOURCES.forEach((source) => {
			expect(validCategories.has(source.category)).toBe(true);
		});
	});

	test('contains at least one World source', () => {
		expect(SOURCES.some((s) => s.category === 'World')).toBe(true);
	});

	test('contains at least one Tech source', () => {
		expect(SOURCES.some((s) => s.category === 'Tech')).toBe(true);
	});
});
