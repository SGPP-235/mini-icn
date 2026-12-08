# mini ICN

**▶ Open the site: https://sgpp-235.github.io/mini-icn/**

[![Open mini ICN](https://img.shields.io/badge/mini%20ICN-open%20the%20live%20map-d23a2c?style=for-the-badge)](https://sgpp-235.github.io/mini-icn/)

A small, game-like live map of Incheon International Airport (ICN). The camera is a fixed oblique view, and the style is a gritty pixel look. Everything is drawn from map data, without satellite photos.

Live aircraft are drawn from public ADS-B data, and the weather comes from Open-Meteo. When no live source can be reached, the page runs a simulation on the real taxiway network.

## Run it

It is a static page: `index.html` loads `map.json`, `hill.png` and `sea.png` from the same folder.

- **GitHub Pages**: open Settings → Pages, then deploy from the `main` branch, root folder.
- **Locally**: `python3 -m http.server`, then open http://localhost:8000. Opening the file directly does not work, because the page fetches `map.json`.

## Live data

| What | Source | Notes |
|---|---|---|
| Aircraft positions | [adsb.fi](https://adsb.fi/), [airplanes.live](https://airplanes.live/), [adsb.lol](https://adsb.lol/) | Tried in that order, every 8 s, within 40 NM of ICN. Free, non-commercial use. |
| Origin and destination | adsb.lol route set | Filled in per callsign. |
| Weather, sunrise and sunset | [Open-Meteo](https://open-meteo.com/) (CC BY 4.0) | Refreshed every 10 min. |

Some ADS-B APIs do not send CORS headers, so a browser page on another site may not be allowed to read them. If the status chip at the bottom left shows "시뮬레이션 항공편", deploy the small proxy in `proxy/worker.js` (Cloudflare Workers, free plan). Then open the page as:

```
https://<you>.github.io/mini-icn/?api=https://<your-worker>.workers.dev
```

You can also set `window.MINI_ICN_API` in a script before the page's own script runs.

## Files

- `index.html` is the whole app (HTML, CSS and JS in one file). It is built from `src/` with `src/build.sh`.
- `map.json` holds the vector map within 21.5 km of the airport (Overture Maps 2026-11-18, local metres, delta-encoded).
- `hill.png` is the hillshade and `sea.png` the shallow-water and tidal-flat tint.
- `tools/` holds the Python scripts that produced the data, kept for reference. They were written for a one-off sandbox, so their paths need adjusting before they run anywhere else.

## Credits

- Map data: [Overture Maps Foundation](https://overturemaps.org/), release 2026-11-18. Includes data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the ODbL.
- Terrain: Mapzen Terrain Tiles (AWS Open Data).
- Fonts: [Galmuri](https://github.com/quiple/galmuri) (SIL OFL), loaded from jsDelivr.
- Aircraft data: adsb.fi, airplanes.live and adsb.lol community feeders. Weather: Open-Meteo.

Airline colours and the terminal models are simplified drawings for illustration. They are not official artwork.
