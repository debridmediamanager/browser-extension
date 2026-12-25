// @ts-check
const fs = require("fs");
const path = require("path");
const { test, expect } = require("@playwright/test");
const {
	injectAndWaitForButtons,
	injectScript,
	extractDmmUrls,
	checkDmmButtonVisibility,
} = require("./helpers/inject");
const { orSkipIfBotChecked, waitForTitle } = require("./helpers/bot-check");

// Serve a saved page at its real URL and block everything else it would load,
// so fixture tests do not depend on the site.
const serveOnly = (page, url, body) =>
	page.route("**/*", (route) =>
		route.request().url() === url
			? route.fulfill({ contentType: "text/html", body })
			: route.abort()
	);

// ---------------------------------------------------------------------------
// IMDB (www)
// ---------------------------------------------------------------------------
test.describe("IMDB www", () => {
	test("single title page", async ({ page }) => {
		await page.goto("https://www.imdb.com/title/tt9784708/", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "section.ipc-page-background h1 > span", {
			timeout: 30_000,
		});
		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt9784708");
	});

	test("list page", async ({ page }) => {
		await page.goto("https://www.imdb.com/list/ls540852272/", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, ".ipc-metadata-list-summary-item", {
			timeout: 30_000,
		});

		const btns = await injectAndWaitForButtons(page);
		expect(await btns.count()).toBeGreaterThan(0);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			expect(url).toMatch(
				/^https:\/\/x\.debridmediamanager\.com\/tt\d+$/
			);
		}
	});

	test("chart/top page", async ({ page }) => {
		await page.goto("https://www.imdb.com/chart/top/", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, ".cli-title", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		expect(await btns.count()).toBeGreaterThan(0);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			expect(url).toMatch(
				/^https:\/\/x\.debridmediamanager\.com\/tt\d+$/
			);
		}
	});

	test("chart/toptv page", async ({ page }) => {
		await page.goto("https://www.imdb.com/chart/toptv/", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, ".cli-title", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		expect(await btns.count()).toBeGreaterThan(0);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			expect(url).toMatch(
				/^https:\/\/x\.debridmediamanager\.com\/tt\d+$/
			);
		}
	});
});

// ---------------------------------------------------------------------------
// IMDB (mobile)
// ---------------------------------------------------------------------------
test.describe("IMDB mobile", () => {
	test("single title page", async ({ page }) => {
		await page.goto("https://m.imdb.com/title/tt9784708/", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "section.ipc-page-background h1 > span", {
			timeout: 30_000,
		});
		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt9784708");
	});
});

// ---------------------------------------------------------------------------
// MDBList
// ---------------------------------------------------------------------------
test.describe("MDBList", () => {
	test("movie page", async ({ page }) => {
		await page.goto("https://mdblist.com/movie/tt9466114", {
			waitUntil: "load",
		});
		await waitForTitle(page, "h1.movie-hero__title", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt9466114");
	});

	test("show page", async ({ page }) => {
		await page.goto("https://mdblist.com/show/tt13649112", {
			waitUntil: "load",
		});
		await waitForTitle(page, "h1.movie-hero__title", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt13649112");
	});

	test("search results / list page", async ({ page }) => {
		await page.goto(
			"https://mdblist.com/lists/linaspurinis/top-watched-movies-of-the-week",
			{ waitUntil: "load" }
		);
		await waitForTitle(page, "div.ui.centered.cards", {
			timeout: 30_000,
		});

		const btns = await injectAndWaitForButtons(page);
		expect(await btns.count()).toBeGreaterThan(0);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			expect(url).toMatch(
				/^https:\/\/x\.debridmediamanager\.com\/tt\d+$/
			);
		}
	});
});

// ---------------------------------------------------------------------------
// Trakt.tv — requires CDP connection to real Chrome (Cloudflare Turnstile
// blocks Playwright's Chromium). See tests/trakt-cdp.spec.js
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// iCheckMovies (www)
// ---------------------------------------------------------------------------
test.describe("iCheckMovies www", () => {
	test("single title page", async ({ page }) => {
		await page.goto("https://www.icheckmovies.com/movies/fight+club/", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "#movie > h1", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		// Fight Club = tt0137523
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt0137523");
	});

	test("list page", async ({ page }) => {
		await page.goto(
			"https://www.icheckmovies.com/lists/imdbs+top+250/",
			{ waitUntil: "domcontentloaded" }
		);
		await waitForTitle(page, "ol#itemListMovies > li", {
			timeout: 30_000,
		});

		const btns = await injectAndWaitForButtons(page);
		expect(await btns.count()).toBeGreaterThan(0);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			expect(url).toMatch(
				/^https:\/\/x\.debridmediamanager\.com\/tt\d+$/
			);
		}
	});
});


// ---------------------------------------------------------------------------
// Trakt titles by what its API answers (PR #9). The heading is the one Trakt
// Web v3 renders; live pages need a real Chrome (tests/trakt-cdp.spec.js).
// ---------------------------------------------------------------------------
test.describe("Trakt lookups", () => {
	const url = "https://app.trakt.tv/shows/romansa-pilot-dingin";
	const answer = fs.readFileSync(path.join(__dirname, "fixtures", "trakt-show-without-imdb.json"), "utf8");
	const open = async (page, api, heading = "Romansa Pilot Dingin") => {
		await page.route("**/*", (route) => {
			const asked = route.request().url();
			if (asked === url)
				return route.fulfill({
					contentType: "text/html",
					body: `<!doctype html><body><h1 class="trakt-responsive-title">${heading}</h1></body>`,
				});
			return asked === "https://api.trakt.tv/shows/romansa-pilot-dingin" ? api(route) : route.abort();
		});
		await page.goto(url);
		expect(await injectScript(page)).toBe(true);
		if (heading === "Romansa Pilot Dingin") await page.locator("[data-dmm-btn-added]").waitFor({ state: "attached", timeout: 10_000 });
		else await page.waitForTimeout(700); // a lookup answered here takes a few ms
		return extractDmmUrls(page);
	};
	const json = (body, status = 200) => (route) =>
		route.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body });
	const search = "https://debridmediamanager.com/search?query=Romansa%20Pilot%20Dingin";

	test("a show with no IMDb id searches DMM for its title", async ({ page }) => {
		expect(JSON.parse(answer).ids.imdb).toBeFalsy();
		expect(await open(page, json(answer))).toEqual([search]);
	});

	test("Trakt's own title is searched, not an episode page's heading", async ({ page }) => {
		expect(await open(page, json(answer), "Episode 3")).toEqual([search]);
	});

	for (const [what, api] of [
		["refuses", json("{}", 429)],
		["never answers", (route) => route.abort()],
	]) {
		test(`a lookup Trakt ${what} adds no button, since nothing names the title`, async ({ page }) => {
			expect(await open(page, api, "Episode 3")).toEqual([]);
		});
	}

	// A page the test moves between titles, as Trakt's SPA does, on one heading.
	const spa = async (page, start, heading, api) => {
		await page.route("**/*", (route) => {
			const asked = route.request().url();
			if (asked.startsWith("https://api.trakt.tv/")) return api(route, asked.split("/").pop());
			return asked.startsWith("https://app.trakt.tv/")
				? route.fulfill({
						contentType: "text/html",
						body: `<!doctype html><body><h1 class="trakt-responsive-title">${heading}</h1></body>`,
				  })
				: route.abort();
		});
		await page.goto(`https://app.trakt.tv${start}`);
		await page.waitForLoadState();
		expect(await injectScript(page)).toBe(true);
	};
	const go = (page, path, heading) =>
		page.evaluate(
			([to, title]) => {
				history.pushState({}, "", to);
				document.querySelector("h1").firstChild.data = title;
				document.body.append(document.createElement("i"));
			},
			[path, heading]
		);
	const settle = (page) => page.waitForTimeout(700); // past the script's 250 ms debounce

	test("leaving a title and coming back before Trakt answers adds one button", async ({ page }) => {
		const waiting = [];
		await spa(page, "/shows/fallout", "Fallout", (route, slug) => waiting.push([route, slug]));
		await go(page, "/shows/shogun-2024", "Shogun");
		await settle(page);
		await go(page, "/shows/fallout", "Fallout");
		await settle(page);
		for (const [route, slug] of waiting)
			await json(JSON.stringify({ title: slug, ids: { imdb: slug === "fallout" ? "tt12637874" : "tt2788316" } }))(route);
		await settle(page);
		expect(await extractDmmUrls(page)).toEqual(["https://x.debridmediamanager.com/tt12637874"]);
	});

	test("a show with an IMDb id opens it, never a search", async ({ page }) => {
		const known = JSON.parse(answer);
		known.ids.imdb = "tt2788316";
		expect(await open(page, json(JSON.stringify(known)))).toEqual(["https://x.debridmediamanager.com/tt2788316"]);
		await expect(page.locator("button[data-dmm-trakt]")).toHaveCount(1);
	});
});

// ---------------------------------------------------------------------------
// Letterboxd
// ---------------------------------------------------------------------------
test.describe("Letterboxd", () => {
	test("single film page", async ({ page }) => {
		await page.goto("https://letterboxd.com/film/the-idea-of-you-2024/", {
			waitUntil: "load",
		});
		await waitForTitle(page, "h1.headline-1", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toMatch(
			/^https:\/\/x\.debridmediamanager\.com\/tt\d+$/
		);
	});
});

// ---------------------------------------------------------------------------
// Title pages whose heading markup changed (PR #5: Letterboxd dropped
// h1.filmtitle). Real pages captured without their scripts; renaming the
// heading stands in for the site's next redesign.
// ---------------------------------------------------------------------------
test.describe("Renamed title headings", () => {
	for (const [name, url, fixture, heading, renamed, imdbId] of [
		[
			"Letterboxd",
			"https://letterboxd.com/film/the-idea-of-you-2024/",
			"letterboxd-film.html",
			'<h1 class="headline-1 primaryname">',
			'<h1 class="headline-2 primaryname">',
			"tt9466114",
		],
		[
			"iCheckMovies",
			"https://www.icheckmovies.com/movies/21-fight+club/",
			"icheckmovies-film.html",
			"<h1>Fight Club (1999)</h1>",
			"<h2>Fight Club (1999)</h2>",
			"tt0137523",
		],
	]) {
		const serve = (page, body) => serveOnly(page, url, body);
		const html = fs.readFileSync(path.join(__dirname, "fixtures", fixture), "utf8");

		test(`${name} film page gets its button`, async ({ page }) => {
			await serve(page, html);
			await page.goto(url);
			const btns = await injectAndWaitForButtons(page);
			await expect(btns).toHaveCount(1);
			expect(await extractDmmUrls(page)).toEqual([`https://x.debridmediamanager.com/${imdbId}`]);
		});

		test(`${name} film page without its heading does not throw`, async ({ page }) => {
			expect(html).toContain(heading);
			await serve(page, html.replace(heading, renamed));
			await page.goto(url);
			expect(await injectScript(page)).toBe(true);
			expect(await extractDmmUrls(page)).toEqual([]);
		});
	}
});

// ---------------------------------------------------------------------------
// JustWatch
// ---------------------------------------------------------------------------
test.describe("JustWatch", () => {
	test("movie page", async ({ page }) => {
		await page.goto("https://www.justwatch.com/us/movie/dune-part-two", {
			waitUntil: "load",
		});
		await waitForTitle(page, "h1", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt15239678");
	});

	test("tv show page", async ({ page }) => {
		await page.goto("https://www.justwatch.com/us/tv-show/ripley", {
			waitUntil: "load",
		});
		await waitForTitle(page, "h1", { timeout: 30_000 });

		await injectAndWaitForButtons(page);
		const urls = await extractDmmUrls(page);
		expect(urls).toEqual(["https://x.debridmediamanager.com/tt11016042"]);
	});

	test("localized movie page", async ({ page }) => {
		await page.goto(
			"https://www.justwatch.com/de/Film/Avatar-Aufbruch-nach-Pandora",
			{ waitUntil: "load" }
		);
		await waitForTitle(page, "h1", { timeout: 30_000 });

		await injectAndWaitForButtons(page);
		const urls = await extractDmmUrls(page);
		expect(urls).toEqual(["https://x.debridmediamanager.com/tt0499549"]);
	});

	test("client-side navigation drops the stale button", async ({ page }) => {
		await page.goto("https://www.justwatch.com/us/movie/dune-part-two", {
			waitUntil: "load",
		});
		await waitForTitle(page, "h1", { timeout: 30_000 });
		await injectAndWaitForButtons(page);

		// The page's data stays from the first title, so no button may point at it.
		const path = await page.evaluate(() => {
			const a = [...document.querySelectorAll('a[href*="/us/movie/"]')].find(
				(a) => !a.href.includes("dune-part-two")
			);
			a.click();
			return new URL(a.href).pathname;
		});
		await page.waitForURL((url) => url.pathname === path);
		await page.waitForTimeout(2_000);
		expect(await extractDmmUrls(page)).toEqual([]);
	});
});

// ---------------------------------------------------------------------------
// TheTVDB
// ---------------------------------------------------------------------------
test.describe("TheTVDB", () => {
	test("movie page", async ({ page }) => {
		await page.goto("https://thetvdb.com/movies/dune-part-two", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "h1#series_title", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt15239678");
	});

	test("series page", async ({ page }) => {
		await page.goto("https://thetvdb.com/series/game-of-thrones", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "h1#series_title", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt0944947");
	});
});

// ---------------------------------------------------------------------------
// Criticker
// ---------------------------------------------------------------------------
test.describe("Criticker", () => {
	test("single film page", async ({ page }) => {
		await page.goto("https://www.criticker.com/film/Dune-Part-Two/", {
			waitUntil: "domcontentloaded",
		});
		// The film's own heading: Cloudflare's challenge page has an h1 too.
		await waitForTitle(page, "h1.header_xl", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt15239678");
	});
});

// ---------------------------------------------------------------------------
// Metacritic
// ---------------------------------------------------------------------------
test.describe("Metacritic", () => {
	test("movie page", async ({ page }) => {
		await page.goto("https://www.metacritic.com/movie/dune-part-two/", {
			waitUntil: "load",
		});
		await waitForTitle(page, "h1", { timeout: 30_000 });

		const btns = await injectAndWaitForButtons(page);
		await expect(btns).toHaveCount(1);

		const vis = await checkDmmButtonVisibility(page);
		expect(vis.hidden).toEqual([]);
		expect(vis.visible).toBe(vis.total);

		const urls = await extractDmmUrls(page);
		expect(urls).toHaveLength(1);
		expect(urls[0]).toBe("https://x.debridmediamanager.com/tt15239678");
	});
});

// ---------------------------------------------------------------------------
// Sites whose id is looked up (page link, Trakt, TVmaze, Wikidata, AniList,
// Kitsu) or that link DMM's anime pages
// ---------------------------------------------------------------------------
const DMM = "https://debridmediamanager.com";
const X_DMM = "https://x.debridmediamanager.com";
const LOOKUP_PAGES = [
	["TMDB movie", "https://www.themoviedb.org/movie/693134-dune-part-two", "section.header .title h2", `${X_DMM}/tt15239678`],
	["TMDB tv", "https://www.themoviedb.org/tv/126308-shogun", "section.header .title h2", `${X_DMM}/tt2788316`],
	["Serializd show", "https://www.serializd.com/show/shogun-126308", "h1.big-heading", `${X_DMM}/tt2788316`],
	["TVmaze show", "https://www.tvmaze.com/shows/37336/shogun", "h1", `${X_DMM}/tt2788316`],
	["Simkl movie", "https://simkl.com/movies/1321382/dune-part-two", "h1", `${X_DMM}/tt15239678`],
	["Wikipedia film", "https://en.wikipedia.org/wiki/Dune:_Part_Two", "#firstHeading", `${X_DMM}/tt15239678`],
	["Wikipedia (de) film", "https://de.wikipedia.org/wiki/Dune:_Part_Two", "#firstHeading", `${X_DMM}/tt15239678`],
	["AniDB anime", "https://anidb.net/anime/17617", "h1.anime", `${DMM}/anime/17617`],
	["MyAnimeList anime", "https://myanimelist.net/anime/52991/Sousou_no_Frieren", "h1.title-name", `${DMM}/anime/mal-52991`],
	["AniList anime", "https://anilist.co/anime/154587/Sousou-no-Frieren/", "h1", `${DMM}/anime/mal-52991`],
	["Kitsu anime", "https://kitsu.app/anime/sousou-no-frieren", "section.media--title h3", `${DMM}/anime/mal-52991`],
	["LiveChart anime", "https://www.livechart.me/anime/11376", ".lc-anime-details-layout__title-bar", `${DMM}/anime/17617`],
];

test.describe("Metacritic seasons and episodes", () => {
	// Pages after Metacritic's redesign, whose hero is h1[data-testid=hero-title].
	for (const [what, url, fixture] of [
		["season", "https://www.metacritic.com/tv/game-of-thrones/season-3/", "metacritic-season.html"],
		["episode", "https://www.metacritic.com/tv/game-of-thrones/season-3/episode-1-valar-dohaeris/", "metacritic-episode.html"],
	]) {
		test(`${what} page opens the season on DMM`, async ({ page }) => {
			await serveOnly(page, url, fs.readFileSync(path.join(__dirname, "fixtures", fixture), "utf8"));
			await page.goto(url);
			await injectAndWaitForButtons(page);
			expect(await extractDmmUrls(page)).toEqual([`${DMM}/show/tt0944947/3`]);
			await expect(page.locator('h1[data-testid="hero-title"] > span:last-child[data-dmm-btn-added]')).toHaveCount(1);
		});
	}
});

test.describe("LiveChart", () => {
	// The title page after LiveChart's 2026 redesign, which dropped the old title div.
	const url = "https://www.livechart.me/anime/11376";
	const html = fs.readFileSync(path.join(__dirname, "fixtures", "livechart-anime.html"), "utf8");

	test("title page opens its AniDB entry on DMM, beside the list button", async ({ page }) => {
		await serveOnly(page, url, html);
		await page.goto(url);
		await injectAndWaitForButtons(page);
		expect(await extractDmmUrls(page)).toEqual([`${DMM}/anime/17617`]);
		const bar = page.locator(".lc-anime-details-layout__title-bar > .lcm3-app-bar__trailing-actions[data-dmm-btn-added]");
		await expect(bar).toHaveCount(1);
		await expect(bar.locator("button[data-dmm-lookup]")).toHaveCount(1);
		// the bar stretches its items; the button keeps the size it has everywhere else
		expect(await bar.locator("button[data-dmm-lookup]").evaluate((b) => b.style.alignSelf)).toBe("center");
	});

	test("title page without an AniDB link falls back to MyAnimeList", async ({ page }) => {
		await serveOnly(page, url, html.replaceAll("http://anidb.net/a17617", "https://example.com/"));
		await page.goto(url);
		await injectAndWaitForButtons(page);
		expect(await extractDmmUrls(page)).toEqual([`${DMM}/anime/mal-52991`]);
	});
});

test.describe("blu-ray.com", () => {
	// A real release page (scripts removed); live pages sit behind Cloudflare.
	const url = "https://www.blu-ray.com/movies/All-Quiet-on-the-Western-Front-4K-Blu-ray/351221/";
	const html = fs.readFileSync(path.join(__dirname, "fixtures", "bluray-film.html"), "utf8");

	for (const at of [url, "https://www.blu-ray.com/dvd/All-Quiet-on-the-Western-Front-DVD/351221/"]) {
		test(`release page ${new URL(at).pathname.split("/")[1]}/ opens its film on DMM`, async ({ page }) => {
			await serveOnly(page, at, html);
			await page.goto(at);
			await injectAndWaitForButtons(page);
			expect(await extractDmmUrls(page)).toEqual([`${X_DMM}/tt1016150`]);
			// The title sits inside a link to the film; the button click must not follow it.
			expect(page.url()).toBe(at);
		});
	}

	test("release page without an IMDb link gets no button", async ({ page }) => {
		await serveOnly(page, url, html.replaceAll("imdb.com/title/", "example.com/title/"));
		await page.goto(url);
		expect(await injectScript(page)).toBe(true);
		await page.waitForTimeout(500);
		expect(await page.locator("[data-dmm-btn-added]").count()).toBe(0);
	});

	test("list pages get no button", async ({ page }) => {
		const list = "https://www.blu-ray.com/movies/movies.php?show=newreleases";
		await serveOnly(page, list, html);
		await page.goto(list);
		expect(await injectScript(page)).toBe(true);
		await page.waitForTimeout(500);
		expect(await page.locator("[data-dmm-btn-added]").count()).toBe(0);
	});
});

test.describe("Lookup sites", () => {
	for (const [name, url, title, expected] of LOOKUP_PAGES) {
		test(name, async ({ page }) => {
			await page.goto(url, { waitUntil: "domcontentloaded" });
			await waitForTitle(page, title);

			await injectAndWaitForButtons(page);
			const vis = await checkDmmButtonVisibility(page);
			expect(vis.hidden).toEqual([]);
			expect(await extractDmmUrls(page)).toEqual([expected]);
		});
	}

	test("Wikipedia person gets no button", async ({ page }) => {
		await page.goto("https://en.wikipedia.org/wiki/Timoth%C3%A9e_Chalamet", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "#firstHeading", { timeout: 30_000 });
		await injectScript(page);
		await page.waitForTimeout(3_000);
		await expect(page.locator("[data-dmm-btn-added]")).toHaveCount(0);
	});

	test("AniList client-side navigation follows the new title", async ({ page }) => {
		await page.goto("https://anilist.co/anime/154587/Sousou-no-Frieren/", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "h1");
		await injectAndWaitForButtons(page);

		await page.click('a[href^="/anime/182255/"]');
		await page.waitForURL(/\/anime\/182255\//);
		await expect
			.poll(() => extractDmmUrls(page), { timeout: 15_000 })
			.toEqual([`${DMM}/anime/mal-59978`]);
	});
});

// ---------------------------------------------------------------------------
// Season pages open the season on DMM
// ---------------------------------------------------------------------------
const GOT = `${DMM}/show/tt0944947`;
const SEASON_PAGES = [
	["IMDb episodes", "https://www.imdb.com/title/tt0944947/episodes/?season=3", "h1.ipc-title__text", `${GOT}/3`],
	["JustWatch", "https://www.justwatch.com/us/tv-show/game-of-thrones/season-3", "h1", `${GOT}/3`],
	["JustWatch localized", "https://www.justwatch.com/de/Serie/shogun-2024/Staffel-2", "h1", `${DMM}/show/tt2788316/2`],
	["TheTVDB official order", "https://thetvdb.com/series/game-of-thrones/seasons/official/3", "h1", `${GOT}/3`],
	["Metacritic", "https://www.metacritic.com/tv/game-of-thrones/season-3/", 'h1[data-testid="hero-title"]', `${GOT}/3`],
	["TMDB", "https://www.themoviedb.org/tv/1399-game-of-thrones/season/3", "section.header .title h2", `${GOT}/3`],
	["Serializd", "https://www.serializd.com/show/Game-of-Thrones-1399/season/3626/3", "h1.big-heading", `${GOT}/3`],
	["TVmaze", "https://www.tvmaze.com/seasons/63232/game-of-thrones-season-8", "h1", `${GOT}/8`],
];

test.describe("Season pages", () => {
	for (const [name, url, title, expected] of SEASON_PAGES) {
		test(name, async ({ page }) => {
			await page.goto(url, { waitUntil: "domcontentloaded" });
			await waitForTitle(page, title);

			await injectAndWaitForButtons(page);
			expect(await extractDmmUrls(page)).toEqual([expected]);
		});
	}

	test("IMDb season tabs follow the season", async ({ page }) => {
		await page.goto("https://www.imdb.com/title/tt0944947/episodes/?season=3", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "h1.ipc-title__text", { timeout: 30_000 });
		await injectAndWaitForButtons(page);

		await page.click('a[href*="episodes/?season=5"]');
		await page.waitForURL(/season=5/);
		await expect
			.poll(() => extractDmmUrls(page), { timeout: 15_000 })
			.toEqual([`${GOT}/5`]);
	});

	test("IMDb pages without a title element do not throw", async ({ page }) => {
		await page.goto("https://www.imdb.com/title/tt0944947/reviews/", {
			waitUntil: "domcontentloaded",
		});
		expect(await injectScript(page)).toBe(true);
	});

	test("TheTVDB DVD order gets no button", async ({ page }) => {
		await page.goto("https://thetvdb.com/series/game-of-thrones/seasons/dvd/3", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, "h1", { timeout: 30_000 });
		await injectScript(page);
		await page.waitForTimeout(3_000);
		await expect(page.locator("[data-dmm-btn-added]")).toHaveCount(0);
	});
});

// ---------------------------------------------------------------------------
// Episode pages open their season; Stremio Web
// ---------------------------------------------------------------------------
const EPISODE_PAGES = [
	["IMDb episode", "https://www.imdb.com/title/tt2178784/", "section.ipc-page-background h1 > span", `${GOT}/3`],
	["TMDB episode", "https://www.themoviedb.org/tv/1399-game-of-thrones/season/3/episode/2", "h3:has(> a.no_click.open)", `${GOT}/3`],
	["Serializd episode", "https://www.serializd.com/show/Game-of-Thrones-1399/season/3626/3/episode/2", "div.big-heading", `${GOT}/3`],
	["Metacritic episode", "https://www.metacritic.com/tv/game-of-thrones/season-3/episode-1-valar-dohaeris/", 'h1[data-testid="hero-title"]', `${GOT}/3`],
	["TheTVDB episode", "https://thetvdb.com/series/game-of-thrones/episodes/4517458", "h1", `${GOT}/3`],
	["Simkl episode", "https://simkl.com/tv/17465/game-of-thrones/season-3/episode-2/", "h1", `${GOT}/3`],
	["TVmaze episode", "https://www.tvmaze.com/episodes/4952/game-of-thrones-1x01-winter-is-coming", "h1", `${GOT}/1`],
	["Stremio series", "https://web.stremio.com/#/detail/series/tt0944947", "div[class^='facts-']", `${X_DMM}/tt0944947`],
	["Stremio movie", "https://web.stremio.com/#/detail/movie/tt15239678/tt15239678", "div[class^='facts-']", `${X_DMM}/tt15239678`],
];

test.describe("Episode pages and Stremio", () => {
	for (const [name, url, title, expected] of EPISODE_PAGES) {
		test(name, async ({ page }) => {
			await page.goto(url, { waitUntil: "domcontentloaded" });
			await waitForTitle(page, title);

			await injectAndWaitForButtons(page);
			expect(await extractDmmUrls(page)).toEqual([expected]);
		});
	}

	// A series page after Stremio Web's redesign (scripts and styles removed).
	const stremio = fs.readFileSync(path.join(__dirname, "fixtures", "stremio-series.html"), "utf8");
	for (const [name, html] of [
		["the redesigned Stremio page", stremio],
		["Stremio's older page", stremio.replace("facts-BdLyr facts-ScZPy", "runtime-release-info-container-xYz12")],
	]) {
		test(`${name} gets one button, in the row with the year and rating`, async ({ page }) => {
			await serveOnly(page, "https://web.stremio.com/", html);
			await page.goto("https://web.stremio.com/#/detail/series/tt0944947");
			await injectAndWaitForButtons(page);
			expect(await extractDmmUrls(page)).toEqual([`${X_DMM}/tt0944947`]);
			await expect(page.locator('div:has(> a[href*="imdb.com/title/tt0944947"]) > button[data-dmm-lookup]')).toHaveCount(1);
		});
	}
});

// ---------------------------------------------------------------------------
// List pages: IMDb actor and calendar pages, grids, torrent-cache links
// ---------------------------------------------------------------------------

// Grid buttons open a blank tab inside the click and point it at DMM once
// the id is looked up; record where each tab is sent.
async function clickGridButtons(page, count) {
	return page.evaluate(async (count) => {
		const urls = [];
		const open = window.open;
		// MyAnimeList buttons open their URL directly; the rest send a blank tab.
		window.open = (url) => {
			if (url) urls.push(url);
			return { location: { set href(url) { urls.push(url); } }, close() {} };
		};
		[...document.querySelectorAll("button[data-dmm-grid]")]
			.slice(0, count)
			.forEach((button) => button.click());
		const deadline = Date.now() + 15_000;
		while (urls.length < count && Date.now() < deadline)
			await new Promise((resolve) => setTimeout(resolve, 200));
		window.open = open;
		return urls;
	}, count);
}

// The last field is a title to wait for on sites that first show a browser
// check: it reloads into the list, which would drop a script injected before.
const GRID_PAGES = [
	["MyAnimeList top anime", "https://myanimelist.net/topanime.php", /^https:\/\/debridmediamanager\.com\/anime\/mal-\d+$/],
	["MyAnimeList season", "https://myanimelist.net/anime/season", /^https:\/\/debridmediamanager\.com\/anime\/mal-\d+$/],
	["TMDB popular movies", "https://www.themoviedb.org/movie", /^https:\/\/x\.debridmediamanager\.com\/tt\d+$/, 'a[href^="/movie/"] h2'],
	["TMDB popular tv", "https://www.themoviedb.org/tv", /^https:\/\/x\.debridmediamanager\.com\/tt\d+$/, 'a[href^="/tv/"] h2'],
	["TVmaze shows", "https://www.tvmaze.com/shows", /^https:\/\/x\.debridmediamanager\.com\/tt\d+$/],
	["AniList trending", "https://anilist.co/search/anime/trending", /^https:\/\/debridmediamanager\.com\/anime\/mal-\d+$/],
];

test.describe("List pages", () => {
	for (const [name, url, expected, title] of GRID_PAGES) {
		test(name, async ({ page }) => {
			await page.goto(url, { waitUntil: "domcontentloaded" });
			if (title) await waitForTitle(page, title);
			await injectScript(page);
			const buttons = page.locator("button[data-dmm-grid]");
			await orSkipIfBotChecked(page, buttons.first().waitFor({ state: "attached", timeout: 15_000 }));

			// One visible button per title.
			const ids = await buttons.evaluateAll((all) =>
				all.filter((b) => b.getClientRects().length).map((b) => b.dataset.dmmGrid)
			);
			expect(ids.length).toBe(await buttons.count());
			expect(new Set(ids).size).toBe(ids.length);

			const urls = await clickGridButtons(page, 2);
			expect(urls).toHaveLength(2);
			for (const url of urls) expect(url).toMatch(expected);
		});
	}

	for (const [name, url] of [
		["IMDb actor filmography", "https://www.imdb.com/name/nm3154303/"],
		["IMDb release calendar", "https://www.imdb.com/calendar/"],
	]) {
		test(name, async ({ page }) => {
			await page.goto(url, { waitUntil: "domcontentloaded" });
			await waitForTitle(page, ".ipc-metadata-list-summary-item", {
				state: "attached",
				timeout: 30_000,
			});

			const btns = await injectAndWaitForButtons(page);
			expect(await btns.count()).toBeGreaterThan(10);
			const urls = await extractDmmUrls(page);
			for (const url of urls) expect(url).toMatch(/^https:\/\/x\.debridmediamanager\.com\/tt\d+$/);
		});
	}

	test("AniList cover cards get no button inside them", async ({ page }) => {
		await page.route("https://anilist.co/home", (route) =>
			route.fulfill({
				contentType: "text/html",
				body: fs.readFileSync(path.join(__dirname, "fixtures", "anilist-airing.html")),
			})
		);
		await page.goto("https://anilist.co/home");
		await injectScript(page);
		await page.waitForTimeout(500);
		expect(await page.locator(".media-preview-card button").count()).toBe(0);
	});

	// Real cards captured with their computed layout inlined (tests/fixtures).
	const serve = (page, url, fixture) =>
		page.route(url, (route) =>
			route.fulfill({
				contentType: "text/html",
				body: fs.readFileSync(path.join(__dirname, "fixtures", fixture)),
			})
		);

	// A French browser locale moves IMDb under /fr/ (card #449).
	for (const [url, fixture] of [
		["https://www.imdb.com/fr/title/tt0111161/", "imdb-fr-title.html"],
		["https://m.imdb.com/fr/title/tt0111161/", "imdb-fr-title.html"],
		["https://www.imdb.com/es-es/title/tt0111161/", "imdb-fr-title.html"],
		["https://www.imdb.com/fr/chart/top/", "imdb-fr-chart.html"],
	]) {
		test(`localized IMDb ${url} gets its DMM button`, async ({ page }) => {
			await serve(page, url, fixture);
			await page.goto(url);
			await injectScript(page);
			await page.waitForTimeout(500);
			expect(await extractDmmUrls(page)).toEqual(["https://x.debridmediamanager.com/tt0111161"]);
		});
	}

	test("IMDb filmography buttons sit beside the title, not on the poster", async ({ page }) => {
		await serve(page, "https://www.imdb.com/name/nm3154303/", "imdb-name-credits.html");
		await page.goto("https://www.imdb.com/name/nm3154303/");
		await injectScript(page);
		const placed = await page.$$eval(".ipc-metadata-list-summary-item button", (buttons) =>
			buttons.filter((b) => b.textContent.startsWith("DMM")).map((b) => !b.closest(".ipc-lockup-overlay"))
		);
		expect(placed).toEqual([true, true]);
	});

	for (const [name, url, fixture] of [
		["MyAnimeList episode carousel", "https://myanimelist.net/", "mal-home-episodes.html"],
		["MyAnimeList studio tiles", "https://myanimelist.net/anime/producer/11/Madhouse", "mal-studio-tiles.html"],
	]) {
		test(`${name} gets no cut-off buttons`, async ({ page }) => {
			await serve(page, url, fixture);
			await page.goto(url);
			await injectScript(page);
			await page.waitForTimeout(500);
			const clipped = await page.$$eval("button[data-dmm-grid]", (buttons) =>
				buttons.filter((b) => {
					const box = b.getBoundingClientRect();
					for (let p = b.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) {
						const style = getComputedStyle(p);
						const edge = p.getBoundingClientRect();
						if (style.overflowX !== "visible" && box.right > edge.right + 1) return true;
						if (style.overflowY !== "visible" && box.bottom > edge.bottom + 1) return true;
					}
					return false;
				}).length
			);
			expect(clipped).toBe(0);
		});
	}

	test("LimeTorrents torrent-cache links", async ({ page }) => {
		await page.goto("https://www.limetorrents.lol/search/all/dune/", {
			waitUntil: "domcontentloaded",
		});
		await waitForTitle(page, 'a[href*=".torrent"]', { timeout: 30_000 });
		await injectScript(page);

		const urls = await page.evaluate(() => {
			const urls = [];
			const open = window.open;
			window.open = (url) => urls.push(url);
			document
				.querySelectorAll("button")
				.forEach((b) => b.textContent === "DMM🧲" && b.click());
			window.open = open;
			return urls;
		});
		expect(urls.length).toBeGreaterThan(10);
		expect(new Set(urls).size).toBe(urls.length);
		for (const url of urls)
			expect(url).toMatch(/^https:\/\/debridmediamanager\.com\/library\?addMagnet=[0-9a-f]{40}$/);
	});
});

// ---------------------------------------------------------------------------
// Radarr / Sonarr (self-hosted: found by page content, not hostname)
// ---------------------------------------------------------------------------
test.describe("Radarr and Sonarr", () => {
	const serveArr = async (page, app, url, body, api) => {
		await page.route("http://arr.local/**", (route) => {
			const u = new URL(route.request().url());
			if (u.pathname === "/radarr/initialize.json")
				return route.fulfill({ contentType: "application/json", body: JSON.stringify({ apiRoot: "/radarr/api/v3", apiKey: "abc123" }) });
			if (u.pathname.includes("/api/v3/")) {
				if (route.request().headers()["x-api-key"] !== "abc123") return route.fulfill({ status: 401, body: "" });
				return route.fulfill({ contentType: "application/json", body: JSON.stringify(api(u)) });
			}
			return route.fulfill({
				contentType: "text/html",
				body: `<html><head><title>${app}</title><meta name="description" content="${app}">
					<script>window.${app} = { urlBase: '/radarr' };</script></head><body>${body}</body></html>`,
			});
		});
		await page.goto(url);
	};

	test("Radarr movie page gets a button beside its IMDb link", async ({ page }) => {
		await serveArr(
			page, "Radarr", "http://arr.local/radarr/movie/603",
			'<div id="links"><a href="https://imdb.com/title/tt0133093/">IMDb</a></div>',
			() => [{ imdbId: "tt0133093" }]
		);
		await injectScript(page);
		await page.waitForTimeout(500);
		expect(await page.locator("#links button").count()).toBe(1);
		expect(await extractDmmUrls(page)).toEqual(["https://x.debridmediamanager.com/tt0133093"]);
	});

	// A Firefox content script gets fetch() promises from the page's realm, so they
	// are not instanceof its own Promise. An iframe's Promise stands in for that.
	test("Radarr movie page gets its button when fetch answers with another realm's promise", async ({ page }) => {
		await serveArr(
			page, "Radarr", "http://arr.local/radarr/movie/603",
			'<div id="links"><a href="https://imdb.com/title/tt0133093/">IMDb</a></div>',
			() => [{ imdbId: "tt0133093" }]
		);
		const errors = [];
		page.on("pageerror", (error) => errors.push(String(error)));
		await page.evaluate(() => {
			const realm = document.body.appendChild(document.createElement("iframe")).contentWindow;
			const fetch = window.fetch.bind(window);
			window.fetch = (...args) => new realm.Promise((resolve, reject) => fetch(...args).then(resolve, reject));
		});
		await injectScript(page);
		await page.waitForTimeout(500);
		expect(errors).toEqual([]);
		expect(await page.locator("#links button").count()).toBe(1);
		expect(await extractDmmUrls(page)).toEqual(["https://x.debridmediamanager.com/tt0133093"]);
	});

	test("Sonarr series page puts its button after the run years when no IMDb link is shown", async ({ page }) => {
		await serveArr(
			page, "Sonarr", "http://arr.local/radarr/series/24",
			'<div id="hero"><div id="name">24<button>copy</button></div><div>45 Minutes</div><span id="years">2001-2014</span><span>Links</span></div>',
			() => [{ titleSlug: "24", title: "24", imdbId: "tt0285331" }]
		);
		await injectScript(page);
		await page.waitForTimeout(500);
		expect(await page.locator("#years > button").count()).toBe(1);
		expect(await extractDmmUrls(page)).toEqual(["https://x.debridmediamanager.com/tt0285331"]);
	});

	test("Sonarr library list looks the show up by slug on click", async ({ page }) => {
		await serveArr(
			page, "Sonarr", "http://arr.local/radarr/",
			'<table><tr><td><a href="/radarr/series/breaking-bad">Breaking Bad</a></td></tr>' +
				'<tr><td><a href="/radarr/series/better-call-saul">Better Call Saul</a></td></tr></table>',
			() => [
				{ titleSlug: "better-call-saul", imdbId: "tt3032476" },
				{ titleSlug: "breaking-bad", imdbId: "tt0903747" },
			]
		);
		await page.route("https://x.debridmediamanager.com/**", (route) =>
			route.fulfill({ contentType: "text/html", body: "dmm" })
		);
		await injectScript(page);
		await page.waitForTimeout(500);
		expect(await page.locator("td button").count()).toBe(2);
		// Stand in for the tab the click opens, to read where it is sent.
		await page.evaluate(() => {
			window.open = () => {
				const tab = { location: { set href(url) { window.dmmOpened = url; } } };
				return tab;
			};
		});
		await page.locator("td button").first().click();
		await expect.poll(() => page.evaluate(() => window.dmmOpened)).toBe(
			"https://x.debridmediamanager.com/tt0903747"
		);
	});

	// A Firefox content script may not set opener on the tab it opens: it throws
	// "Permission denied to set property "opener" on cross-origin object".
	test("Sonarr library button still sends its tab on when the tab's opener cannot be set", async ({ page }) => {
		await serveArr(
			page, "Sonarr", "http://arr.local/radarr/",
			'<table><tr><td><a href="/radarr/series/breaking-bad">Breaking Bad</a></td></tr></table>',
			() => [{ titleSlug: "breaking-bad", imdbId: "tt0903747" }]
		);
		await injectScript(page);
		await page.waitForTimeout(500);
		await page.evaluate(() => {
			window.open = () => ({
				set opener(_) {
					throw new DOMException('Permission denied to set property "opener" on cross-origin object', "SecurityError");
				},
				location: { set href(url) { window.dmmOpened = url; } },
			});
		});
		await page.locator("td button").click();
		await expect.poll(() => page.evaluate(() => window.dmmOpened)).toBe(
			"https://x.debridmediamanager.com/tt0903747"
		);
	});

	test("Sonarr poster grid shows its button only while a poster is hovered", async ({ page }) => {
		await serveArr(
			page, "Sonarr", "http://arr.local/radarr/",
			'<div style="width:150px;height:220px"><a id="p" href="/radarr/series/24" style="display:block;width:150px;height:220px"><img alt="" width="150" height="220"></a></div>',
			() => [{ titleSlug: "24", imdbId: "tt0285331" }]
		);
		await page.route("https://x.debridmediamanager.com/**", (route) => route.fulfill({ body: "dmm" }));
		await injectScript(page);
		await page.waitForTimeout(500);
		const button = page.locator("#p button");
		await expect(button).toBeHidden();
		await page.locator("#p").hover({ position: { x: 75, y: 110 } });
		await expect(button).toBeVisible();
		await page.evaluate(() => {
			window.open = () => ({ location: { set href(url) { window.dmmOpened = url; } } });
		});
		await button.click();
		await expect.poll(() => page.evaluate(() => window.dmmOpened)).toBe("https://x.debridmediamanager.com/tt0285331");
		expect(page.url()).toBe("http://arr.local/radarr/");
		await page.mouse.move(600, 600);
		await expect(button).toBeHidden();
	});

	test("a page that is not Radarr or Sonarr is left alone", async ({ page }) => {
		await page.route("http://other.local/", (route) =>
			route.fulfill({
				contentType: "text/html",
				body: '<html><head><title>Notes</title></head><body><a href="/movie/603">The Matrix</a></body></html>',
			})
		);
		await page.goto("http://other.local/");
		await injectScript(page);
		expect(await page.locator("button").count()).toBe(0);
	});
});
