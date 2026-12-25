# Blind cube

A stage piece: a 2 × 2 × 3 m cube enclosed in venetian blinds on all four sides, with light inside. The blinds rise and fall as cues from the lighting desk.

![The cube lit from inside](images/inside.jpg)

| Lit from the side | Blinds half raised |
|---|---|
| ![Side light](images/side.jpg) | ![Blinds half raised](images/raised.jpg) |

## How it works

- **Blinds:** manual aluminium venetian blinds with 50 mm slats, which stay straight and have enough weight to drop cleanly.
- **Motors:** a standard 230 V tubular motor winds the cords of each blind and works as a winch. Its mechanical limits set the top and bottom.
- **Control:** a DMX shutter controller turns the fader value into motor time, so a blind can stop part way.
- **In the show:** position is estimated from time and drifts by a few centimetres. A reset cue to fully open or closed during a blackout corrects it.

Slat tilt is set by hand before the show. Factory motorised blinds, smart home systems and stepper motors were ruled out because of cost, DMX compatibility or the amount of custom machining.

## Status

Design stage. The images are renders, made with the Blender scene in `blind_cube.py`.

```sh
blender -b -P blind_cube.py -- --slat 50 --light inside --tilt -35 --out renders/inside.png
```
