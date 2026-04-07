import {parseRss} from '../rssParser';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeRss2 (items = []) {
	const itemsXml = items
		.map(
			({title = 'Title', link = 'https://x.com', description = 'Desc', pubDate = '', extra = ''}) =>
				`<item>
          <title>${title}</title>
          <link>${link}</link>
          <description>${description}</description>
          ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ''}
          ${extra}
        </item>`
		)
		.join('');
	return `<?xml version="1.0"?><rss version="2.0"><channel>${itemsXml}</channel></rss>`;
}

function makeAtom (entries = []) {
	const entriesXml = entries
		.map(
			({title = 'Title', href = 'https://x.com', summary = 'Desc', updated = '', extra = ''}) =>
				`<entry>
          <title>${title}</title>
          <link rel="alternate" href="${href}"/>
          <summary>${summary}</summary>
          ${updated ? `<updated>${updated}</updated>` : ''}
          ${extra}
        </entry>`
		)
		.join('');
	return `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">${entriesXml}</feed>`;
}

// ─── parseRss — RSS 2.0 ───────────────────────────────────────────────────────

describe('parseRss — RSS 2.0', () => {
	test('returns array with correct structure', () => {
		const xml = makeRss2([{title: 'Article 1', link: 'https://a.com', description: 'Body'}]);
		const items = parseRss(xml);
		expect(items).toHaveLength(1);
		expect(items[0]).toMatchObject({
			id: 'https://a.com',
			title: 'Article 1',
			link: 'https://a.com',
		});
		expect(typeof items[0].description).toBe('string');
		expect(typeof items[0].pubDate).toBe('string');
	});

	test('strips HTML from description', () => {
		const xml = makeRss2([{description: '<p>Hello <b>world</b></p>'}]);
		const items = parseRss(xml);
		expect(items[0].description).toBe('Hello world');
	});

	test('truncates description > 2000 chars with ellipsis', () => {
		const longDesc = 'a'.repeat(2100);
		const xml = makeRss2([{description: longDesc}]);
		const items = parseRss(xml);
		expect(items[0].description.length).toBeLessThanOrEqual(2001);
		expect(items[0].description.endsWith('…')).toBe(true);
	});

	test('does not truncate description ≤ 2000 chars', () => {
		const shortDesc = 'b'.repeat(1999);
		const xml = makeRss2([{description: shortDesc}]);
		const items = parseRss(xml);
		expect(items[0].description).toBe(shortDesc);
		expect(items[0].description.endsWith('…')).toBe(false);
	});

	test('uses guid as id when link is absent', () => {
		const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
      <item><title>T</title><guid>guid-123</guid></item>
    </channel></rss>`;
		const items = parseRss(xml);
		expect(items[0].id).toBe('guid-123');
	});

	test('falls back to index string when no link/guid', () => {
		const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
      <item><title>T</title></item>
    </channel></rss>`;
		const items = parseRss(xml);
		expect(items[0].id).toBe('0');
	});

	test('formats pubDate correctly', () => {
		const xml = makeRss2([{pubDate: 'Mon, 06 Apr 2026 00:00:00 GMT'}]);
		const items = parseRss(xml);
		expect(items[0].pubDate).toBeTruthy();
		expect(items[0].pubDate).toContain('2026');
	});

	test('returns empty pubDate when absent', () => {
		const xml = makeRss2([{pubDate: ''}]);
		const items = parseRss(xml);
		expect(items[0].pubDate).toBe('');
	});

	test('caps items at 30', () => {
		const many = Array.from({length: 35}, (_, i) => ({title: `T${i}`, link: `https://x.com/${i}`}));
		const xml = makeRss2(many);
		const items = parseRss(xml);
		expect(items).toHaveLength(30);
	});

	test('returns empty array when channel has no items', () => {
		const xml = `<?xml version="1.0"?><rss version="2.0"><channel></channel></rss>`;
		const items = parseRss(xml);
		expect(items).toHaveLength(0);
	});
});

// ─── parseRss — Atom ─────────────────────────────────────────────────────────

describe('parseRss — Atom feed', () => {
	test('detects Atom feed and returns items', () => {
		const xml = makeAtom([{title: 'Atom Article', href: 'https://atom.com/1', summary: 'Summary text'}]);
		const items = parseRss(xml);
		expect(items).toHaveLength(1);
		expect(items[0].title).toBe('Atom Article');
		expect(items[0].link).toBe('https://atom.com/1');
	});

	test('Atom: uses <id> when no link href', () => {
		const xml = `<?xml version="1.0"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <entry>
          <title>T</title>
          <id>https://atom.com/id</id>
          <summary>S</summary>
        </entry>
      </feed>`;
		const items = parseRss(xml);
		expect(items[0].link).toBe('https://atom.com/id');
	});

	test('Atom: strips HTML from summary', () => {
		const xml = makeAtom([{summary: '<div>Clean <em>text</em></div>'}]);
		const items = parseRss(xml);
		expect(items[0].description).toBe('Clean text');
	});

	test('Atom: uses updated date', () => {
		const xml = makeAtom([{updated: '2026-04-06T12:00:00Z'}]);
		const items = parseRss(xml);
		expect(items[0].pubDate).toContain('2026');
	});

	test('Atom: falls back to index string when no link/id', () => {
		const xml = `<?xml version="1.0"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <entry><title>T</title><summary>S</summary></entry>
      </feed>`;
		const items = parseRss(xml);
		expect(items[0].id).toBe('0');
	});
});

// ─── parseRss — error handling ───────────────────────────────────────────────

describe('parseRss — error handling', () => {
	test('throws on malformed XML', () => {
		// jsdom's DOMParser adds a parsererror element for truly broken XML
		// We simulate this with a string that triggers the error path
		const invalidXml = '<<<not xml at all>>>';
		expect(() => parseRss(invalidXml)).toThrow();
	});
});

// ─── image extraction ─────────────────────────────────────────────────────────

describe('parseRss — image extraction', () => {
	test('extracts image from element named "content" with url attribute', () => {
		// getImageFromItem uses querySelector('content') — works with any element named "content"
		const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
      <item>
        <title>T</title><link>https://x.com</link>
        <content url="https://img.com/photo.jpg" medium="image"/>
      </item>
    </channel></rss>`;
		const items = parseRss(xml);
		expect(items[0].imageUrl).toBe('https://img.com/photo.jpg');
	});

	test('extracts image from element named "thumbnail" with url attribute', () => {
		// getImageFromItem uses querySelector('thumbnail')
		const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
      <item>
        <title>T</title><link>https://x.com</link>
        <thumbnail url="https://img.com/thumb.jpg"/>
      </item>
    </channel></rss>`;
		const items = parseRss(xml);
		expect(items[0].imageUrl).toBe('https://img.com/thumb.jpg');
	});

	test('extracts image from enclosure with image type', () => {
		const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
      <item>
        <title>T</title><link>https://x.com</link>
        <enclosure url="https://img.com/photo.png" type="image/png" length="1234"/>
      </item>
    </channel></rss>`;
		const items = parseRss(xml);
		expect(items[0].imageUrl).toBe('https://img.com/photo.png');
	});

	test('does not extract enclosure with non-image type', () => {
		const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
      <item>
        <title>T</title><link>https://x.com</link>
        <enclosure url="https://audio.com/pod.mp3" type="audio/mpeg" length="1234"/>
        <description>No image here</description>
      </item>
    </channel></rss>`;
		const items = parseRss(xml);
		expect(items[0].imageUrl).toBeNull();
	});

	test('extracts image URL from description via regex', () => {
		const xml = makeRss2([{
			description: 'Check this out https://cdn.example.com/img/photo.jpg great article',
		}]);
		const items = parseRss(xml);
		expect(items[0].imageUrl).toBe('https://cdn.example.com/img/photo.jpg');
	});

	test('returns null when no image found', () => {
		const xml = makeRss2([{description: 'No image here'}]);
		const items = parseRss(xml);
		expect(items[0].imageUrl).toBeNull();
	});
});
