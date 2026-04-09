import {fetchArticleText} from '../articleFetcher';

// AbortSignal.timeout is not available in jsdom — polyfill it
beforeAll(() => {
	if (typeof AbortSignal !== 'undefined' && !AbortSignal.timeout) {
		AbortSignal.timeout = jest.fn(() => new AbortController().signal);
	} else if (typeof AbortSignal !== 'undefined') {
		jest.spyOn(AbortSignal, 'timeout').mockReturnValue(new AbortController().signal);
	}
});

afterAll(() => {
	if (AbortSignal.timeout && AbortSignal.timeout.mockRestore) {
		AbortSignal.timeout.mockRestore();
	}
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeHtml (bodyContent) {
	return `<!DOCTYPE html><html><body>${bodyContent}</body></html>`;
}

function makeParagraphs (count, length = 80) {
	return Array.from({length: count}, (_, i) => `<p>${'Lorem ipsum '.repeat(Math.ceil(length / 12))} #${i}</p>`).join('');
}

function makeOkResponse (html) {
	return {
		ok: true,
		text: jest.fn().mockResolvedValue(html),
		// allorigins-json proxy calls res.json(), so include it too
		json: jest.fn().mockResolvedValue({contents: html}),
	};
}

function makeErrorResponse (status = 500) {
	return {ok: false, status};
}

// ─── fetchArticleText ─────────────────────────────────────────────────────────

describe('fetchArticleText', () => {
	beforeEach(() => {
		global.fetch = jest.fn();
	});

	afterEach(() => {
		delete global.fetch;
	});

	test('returns text when first proxy succeeds with article content', async () => {
		const html = makeHtml(`<article>${makeParagraphs(5, 100)}</article>`);
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).not.toBeNull();
		expect(result.length).toBeGreaterThan(200);
	});

	test('falls back to second proxy when first returns HTTP 500', async () => {
		const html = makeHtml(`<article>${makeParagraphs(5, 100)}</article>`);
		global.fetch
			.mockResolvedValueOnce(makeErrorResponse(500))
			.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).not.toBeNull();
		expect(global.fetch).toHaveBeenCalledTimes(2);
	});

	test('returns null when all proxies fail with HTTP error', async () => {
		global.fetch
			.mockResolvedValueOnce(makeErrorResponse(500))
			.mockResolvedValueOnce(makeErrorResponse(503))
			.mockResolvedValueOnce(makeErrorResponse(502));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).toBeNull();
	});

	test('returns null when extracted text is less than 200 chars', async () => {
		const html = makeHtml('<article><p>Short text.</p></article>');
		global.fetch
			.mockResolvedValueOnce(makeOkResponse(html))
			.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).toBeNull();
	});

	test('returns null when all proxies throw (network error)', async () => {
		global.fetch.mockRejectedValue(new Error('Network error'));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).toBeNull();
	});

	test('returns null when AbortError thrown (timeout)', async () => {
		const abortError = new DOMException('The operation was aborted.', 'AbortError');
		global.fetch.mockRejectedValue(abortError);

		const result = await fetchArticleText('https://example.com/article');

		expect(result).toBeNull();
	});

	test('removes script and style elements from extracted text', async () => {
		const html = makeHtml(`
      <article>
        <script>alert('xss')</script>
        <style>.foo { color: red }</style>
        ${makeParagraphs(5, 100)}
      </article>
    `);
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).not.toContain('alert');
		expect(result).not.toContain('color: red');
	});

	test('removes nav, header, footer from extracted text', async () => {
		const html = makeHtml(`
      <nav>Navigation menu item</nav>
      <header>Site header content</header>
      <footer>Footer copyright text</footer>
      <article>${makeParagraphs(5, 100)}</article>
    `);
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).not.toContain('Navigation menu item');
		expect(result).not.toContain('Site header content');
		expect(result).not.toContain('Footer copyright text');
	});

	test('removes elements with advertisement class', async () => {
		const html = makeHtml(`
      <article>
        <div class="advertisement">Buy now!</div>
        ${makeParagraphs(5, 100)}
      </article>
    `);
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).not.toContain('Buy now!');
	});

	test('uses <article> container over <main>', async () => {
		const articleContent = 'ARTICLE_UNIQUE_MARKER';
		const mainContent = 'MAIN_UNIQUE_MARKER';
		// Use enough paragraphs so total text > 200 chars
		const articleParas = `<p>${articleContent} ${'x'.repeat(80)}</p><p>${'More article text here that is definitely longer than sixty characters.'}</p><p>${'Third paragraph in the article body for extra coverage of the feature.'}</p>`;
		const html = makeHtml(`
      <main><p>${mainContent} ${'x'.repeat(80)}</p></main>
      <article>${articleParas}</article>
    `);
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).toContain(articleContent);
		expect(result).not.toContain(mainContent);
	});

	test('falls back to <main> when no <article>', async () => {
		const html = makeHtml(`<main>${makeParagraphs(5, 100)}</main>`);
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).not.toBeNull();
		expect(result.length).toBeGreaterThan(200);
	});

	test('falls back to body when no semantic container found', async () => {
		const html = makeHtml(makeParagraphs(5, 100));
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).not.toBeNull();
	});

	test('filters out paragraphs shorter than 60 chars', async () => {
		// Need enough long paragraphs to pass the 200 char total threshold
		const longPara = 'This is a sufficiently long paragraph that exceeds sixty characters for sure.';
		const html = makeHtml(`
      <article>
        <p>Too short.</p>
        <p>${longPara}</p>
        <p>${longPara} Second copy to exceed 200 chars total in extracted result output.</p>
        <p>${longPara} Third copy ensures we exceed the two hundred character threshold.</p>
      </article>
    `);
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).not.toContain('Too short.');
		expect(result).toContain('sufficiently long paragraph');
	});

	test('joins paragraphs with double newline', async () => {
		const para = 'Paragraph with enough text to pass the filter threshold of sixty chars.';
		const html = makeHtml(`
      <article>
        <p>${para}</p>
        <p>${para} (second copy to help reach the 200 char total text threshold)</p>
        <p>${para} (third copy ensures the two hundred character threshold is exceeded)</p>
      </article>
    `);
		global.fetch.mockResolvedValueOnce(makeOkResponse(html));

		const result = await fetchArticleText('https://example.com/article');

		expect(result).toContain('\n\n');
	});
});
