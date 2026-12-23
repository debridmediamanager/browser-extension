const { test, expect, chromium } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs');
const https = require('node:https');
const { execFileSync } = require('node:child_process');

// Local fixture only, including the extension worker's fetch. No provider keys,
// no external DNS and no actual Books account in this browser profile.
test('Books reads only the requested bytes through the installed extension after SPA navigation', async ({}, info) => {
	const origin = 'https://debridmediamanager.com';
	const cert = info.outputPath('cert.pem');
	const key = info.outputPath('key.pem');
	fs.mkdirSync(path.dirname(cert), { recursive: true });
	execFileSync(
		'openssl',
		[
			'req',
			'-x509',
			'-newkey',
			'rsa:2048',
			'-nodes',
			'-days',
			'1',
			'-subj',
			'/CN=localhost',
			'-keyout',
			key,
			'-out',
			cert,
		],
		{ stdio: 'ignore' }
	);
	const requests = [];
	const server = https.createServer(
		{ key: fs.readFileSync(key), cert: fs.readFileSync(cert) },
		(req, res) => {
			if (req.headers.host === 'debridmediamanager.com') {
				res.writeHead(200, { 'Content-Type': 'text/html' }).end(
					'<!doctype html><title>DMM</title><p>Books</p>'
				);
				return;
			}
			if (req.headers.host === 'fixture.debrid.it') {
				requests.push(req.headers);
				res.writeHead(206, {
					'Content-Range': 'bytes 2-4/10',
					'Content-Length': '3',
				}).end(Buffer.from([0, 128, 255]));
				return;
			}
			res.writeHead(404).end();
		}
	);
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	const extension = path.resolve(__dirname, '..');
	let context;
	try {
		context = await chromium.launchPersistentContext(
			info.outputPath('profile'),
			{
				channel: 'chromium',
				headless: true,
				args: [
					'--no-proxy-server',
					'--ignore-certificate-errors',
					'--disable-background-networking',
					'--host-resolver-rules=MAP * 127.0.0.1:' +
						server.address().port,
					'--disable-extensions-except=' + extension,
					'--load-extension=' + extension,
				],
			}
		);
		const page = await context.newPage();
		await context.addCookies([
			{
				name: 'private',
				value: 'omit',
				url: 'https://fixture.debrid.it',
			},
		]);
		await page.goto(origin + '/');
		const send = (op) =>
			page.evaluate(
				(op) =>
					new Promise((resolve) => {
						const id = crypto.randomUUID();
						const receive = ({ data }) => {
							if (
								data?.type !== 'dmm-books-response' ||
								data.id !== id
							)
								return;
							window.removeEventListener('message', receive);
							resolve([
								data.ok,
								data.bytes instanceof ArrayBuffer
									? Array.from(new Uint8Array(data.bytes))
									: null,
							]);
						};
						window.addEventListener('message', receive);
						window.postMessage(
							{
								type: 'dmm-books-request',
								id,
								op,
								provider: 'ad',
								url: 'https://fixture.debrid.it/dl?file=sample',
								start: 2,
								end: 4,
							},
							location.origin
						);
						setTimeout(() => resolve(null), 4000);
					}),
				op
			);
		await page.evaluate(() =>
			history.pushState(null, '', '/books?query=test#book')
		);
		expect(await send('ping')).toEqual([true, null]);
		expect(await send('read')).toEqual([true, [0, 128, 255]]);
		expect(requests).toHaveLength(1);
		expect(requests[0].range).toBe('bytes=2-4');
		for (const header of ['authorization', 'cookie', 'referer'])
			expect(requests[0][header]).toBeUndefined();
		await page.evaluate(() => history.pushState(null, '', '/not-books'));
		expect(await send('read')).toBeNull();
		expect(requests).toHaveLength(1);
	} finally {
		await context?.close();
		server.close();
	}
});
