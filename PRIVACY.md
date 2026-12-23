# Privacy Policy — Debrid Media Manager Browser Extension

**Last updated:** 2026-12-23

## Data Collection

This extension does not collect, store or sell personal data, and it has no
account, analytics or tracking. To find the right title on some sites it asks a
public service for the title's identifier, as described below.

## How It Works

- On supported movie, TV and anime sites it reads the page to find the title's
  identifier (an IMDb, AniDB or MyAnimeList id) and adds a DMM button.
- On any page it reads magnet links, and torrent links whose address contains
  the info hash, to add a DMM button beside them.
- Clicking a DMM button opens debridmediamanager.com in a new tab with the
  title id, season number or info hash in the address.

## Requests to Other Services

Some sites do not show an IMDb or MyAnimeList id, so the extension looks it up.
Each request carries only the identifier of the title you are viewing, taken
from the page address. It contains no personal data, cookies or history.

| Site you are on | Service asked | What is sent |
|---|---|---|
| Trakt, TMDB, Serializd | Trakt API (api.trakt.tv) | the Trakt slug or TMDB id of the title |
| TVmaze | TVmaze API (api.tvmaze.com) | the TVmaze show, season or episode id |
| AniList | AniList API (graphql.anilist.co) | the AniList id |
| Kitsu | Kitsu API (kitsu.app) | the Kitsu slug |
| Wikipedia | Wikidata API (www.wikidata.org) | the article's Wikidata item id |
| TheTVDB, MDBList, Simkl | the same site | the show page of the season or episode you are viewing |

On TMDB, TVmaze and AniList list pages, these lookups happen only when you
click a DMM button, never for the whole page. Each service handles requests
under its own privacy policy.

## DMM Books

When you download a book with AllDebrid or Real-Debrid, the Books page gives the extension a temporary download URL and the byte offsets to read. The URL can grant access to the file. The extension sends it only to the provider’s download server, which sees your IP address. Each request reads up to 4 MiB. The extension returns the bytes to the Books page in the same tab. It does not send account keys, cookies or referrers with these requests, follow redirects, or save the URLs or file contents.

## Your Radarr and Sonarr

On your own Radarr or Sonarr, the extension reads the API key that the app's
page already loads (from its `initialize.json` or `initialize.js`) and uses it
to ask that same server for the title's IMDb id. The key and the answer never
leave the page: nothing is sent anywhere except your own server, and the key is
not stored.

## Permissions

- **Host permission (`<all_urls>`)**: Required to detect magnet and torrent
  links on any website. On supported sites, it reads the page to find title ids.

- Access to `https://debridmediamanager.com/*` lets the extension check the active address when you navigate into Books. Only the top-level Books page can request bytes.
- Access to `https://*.debrid.it/*` and `https://*.download.real-debrid.com/*` allows the extension to read the requested ranges from AllDebrid and Real-Debrid.

## Contact

For questions, open an issue at https://github.com/debridmediamanager/browser-extension/issues
