# Blind cube

A design study for the stage: a 2 × 2 × 3 m cube enclosed in venetian blinds on all four sides, with light inside.

**[Open the 3D viewer](https://gueraupaneque.es/blind-cube/)**

![The cube lit from inside](images/inside.jpg)

The viewer answers the questions that come up before building it: how big the cube should be, which slat width to use, what the audience sees from each side and how the light behaves when the blinds move.

| Lit from the side | Blinds half raised |
|---|---|
| ![Side light](images/side.jpg) | ![Blinds half raised](images/raised.jpg) |

## What is here

- `viewer/`: the browser viewer, built with Three.js. No build step.
- `blind_cube.py`: the Blender scene, with slat width, tilt, height and lighting as options.
- `render_all.sh`: renders the full set of variations.

```sh
cd viewer && python3 -m http.server 8000
blender -b -P blind_cube.py -- --slat 50 --light inside --tilt -35 --out renders/inside.png
```

Three.js is included under its MIT license.
