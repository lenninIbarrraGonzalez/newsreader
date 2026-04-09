import LS2Request from '@enact/webos/LS2Request';

// Returns true when running on a webOS TV device.
export const isWebOS = () => typeof window !== 'undefined' && Boolean(window.PalmSystem);

// Makes an HTTP GET request through the webOS Luna service layer (com.webos.service.http).
// This bypasses CORS entirely — no third-party proxies needed on device.
// Resolves with the response body as a string, or rejects on failure/timeout.
export function webOSFetch (url, timeoutMs = 10000) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(
			() => reject(new Error('webOS fetch timed out')),
			timeoutMs
		);

		new LS2Request().send({
			service: 'luna://com.webos.service.http',
			method: 'get',
			parameters: {url, timeout: Math.floor(timeoutMs / 1000)},
			onSuccess: (res) => {
				clearTimeout(timer);
				if (res.body) {
					resolve(res.body);
				} else {
					reject(new Error('Empty webOS response'));
				}
			},
			onFailure: async (err) => {
				clearTimeout(timer);
				// Luna service unavailable on this TV model — fall back to native fetch.
				// Packaged webOS apps can make cross-origin requests without CORS restrictions.
				try {
					const controller = new AbortController();
					const fetchTimer = setTimeout(() => controller.abort(), timeoutMs);
					try {
						const res = await fetch(url, {signal: controller.signal});
						clearTimeout(fetchTimer);
						if (!res.ok) throw new Error(`HTTP ${res.status}`);
						const body = await res.text();
						if (!body || body.trim().length === 0) throw new Error('Empty response');
						resolve(body);
					} catch (fetchErr) {
						clearTimeout(fetchTimer);
						throw fetchErr;
					}
				} catch (fetchErr) {
					reject(new Error(fetchErr.message || err.errorText || 'webOS HTTP failed'));
				}
			},
		});
	});
}
