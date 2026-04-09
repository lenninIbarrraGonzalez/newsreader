import {isValidHttpUrl} from '../urlValidator';

describe('isValidHttpUrl — valid URLs', () => {
	test('returns true for http:// URLs', () => {
		expect(isValidHttpUrl('http://example.com')).toBe(true);
	});

	test('returns true for https:// URLs', () => {
		expect(isValidHttpUrl('https://example.com/article')).toBe(true);
	});

	test('returns true for https URL with query string', () => {
		expect(isValidHttpUrl('https://example.com/path?foo=1&bar=2')).toBe(true);
	});

	test('returns true for https URL with port', () => {
		expect(isValidHttpUrl('https://example.com:8080/path')).toBe(true);
	});
});

describe('isValidHttpUrl — invalid protocol URLs', () => {
	test('returns false for javascript: URLs', () => {
		expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
	});

	test('returns false for data: URLs', () => {
		expect(isValidHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
	});

	test('returns false for file: URLs', () => {
		expect(isValidHttpUrl('file:///etc/passwd')).toBe(false);
	});

	test('returns false for ftp: URLs', () => {
		expect(isValidHttpUrl('ftp://files.example.com')).toBe(false);
	});
});

describe('isValidHttpUrl — null/undefined/empty inputs', () => {
	test('returns false for null', () => {
		expect(isValidHttpUrl(null)).toBe(false);
	});

	test('returns false for undefined', () => {
		expect(isValidHttpUrl(undefined)).toBe(false);
	});

	test('returns false for empty string', () => {
		expect(isValidHttpUrl('')).toBe(false);
	});
});

describe('isValidHttpUrl — non-string inputs', () => {
	test('returns false for a number', () => {
		expect(isValidHttpUrl(42)).toBe(false);
	});

	test('returns false for an object', () => {
		expect(isValidHttpUrl({url: 'https://example.com'})).toBe(false);
	});

	test('returns false for an array', () => {
		expect(isValidHttpUrl(['https://example.com'])).toBe(false);
	});
});

describe('isValidHttpUrl — malformed URLs', () => {
	test('returns false for a plain string with no protocol', () => {
		expect(isValidHttpUrl('example.com/path')).toBe(false);
	});

	test('returns false for a random non-URL string', () => {
		expect(isValidHttpUrl('not a url at all')).toBe(false);
	});
});
