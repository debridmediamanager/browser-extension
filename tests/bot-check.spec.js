// @ts-check
const { test, expect } = require("@playwright/test");
const { botCheck } = require("./helpers/bot-check");

const serve = (page, url, body) =>
	page.route("**/*", (route) =>
		route.request().url() === url ? route.fulfill({ contentType: "text/html", body }) : route.abort()
	);

test.describe("Bot check detection", () => {
	test("Cloudflare's challenge page is recognised", async ({ page }) => {
		// The headings Cloudflare served headless Chromium on serializd.com, 2026-12-22.
		await serve(page, "https://www.serializd.com/show/x-1", `<title>Just a moment...</title>
			<main><h1>www.serializd.com</h1><h2>Performing security verification</h2>
			<p>This website uses a security service to protect against malicious bots.</p></main>`);
		await page.goto("https://www.serializd.com/show/x-1");
		expect(await botCheck(page)).toBe("a Cloudflare challenge");
	});

	test("a page that only mentions the words is not one", async ({ page }) => {
		await serve(page, "https://www.example.com/film", `<title>Film</title><h1>Film</h1>
			<p>Just a moment... Performing security verification. Let's confirm you are human.
			Verifying your browser...</p>`);
		await page.goto("https://www.example.com/film");
		expect(await botCheck(page)).toBeNull();
	});

	test("AniList's words count only on AniList's own overlay", async ({ page }) => {
		const overlay = `<div data-turnstile-attest="true"><div><div>Verifying your browser...</div><div></div></div></div>`;
		await serve(page, "https://anilist.co/anime/1/", `<body>${overlay}</body>`);
		await page.goto("https://anilist.co/anime/1/");
		expect(await botCheck(page)).toBe("AniList's Turnstile check");
		await serve(page, "https://www.example.com/", `<body>${overlay}</body>`);
		await page.goto("https://www.example.com/");
		expect(await botCheck(page)).toBeNull();
	});
});
