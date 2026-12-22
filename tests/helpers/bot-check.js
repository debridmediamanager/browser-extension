const { test } = require("@playwright/test");

// Pages some sites show headless Chromium instead of the title page. Each was
// seen in a headless run on 2026-12-22 while a real browser got the page and
// the extension's button on it.
const BOT_CHECKS = [
	// serializd.com, anidb.net: Cloudflare's managed challenge, which never clears headless.
	{ name: "a Cloudflare challenge", text: /Performing security verification|Verify you are human|Just a moment\.\.\./ },
	// imdb.com: AWS WAF's puzzle page.
	{ name: "IMDb's human check", text: /Let's confirm you are human/ },
	// anilist.co: its own Turnstile overlay, which a real browser clears in 10-30 s.
	{ name: "AniList's Turnstile check", text: /Verifying your browser\.\.\./ },
];

function botCheck(page) {
	return page
		.evaluate(
			(checks) => {
				const text = `${document.title}\n${document.body?.innerText ?? ""}`;
				return checks.find((check) => new RegExp(check.text).test(text))?.name ?? null;
			},
			BOT_CHECKS.map(({ name, text }) => ({ name, text: text.source }))
		)
		.catch(() => null);
}

/**
 * Wait for `waiting`; if it fails while the page shows a bot check, skip the
 * test with the reason instead of failing it. Any other failure still fails.
 * @param {import('@playwright/test').Page} page
 * @param {Promise<unknown>} waiting
 */
async function orSkipIfBotChecked(page, waiting) {
	try {
		return await waiting;
	} catch (error) {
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

module.exports = { orSkipIfBotChecked, waitForTitle, BOT_CHECKS };
