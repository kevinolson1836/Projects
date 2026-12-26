# Cycloidal Drive 

- As a good amount of my projects here, This is writen after I "finished" this project. so this is more of a post dev log.


## The idea

- I was watching a [Youtube video by James Bruton about a Cycloidal disk drive](https://www.youtube.com/watch?v=pWMB5VbLb6w&t) for this amazing robot dog he built, and I fell in love with how the 2 gears mesh and look when in motion, so I set off to make one for my self!


## What even is a gear

- When I started this project I had absolutely no knowledge about gears and how they worked. heck, I had zero mechanical engineering knowledge or experince at this level. So being my self, I spent a few weeks teaching my self how gears work and the math behind how they work. turns out its a lot more dificult than just guessing random numbers and hoping.

- Here is an animation from Wikipidia of what it looks like with just a single gear, the one I made has 2 gears. we use 2 gears here with 180 degree offset to remove as much vibration as possible.

![GIF](https://upload.wikimedia.org/wikipedia/commons/7/7b/Cycloidal_drive.gif)

- Now isnt that the coolest thing you have ever seen! wait untill you see what 2 gears look like! 

![GIF](https://media.printables.com/media/prints/1033980/images/7843358_221e1bbe-ae85-4659-896e-e011c890a484_1a27f187-245c-45bc-93b6-8ede67ea8082/video.gif)


## Designing the gears

- At first I thought I needed to hand draw all of the gears in a sketch and go from there, but I found a plug-in for Fusion360 that does all of the manual work, I just need to feed it the correct numbers and it will make the gears I needed.

- After watching a few videos and reading up on things, I set off to make my own. It took many attemps of making the gears, making them mesh correcty and then just when I thought I was done, I'd have to redesign everything all over again because it was ether too big, small, and or expensive for me. But after a good 10-20 redesigns I landed on somthing that I was happy with. 

- Looking back on it, There was absolutely a more cost effective way I could have made it. Who would have thought bearings get REAL expensive REAL fast! the entire thing was 3d printed besides the bearings and metal stand off's

- given that this was my very first time making this I started desinging things in the wrong order. I just came up with numbers on the spot, I should have found some hardware that I liked and fit what had in mind. the body did not really matter beacuse it was 3D printed, filament was cheap enough it did not really matter. The bearings is what killed me.

## How mine fits together

- Here is my design with both gears turning. This is animated from my 3D model, not a video of the printed one.

![Both green gears wobbling around inside the ring of rollers while the five pins in the middle slowly turn](./gears-turning.mp4)

- Each gear has 12 lobes and there are 13 rollers around the outside. Every time the gears wobble around once, they only turn by one lobe. So it takes 12 wobbles to get one full turn out of the pins in the middle, which makes it a 12:1 gearbox.

- The two gears sit 5 mm off center in opposite directions, so they balance each other out.

![The gearbox coming apart into its layers and going back together](./exploded.mp4)

- White is the case, yellow is the rods and spacers, blue is the bearings, green is the two gears, and red is the shaft mount with the five pins.

- What goes into it:
  - 2 cycloidal gears, 10 mm thick
  - 36 bearings, 17 mm wide with a 6 mm hole
  - 36 spacers that are 2 mm thick, and 18 that are 4 mm thick
  - 1 external case, 180 mm across
  - 1 shaft mount

- Here is the whole thing in 3D. Drag to turn it, scroll to zoom.

[Full gearbox](./3d-models/gearbox-assembled.glb)

- And the main printed parts:

[Gear](./3d-models/gear.3mf)

[External case](./3d-models/external-case.3mf)

[Shaft mount](./3d-models/shaft-mount.3mf)


## Implimation hell

- Just like every enginer has said "it works in CAD" I thought I would just need to print off a few things and id be done! but nope, its never that easy.

- Tolerances was another one of my killers. I was using what ever filament I had loaded up in the printer at the time, and because it was in the prototype stage it was my older filaments. The filaments were full of water and diffrent brands so one print could be too big by 0.1 mm and the same exact print a few days later would be smaller by 0.1 mm and as a result made my troubleshooting so much more difficult and confusing. after a while, I figured out it was the filament it self that was causing the issues.

- After many reprints and attemps I got somthing I was happy with and was at a point I can call finished.