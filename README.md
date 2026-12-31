# Hunza Valley in 3D

An interactive 3D map of Hunza and Nagar in Gilgit-Baltistan, Pakistan. Live at https://hunzavalley.vercel.app

- **Find** 788 places: villages, forts, hotels, restaurants, Jamatkhanas, schools, hospitals, fuel, peaks, glaciers and more
- **Directions** on 1,059 km of real, connected roads, with distance and estimated time
- **Drive** the route on screen, over the bridges and through the Attabad tunnels
- Share a place (`/#baltit-fort`) or a route (`/#from=aliabad&to=passu`)

## Run it

A static site with no build step:

```
npx serve .
```

Opening `index.html` straight from the disk does not work, because the page loads its data files.

## Files

| Path | What it holds |
| --- | --- |
| `index.html`, `css/site.css` | Page and styles |
| `js/app.js` | Camera, panel, search, place page, directions, drive, names |
| `js/world.js` | Ground, houses, forts, bridges, water, trees |
| `js/roads.js` | Road network, shortest route, route line |
| `js/look.js`, `js/kinds.js`, `js/stories.js` | Views, categories, short texts |
| `data/` | Packed 3D data, places, roads, ground pictures (`s_*` are for phones) |

## What is real and what is drawn

Heights, roads, rivers, lakes, glacier outlines, most house outlines and most places come from the sources below. Forts, pools, bridges, the Ondra stairs and Sost Dry Port are shaped from photos and maps. Hotels, schools, hospitals and Jamatkhanas stand at their mapped position in a general design. Trees, shops, windows, ground colours, containers and most houses in Hyderabad are drawn. Places marked `"x":1` in `data/places.json` have an approximate position. Travel times are estimates.

## Credits

- Heights: Copernicus DEM GLO-30. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.
- Places, houses, roads, rivers, lakes, glaciers: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The files in `data/` derived from it are available under the same licence.
- Fonts: Anek Latin and Noto Nastaliq Urdu, SIL Open Font License. 3D: three.js, MIT.

## Building outlines

Houses that OpenStreetMap does not have come from [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), licence CDLA Permissive 2.0.
