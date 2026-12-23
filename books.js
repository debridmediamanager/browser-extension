// Loaded on the DMM origin so client-side navigation into Books works, too.
(() => {
	const origin = 'https://debridmediamanager.com';
	const onBooks = () =>
		window === window.top &&
		location.origin === origin &&
		location.pathname === '/books';
	const runtime = (globalThis.browser ?? chrome).runtime;

	window.addEventListener('message', async (event) => {
		if (!onBooks() || event.source !== window || event.origin !== origin)
			return;
		const message = event.data;
		if (message?.type !== 'dmm-books-request') return;
		const { id, op, url, start, end, provider } = message;
		if (
			typeof id !== 'string' ||
			!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)
		)
			return;
		const reply = { type: 'dmm-books-response', id, ok: false };
		try {
			const result = await runtime.sendMessage({
				type: 'dmm-books-request',
				id,
				op,
				url,
				start,
				end,
				provider,
			});
			if (result?.ok && op === 'ping') reply.ok = true;
			if (result?.ok && op === 'read') {
				const raw = atob(result.data);
				const bytes = new Uint8Array(raw.length);
				for (let i = 0; i < raw.length; i++)
					bytes[i] = raw.charCodeAt(i);
				reply.bytes = bytes.buffer;
				reply.ok = true;
			}
		} catch {
			// Don't expose provider or browser error details to the page.
		}
		if (onBooks()) window.postMessage(reply, origin);
	});
})();
