## The build

This is the Adafruit Feather V2 version. The sensors plug into each other in a chain, and the last cable goes to the Feather, which reads them all. The BME680 and SCD41 sit in their own section, with a wall between them and the rest of the electronics.

<div class="photo-grid tall">

![The finished sensor, with a white lid and black K logo](./finished.jpeg)
![A clear version of the lid, with the electronics showing through](./clear-lid.jpeg)
![The clear lid from straight above](./clear-lid-2.jpeg)

</div>

## Enclosure design

The box has a base and a lid, held together with four screws that go into threaded brass inserts. All four sides are vented so room air can reach the sensors.

![The lid lifting off and each board rising out of the case](./exploded.mp4)

<div class="photo-grid">

![3D model of the closed enclosure](./cad-closed.png)
![3D model of the enclosure with the lid off, showing where each board sits](./cad-inside.png)

</div>

![Side view of the enclosure model, showing the vents](./cad-side.png)

## 3D models

Drag to turn a model, scroll to zoom.

[Base](./3d-models/base.3mf)

[Lid](./3d-models/lid.3mf)

The whole box, with the lid on, is also there as a STEP file for editing: `BASE.step`, in the `3d-models` folder in the sidebar.

## Boards

These are the board models used to lay out the enclosure. Some are a close relative of the board that went in: the models show the ESP32-S3 Feather, SCD40 and SGP40, and the real build uses the ESP32 Feather V2, SCD41 and SGP41.

<div class="photo-grid">

![Adafruit Feather board model](./board-feather.png)
![PM2.5 air sensor board model](./board-pm25.png)
![SCD40 CO2, temperature and humidity board model](./board-scd40.png)
![SGP40 gas sensor board model](./board-sgp40.png)
![BME680 pressure, humidity, temperature and gas board model](./board-bme680.png)

</div>

## Enclosure drawing

![Air quality sensor blueprint](./blueprint.jpg)
