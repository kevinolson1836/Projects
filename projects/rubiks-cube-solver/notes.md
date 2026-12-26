# Rubik's cube solver robot

## How it turns the cube

The video at the top is animated from my 3D model, not a video of the real one. It shows how the robot makes a move:

1. The two green squeezers slide in and hold the top two rows.
2. The purple turntable turns, and only the bottom row goes with it.
3. The squeezers let go, and the turntable turns the whole cube to get to the next side.

That can only ever turn the bottom row, so the pink flipper is there to tip the cube over and bring a different side to the bottom. The flipper doesn't move in the video, because the current one doesn't fully flip the cube and needs a redesign.

## 3D model

The blue parts hold the stepper motors. Drag to turn it, scroll to zoom.

[Cube robot](./3d-models/cube-robot.glb)
