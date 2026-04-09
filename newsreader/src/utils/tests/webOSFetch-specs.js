import {isWebOS, webOSFetch} from '../webOSFetch';

// ─── Mock LS2Request ──────────────────────────────────────────────────────────

jest.mock('@enact/webos/LS2Request', () => {
	return jest.fn().mockImplementation(() => ({
		send: jest.fn(),
	}));
});

import LS2Request from '@enact/webos/LS2Request';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getLastSendCall () {
	const instance = LS2Request.mock.results[LS2Request.mock.results.length - 1].value;
	return instance.send.mock.calls[0][0];
}

// ─── isWebOS ─────────────────────────────────────────────────────────────────

describe('isWebOS', () => {
	afterEach(() => {
		delete window.PalmSystem;
	});

	test('returns false when PalmSystem is not present', () => {
		expect(isWebOS()).toBe(false);
	});

	test('returns true when window.PalmSystem is defined', () => {
		window.PalmSystem = {};
		expect(isWebOS()).toBe(true);
	});
});

// ─── webOSFetch ───────────────────────────────────────────────────────────────

describe('webOSFetch', () => {
	beforeEach(() => {
		LS2Request.mockClear();
	});

	test('resolves with response body on success', async () => {
		LS2Request.mockImplementationOnce(() => ({
			send: ({onSuccess}) => onSuccess({body: '<rss>content</rss>'}),
		}));

		const result = await webOSFetch('https://feed.example.com/rss');

		expect(result).toBe('<rss>content</rss>');
	});

	test('rejects when onFailure is called', async () => {
		LS2Request.mockImplementationOnce(() => ({
			send: ({onFailure}) => onFailure({errorText: 'Service unavailable'}),
		}));

		await expect(webOSFetch('https://feed.example.com/rss')).rejects.toThrow('Service unavailable');
	});

	test('rejects with fallback message when onFailure has no errorText', async () => {
		LS2Request.mockImplementationOnce(() => ({
			send: ({onFailure}) => onFailure({}),
		}));

		await expect(webOSFetch('https://feed.example.com/rss')).rejects.toThrow('webOS HTTP service failed');
	});

	test('rejects when response body is empty', async () => {
		LS2Request.mockImplementationOnce(() => ({
			send: ({onSuccess}) => onSuccess({body: ''}),
		}));

		await expect(webOSFetch('https://feed.example.com/rss')).rejects.toThrow('Empty webOS response');
	});

	test('rejects when response body is missing', async () => {
		LS2Request.mockImplementationOnce(() => ({
			send: ({onSuccess}) => onSuccess({}),
		}));

		await expect(webOSFetch('https://feed.example.com/rss')).rejects.toThrow('Empty webOS response');
	});

	test('sends correct service and method to LS2Request', async () => {
		LS2Request.mockImplementationOnce(() => ({
			send: jest.fn(({onSuccess}) => onSuccess({body: 'data'})),
		}));

		await webOSFetch('https://example.com/feed');

		const call = getLastSendCall();
		expect(call.service).toBe('luna://com.webos.service.http');
		expect(call.method).toBe('get');
	});

	test('sends the target URL in parameters', async () => {
		const targetUrl = 'https://example.com/rss';
		LS2Request.mockImplementationOnce(() => ({
			send: jest.fn(({onSuccess}) => onSuccess({body: 'data'})),
		}));

		await webOSFetch(targetUrl);

		const call = getLastSendCall();
		expect(call.parameters.url).toBe(targetUrl);
	});

	test('converts timeoutMs to seconds in parameters', async () => {
		LS2Request.mockImplementationOnce(() => ({
			send: jest.fn(({onSuccess}) => onSuccess({body: 'data'})),
		}));

		await webOSFetch('https://example.com/feed', 8000);

		const call = getLastSendCall();
		expect(call.parameters.timeout).toBe(8);
	});

	test('rejects after timeoutMs if LS2Request never responds', async () => {
		jest.useFakeTimers();

		LS2Request.mockImplementationOnce(() => ({
			send: jest.fn(), // never calls onSuccess or onFailure
		}));

		const promise = webOSFetch('https://example.com/feed', 500);

		jest.advanceTimersByTime(500);

		await expect(promise).rejects.toThrow('webOS fetch timeout');

		jest.useRealTimers();
	});
});
