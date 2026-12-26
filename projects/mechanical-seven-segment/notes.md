# Mechanical seven-segment display

## How it works

The video at the top is animated from my 3D model, not a video of the real one.

Every bar in every number is its own moving piece. When a bar is on, it sits flush with the front. When it's off, a servo pulls it back into the face. Four digits with seven bars each means 28 servos.

![One bar moving in and out, then coming apart to show the LED board, servo, gear and rack](./segment.mp4)

Each bar has:

- A small servo (blue)
- A 12-tooth gear on the servo (red)
- A rack that the gear pushes up and down (yellow)
- A small circuit board with 3 WS2812B LEDs (green)
- A white cover that the light shines through

## 3D model

One bar with its gear and rack, without the servo and circuit board.

[One segment](./3d-models/segment.glb)
