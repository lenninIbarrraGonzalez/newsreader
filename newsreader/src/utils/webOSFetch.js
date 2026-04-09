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
			onFailure: (err) => {
				clearTimeout(timer);
				reject(new Error(err.errorText || 'webOS Luna service failed'));
			},
		});
	});
}
