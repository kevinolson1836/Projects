# Hexagon Lights

## The idea

Light bars for the wall that join together at hexagon shaped corners, so the layout can be any shape you want. The video at the top is animated from my 3D model, and the colors are just for show.

This layout has 9 corners and 8 light bars.

## The corners

![A corner coming apart into the top, the back cover and the wall mount](./corner.mp4)

Each corner is three printed parts: the top, a back cover and a wall mount. A light bar can plug into any of the six sides.

[Top](./3d-models/top.3mf)

[Back cover](./3d-models/back%20cover.3mf)

[Wall mount](./3d-models/wall%20mount.3mf)

I also designed a circuit board for it, built around an ESP32-C3 Super Mini. The files are in the `pcb` folder.

## What went wrong

The sections were connected with wires, and they fell and broke. That's why I'm working on a [new version](/projects/hexagon-led-panels) that uses magnets and pogo pins instead.
