const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(
	require.resolve('../books-background.js'),
	'utf8'
);
const books = 'https://debridmediamanager.com/books';
const sender = { id: 'self', frameId: 0, tab: { url: books }, url: books };
const read = {
	type: 'dmm-books-request',
	op: 'read',
	start: 2,
	end: 4,
	url: 'https://fixture.debrid.it/dl?file=sample',
};

function setup({
	allowed = true,
	status = 206,
	range = 'bytes 2-4/10',
	body = Buffer.from('abc'),
	headers = {},
	stall = false,
} = {}) {
	let listener;
	const requests = [];
	const browser = {
		runtime: {
			id: 'self',
			onMessage: { addListener: (fn) => (listener = fn) },
		},
		permissions: { contains: async () => allowed },
	};
	const fetch = async (url, options) => {
		requests.push({ url, options });
		if (stall)
			return new Promise((resolve, reject) =>
				options.signal.addEventListener('abort', () =>
					reject(Error('private'))
				)
			);
		return new Response(body, {
			status,
			headers: { 'Content-Range': range, ...headers },
		});
	};
	vm.runInNewContext(source, {
		browser,
		URL,
		AbortController,
		btoa,
		fetch,
		clearTimeout,
		setTimeout: (fn) => setTimeout(fn, 100),
	});
	const send = (msg = read, from = sender) =>
		new Promise((resolve) => {
			if (listener(msg, from, resolve) !== true) resolve(undefined);
		});
	return { requests, send };
}

test('ping still works without host access, reads do not', async () => {
	const { requests, send } = setup({ allowed: false });
	assert.equal((await send({ ...read, op: 'ping' })).ok, true);
	assert.equal(
		(await send({ ...read, op: 'ping', provider: 'ad' })).ok,
		false
	);
	assert.equal(
		(await send({ ...read, op: 'ping', provider: 'rd' })).ok,
		false
	);
	assert.equal((await send()).ok, false);
	assert.equal(requests.length, 0);
});
test('only the top Books document of this installation can ask for data', async () => {
	const { requests, send } = setup();
	for (const change of [
		{ id: 'different' },
		{ url: 'https://debridmediamanager.com.example.org/' },
		{ tab: undefined },
		{ frameId: 1 },
		{ tab: { url: books + '-other' } },
	]) {
		assert.equal(await send(read, { ...sender, ...change }), undefined);
	}
	assert.equal(requests.length, 0);
});
test('rejects invalid URLs and ranges before fetching', async () => {
	const { requests, send } = setup();
	for (const url of [
		'http://a.debrid.it/dl?file=x',
		'https://a.debrid.it:8443/dl?file=x',
		'https://a.debrid.it.evil.example/dl?file=x',
		'https://evil@a.debrid.it/dl?file=x',
		'https://api.real-debrid.com/d/1234567890123',
		'https://a.download.real-debrid.com/d/x',
		'https://a.debrid.it/dl?file=a&other=b',
		'https://a.debrid.it/other?file=x',
		'https://a.debrid.it/dl?file=',
		'https://a.debrid.it/dl?file=x#fragment',
		'bad',
	])
		assert.equal((await send({ ...read, url })).ok, false);
	for (const [start, end] of [
		[-1, 0],
		[1, 0],
		[0, 4194304],
		[1.2, 3],
		[1, Number.MAX_SAFE_INTEGER + 1],
		['0', 1],
	])
		assert.equal((await send({ ...read, start, end })).ok, false);
	assert.equal(requests.length, 0);
});
test('both CDNs and legacy AllDebrid URLs receive only an anonymous range request', async () => {
	const { send, requests } = setup();
	for (const url of [
		read.url,
		'https://a.debrid.it/dl/token/some%20name.tar',
		'https://13-4.download.real-debrid.com/d/1234567890123/book.rar',
		'https://13-4.download.real-debrid.com/d/1234567890123456',
	]) {
		const reply = await send({ ...read, url });
		assert.equal(reply.ok, true);
		assert.equal(atob(reply.data), 'abc');
		const request = requests.at(-1);
		assert.equal(request.url, url);
		assert.equal(request.options.credentials, 'omit');
		assert.equal(request.options.referrerPolicy, 'no-referrer');
		assert.equal(request.options.redirect, 'error');
		assert.equal(request.options.cache, 'no-store');
		assert.deepEqual(Object.entries(request.options.headers), [
			['Range', 'bytes=2-4'],
		]);
	}
});
test('a 4 MiB range at an archive offset survives Chrome JSON messaging', async () => {
	const start = 74169643008,
		size = 4194304,
		end = start + size - 1;
	const body = Buffer.alloc(size, 0xff);
	const { send } = setup({
		body,
		range: 'bytes ' + start + '-' + end + '/525020364800',
	});
	const result = await send({ ...read, start, end });
	assert.deepEqual(Buffer.from(result.data, 'base64'), body);
});
test('aborts bad, stalled, oversized and short responses without forwarding details', async () => {
	for (const change of [
		{ status: 200 },
		{ status: 302 },
		{ range: 'bytes 0-2/10' },
		{ range: 'bytes 2-4/4' },
		{ range: 'bytes 2-4/*' },
		{ body: Buffer.from('ab') },
		{ body: Buffer.from('abcd') },
		{ headers: { 'Content-Length': '4' } },
		{ headers: { 'Content-Encoding': 'gzip' } },
		{ stall: true },
	]) {
		const { send, requests } = setup(change);
		const result = await send();
		assert.equal(JSON.stringify(result), '{"ok":false}');
		assert.equal(requests[0].options.signal.aborted, true);
	}
});
