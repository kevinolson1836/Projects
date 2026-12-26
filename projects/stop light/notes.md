## How it works

A small traffic light, about 20 cm tall, with a red, yellow and green light on all four sides. It's run by a Raspberry Pi Pico board with WiFi.

Once it's on and connected to WiFi, it cycles by itself like a real one:

- Green for 5 seconds
- Yellow for 1 second
- Red for 5 seconds

![The stop light changing from yellow to red to green](./cycling.mp4)

The board also hosts a small web page with five buttons: On, Off, Red, Yellow and Green. Pressing one stops the cycle and lets you control the lights from a phone or computer. Opening the `/enable` address starts the cycle again.

Because the lights are controlled by plain web addresses, other programs can use them too. A short Python script tests this by turning everything on and off every 5 seconds.

<div class="photo-grid tall">

![The stop light with the green light on](./green.jpg)
![The stop light with the yellow light on](./yellow.jpg)
![Inside the base: the Pico board, a power jack and all the wiring](./inside-base.jpg)

</div>

The Pico, the power jack and all the wiring fit inside the base.

## 3D model

This is the whole light put together. Drag to turn it, scroll to zoom. The black parts are shown in gray so they're easier to see.

[Assembled stop light](./3d-models/stop-light-assembled.glb)

## Printed parts

The body is four identical faces joined by four corner connectors. A tube connects it to a square base plate with its own cover.

![The stop light coming apart into its printed parts and going back together](./exploded.mp4)

[Light face](./3d-models/stop%20light.3mf)

[Corner connector](./3d-models/FINAL%20STOP%20LIGHT%20CONNECTOR.3mf)

[Tube to the base plate](./3d-models/connector%20to%20base%20plate%20v3.3mf)

[Base plate](./3d-models/baseplate.3mf)

[Base plate cover](./3d-models/BASEPLATE%20COVER.3mf)

The other print files, and the Fusion file of the whole light (`STOP LIGHT FINAL.f3z`), are in the `3d-models` folder in the sidebar.
