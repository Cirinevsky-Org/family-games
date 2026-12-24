# Obiteljski sportovi

## Pointer test

**Test pokreta** on the game's home screen shows how a TV pointer such as the LG Magic Remote behaves in the browser. It reads browser pointer events, not the remote's motion sensors, and nothing leaves the device.

- Distances use a 1920 × 1080 reference screen, so speed is in reference pixels per second on any display.
- The rate covers the last half second of movement and keeps its last reading while the pointer rests.
- The largest gap between events leaves out pauses over 250 ms.
