const extension = globalThis.browser ?? chrome;
const MAX_RANGE = 4 * 1024 * 1024;
const origin = 'https://debridmediamanager.com';

function onBooks(href) {
	try {
		const url = new URL(href);
		return url.origin === origin && url.pathname === '/books';
	} catch {
		return false;
	}
}

async function canRead(provider) {
	if (provider === undefined) return true;
	if (provider !== 'ad' && provider !== 'rd') return false;
	const pattern =
		provider === 'rd'
			? 'https://*.download.real-debrid.com/*'
			: 'https://*.debrid.it/*';
	return extension.permissions.contains({ origins: [pattern] });
}

function providerFile(value) {
	if (typeof value !== 'string' || value.length > 8192) return;
	const url = new URL(value);
	if (
		url.protocol !== 'https:' ||
		url.username ||
		url.password ||
		url.port ||
		url.hash
	)
		return;
	if (/^[a-z0-9-]+\.debrid\.it$/.test(url.hostname)) {
		if (url.pathname === '/dl' && /^\?file=[\w-]+$/.test(url.search))
			return url;
		if (!url.search && /^\/dl\/[\w-]+\/[^/]+$/.test(url.pathname))
			return url;
	}
	if (
		/^[a-z0-9-]+\.download\.real-debrid\.com$/.test(url.hostname) &&
		!url.search &&
		/^\/d\/(?:[\w-]{13}|[\w-]{16})(?:\/[^/]+)?$/.test(url.pathname)
	)
		return url;
}

// Chromium serializes runtime messages as JSON. Encode in multiples of three
// so only the last chunk can contain padding.
function encode(bytes) {
	let value = '';
	const step = 3 * 8192;
	for (let i = 0; i < bytes.length; i += step) {
		value += btoa(String.fromCharCode(...bytes.subarray(i, i + step)));
	}
	return value;
}

async function read({ url, start, end }) {
	if (
		!Number.isSafeInteger(start) ||
		!Number.isSafeInteger(end) ||
		start < 0 ||
		end < start ||
		end - start >= MAX_RANGE
	)
		return;
	const file = providerFile(url);
	if (
		!file ||
		!(await extension.permissions.contains({
			origins: [file.origin + '/*'],
		}))
	)
		return;

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 20000);
	try {
		const res = await fetch(file.href, {
			headers: { Range: 'bytes=' + start + '-' + end },
			credentials: 'omit',
			redirect: 'error',
			cache: 'no-store',
			referrerPolicy: 'no-referrer',
			signal: controller.signal,
		});
		const size = end - start + 1;
		const range = /^bytes (\d+)-(\d+)\/(\d+)$/i.exec(
			res.headers.get('content-range')
		);
		const length = res.headers.get('content-length');
		if (
			res.status !== 206 ||
			!range ||
			range[1] !== String(start) ||
			range[2] !== String(end) ||
			!Number.isSafeInteger(Number(range[3])) ||
			Number(range[3]) <= end ||
			(length !== null && length !== String(size)) ||
			(res.headers.get('content-encoding') || 'identity') !== 'identity'
		)
			return;
		const bytes = new Uint8Array(size);
		const reader = res.body.getReader();
		let offset = 0;
		while (true) {
			const { value, done } = await reader.read();
			if (done) break;
			if (value.byteLength > size - offset) return;
			bytes.set(value, offset);
			offset += value.byteLength;
		}
		if (offset === size) return encode(bytes);
	} finally {
		clearTimeout(timer);
		controller.abort();
	}
}

extension.runtime.onMessage.addListener((message, sender, respond) => {
	// Chromium keeps sender.url at the page that loaded the content script.
	// sender.tab.url tracks history.pushState, including leaving Books.
	if (
		message?.type !== 'dmm-books-request' ||
		sender.id !== extension.runtime.id ||
		!sender.tab ||
		sender.frameId !== 0 ||
		!sender.url?.startsWith(origin + '/') ||
		!onBooks(sender.tab.url ?? sender.url)
	)
		return;
	if (message.op === 'ping') {
		canRead(message.provider).then(
			(ok) => respond({ ok }),
			() => respond({ ok: false })
		);
		return true;
	}
	if (message.op !== 'read') return;
	read(message).then(
		(data) => respond(data ? { ok: true, data } : { ok: false }),
		() => respond({ ok: false })
	);
	return true;
});
