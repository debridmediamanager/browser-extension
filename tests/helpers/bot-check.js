const { test } = require("@playwright/test");

// Pages some sites show headless Chromium instead of the title page. Each was
// seen in a headless run on 2026-12-22 while a real browser got the page and
// the extension's button on it. Each is matched by its own exact element, so a
// page that only mentions these words is not taken for one.
const BOT_CHECKS = [
	// Cloudflare's managed challenge (serializd.com, anidb.net, mdblist.com, criticker.com).
	{
		name: "a Cloudflare challenge",
		found: () =>
			document.title === "Just a moment..." ||
			[...document.querySelectorAll("h1, h2")].some(
				(h) => h.textContent.trim() === "Performing security verification"
			),
	},
	// AWS WAF's puzzle page on imdb.com.
	{
		name: "IMDb's human check",
		host: /(^|\.)imdb\.com$/,
		found: () =>
			[...document.querySelectorAll("h1")].some((h) => h.textContent.trim() === "Let's confirm you are human"),
	},
	// anilist.co's own Turnstile overlay, which a real browser clears in 10-30 s.
	{
		name: "AniList's Turnstile check",
		host: /^anilist\.co$/,
		found: () =>
			[...document.querySelectorAll("body > div[data-turnstile-attest] div")].some(
				(d) => d.textContent === "Verifying your browser..."
			),
	},
];

async function botCheck(page) {
	const host = new URL(page.url()).hostname;
	for (const check of BOT_CHECKS) {
		if (check.host && !check.host.test(host)) continue;
		if (await page.evaluate(check.found).catch(() => false)) return check.name;
	}
	return null;
}

/**
 * Wait for `waiting`; if it times out while the page shows a bot check, skip
 * the test with the reason instead of failing it. Anything else still fails.
 * @param {import('@playwright/test').Page} page
 * @param {Promise<unknown>} waiting
 */
async function orSkipIfBotChecked(page, waiting) {
	try {
		return await waiting;
	} catch (error) {
		if (error?.name !== "TimeoutError") throw error;
		const check = await botCheck(page);
		test.skip(
			!!check,
			`${new URL(page.url()).hostname} shows headless Chromium ${check} instead of the page; check it in a real browser`
		);
		throw error;
	}
}

/**
 * page.waitForSelector() that skips the test when a bot check stays up.
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @param {Parameters<import('@playwright/test').Page["waitForSelector"]>[1]} [options]
 */
function waitForTitle(page, selector, options = { timeout: 30_000 }) {
	return orSkipIfBotChecked(page, page.waitForSelector(selector, options));
}

module.exports = { orSkipIfBotChecked, waitForTitle, botCheck, BOT_CHECKS };
