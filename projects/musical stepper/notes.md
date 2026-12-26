# Musical Stepper

## The idea

Stepper motors make a sound when they turn, and the speed they step at sets the note. So if you control the speed, you can play music on them.

## How it works

- A Teensy reads MIDI files from an SD card.
- Every note in the song gets turned into a step speed.
- Each new note goes to a motor that isn't busy. There are 5 motors, so it can play up to 5 notes at once.

## The enclosure

The video at the top is animated from my 3D model. All 5 motors drop into one printed body from above and screw in from the front.

[All 5 motors in the body](./3d-models/stepper-assembled.glb)

My first design had a separate body for each motor, joined with small connectors inside an outer shell. I ended up combining it into one print.

[The one piece body](./3d-models/all%20in%20one.3mf)
