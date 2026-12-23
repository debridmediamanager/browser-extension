# Debrid Media Manager browser extension

Adds a button to IMDb, Trakt and other movie and TV sites that opens the title on [Debrid Media Manager](https://debridmediamanager.com/). It also works on your own Radarr and Sonarr: title pages and library lists get a button, found by the page rather than its address.

Install it from the [Chrome Web Store](https://chromewebstore.google.com/detail/Debrid%20Media%20Manager/oeojlegjfhgefhnbjdnaebgdfkbipghm) or [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/debrid-media-manager/). Safari uses the [userscript](https://greasyfork.org/en/scripts/463268-debrid-media-manager) through the Userscripts app. [DMM buttons in Safari](https://notes.debridmediamanager.com/dmm/safari/) walks through it.

## Books

The browser extension in this checkout (1.8.23) also supports [DMM Books](https://debridmediamanager.com/books). Open Books in a regular tab and choose a book available on your own AllDebrid or Real-Debrid account. The extension requests only the file ranges Books needs from the provider's download server. Each request is limited to 4 MiB. The page assembles and verifies the file. The standalone userscript doesn't include this feature.

Allow the extension to run on `debridmediamanager.com` and grant access to `*.debrid.it` for AllDebrid or `*.download.real-debrid.com` for Real-Debrid. If you limit site access in Chrome, check **Manage extension → Site access**. In Firefox, check **Add-ons and themes → Extensions → Debrid Media Manager → Permissions**. Reload Books after installing or changing permissions. Books checks access to the selected provider before requesting the file.

### Chrome before the store update

1. [Download the source ZIP](https://github.com/debridmediamanager/browser-extension/archive/refs/heads/main.zip) and extract it to a folder you can keep. Look for version 1.8.23 or later in `manifest.json`.
2. Open `chrome://extensions`. If the older store version is installed, switch it off to avoid duplicate buttons.
3. Enable **Developer mode**, click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Check the site access described above and reload [Books](https://debridmediamanager.com/books). Keep that folder in place while Chrome uses it. Once the store version catches up, remove the unpacked copy and turn the store version back on.

![Chrome Extensions with Developer mode enabled and Load unpacked at the left](docs/chrome-load-unpacked.png)

### Development

To test a local build, run `npm ci`, then `npm test` with Playwright Chromium and OpenSSL installed. The Books tests use a local HTTPS fixture and a disposable browser profile. Chrome can load this folder unpacked. Firefox uses the generated `firefox/manifest.json` through **about:debugging → This Firefox → Load Temporary Add-on**.

## Pack it up for use

```sh
bash package_firefox.sh
```

```sh
bash package_chrome.sh
```

URLs for testing:

- https://www.imdb.com/title/tt9784708/
- https://www.imdb.com/title/tt21261712/
- https://www.imdb.com/list/ls540852272/
- https://www.imdb.com/chart/top/
- https://www.imdb.com/chart/toptv/

- https://m.imdb.com/title/tt9784708/
- https://m.imdb.com/title/tt21261712/
- https://m.imdb.com/list/ls540852272/
- https://m.imdb.com/chart/top/
- https://m.imdb.com/chart/toptv/

- https://mdblist.com/
- https://mdblist.com/tv/
- https://mdblist.com/movie/tt9466114
- https://mdblist.com/show/tt13649112
- https://mdblist.com/lists/garycrawfordgc/latest-tv-shows
- https://mdblist.com/lists/linaspurinis/top-watched-movies-of-the-week

- https://anidb.net/anime/17617

- https://trakt.tv/shows/fallout
- https://trakt.tv/movies/ghostbusters-frozen-empire-2024
- https://trakt.tv/shows/shogun-2024/seasons/1

- https://www.icheckmovies.com/movies/fight+club/
- https://www.icheckmovies.com/lists/imdbs+top+250/
- https://beta.icheckmovies.com/movies/1-the+shawshank+redemption
- https://beta.icheckmovies.com/lists/1-imdbs+top+250

- https://myanimelist.net/anime/52991/Sousou_no_Frieren
- https://myanimelist.net/anime/50410/One_Piece_Film__Red

- https://letterboxd.com/film/the-idea-of-you-2024/
- https://letterboxd.com/film/furiosa-a-mad-max-saga/

- https://www.justwatch.com/us/tv-show/ripley
- https://www.justwatch.com/de/Film/Avatar-Aufbruch-nach-Pandora
- https://www.justwatch.com/de/Serie/shogun-2024
- https://www.justwatch.com/ph/tv-show/x-men-97
- https://www.justwatch.com/ph/tv-show/x-men-97/season-1

- https://www.themoviedb.org/tv/17937-ghost-adventures
- https://www.themoviedb.org/movie/823464-godzilla-x-kong-the-new-empire

- https://kitsu.app/anime/one-piece
- https://kitsu.app/anime/sousou-no-frieren

- https://www.serializd.com/show/shogun-126308
- https://www.tvmaze.com/shows/37336/shogun
- https://simkl.com/movies/1321382/dune-part-two
- https://en.wikipedia.org/wiki/Dune:_Part_Two
- https://de.wikipedia.org/wiki/Dune:_Part_Two
- https://en.wikipedia.org/wiki/Timoth%C3%A9e_Chalamet -- no button (a person)
- https://www.blu-ray.com/movies/All-Quiet-on-the-Western-Front-4K-Blu-ray/351221/
- https://anilist.co/anime/154587/Sousou-no-Frieren/
- https://www.livechart.me/anime/11376

- https://www.imdb.com/title/tt2178784/ -- episode, opens season 3
- https://www.imdb.com/name/nm3154303/
- https://www.imdb.com/calendar/
- https://myanimelist.net/topanime.php
- https://myanimelist.net/anime/season
- https://www.themoviedb.org/movie
- https://www.tvmaze.com/shows
- https://anilist.co/search/anime/trending
- https://web.stremio.com/#/detail/series/tt0944947
- https://www.limetorrents.lol/search/all/dune/ -- torrent-cache links

---

**More from DMM:** [Debrid Media Manager](https://debridmediamanager.com/) · [zurg](https://zurg.debridmediamanager.com/) · [rex](https://rex.debridmediamanager.com/) · [Docs](https://notes.debridmediamanager.com/) · [Sponsor](https://gatekeeper.debridmediamanager.com/) · [Discord](https://discord.com/invite/7u4YjMThXP) · [Reddit](https://www.reddit.com/r/debridmediamanager/)
