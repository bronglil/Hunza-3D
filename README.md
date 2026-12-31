# Hunza 3D

An interactive 3D map of the Hunza district in Gilgit-Baltistan, Pakistan. Search for a place or click its name and the camera flies there.

- Real mountain shapes from satellite heights, with 402 named places
- About 15,000 houses at their mapped positions, real roads, bridges, rivers, lakes and glacier outlines
- Baltit Fort, Altit Fort, old Ganish with its pool, Altit old town pool, Ganish Bridge, Sacred Rocks, Lady Finger, Passu Cones, Khunjerab gate and more, shaped by hand from photos

## Run it

It is a static site with no build step:

```
npx serve .
```

Then open the address it prints. Opening `index.html` directly from the disk does not work, because the page loads its data files.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The page and all its code (three.js from jsDelivr) |
| `height.json`, `objects.json`, `houses.json`, `trees.json` | Packed 3D data |
| `places.json`, `meta.json` | Place names and settings |
| `*.jpg` | Ground pictures, `m_*.jpg` are wall and road surfaces |

## What is real and what is drawn

Heights, house outlines, roads, rivers, lakes and glacier outlines come from the sources below. Ground colours, trees, single shops, house heights and windows, the forts and the sharp peaks are drawn by hand or by code, so small details can differ from reality.

## Credits

- Heights: Copernicus DEM GLO-30. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.
- Places, houses, roads, rivers, lakes, glaciers: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. `places.json`, `houses.json` and the roads and rivers in `objects.json` are derived from it and are available under the same licence.
