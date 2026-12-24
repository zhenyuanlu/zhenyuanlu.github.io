// The pixel art engine the holidays are drawn with: pixelfx's core (https://github.com/patch-gg/pixelfx, MIT: LICENSE).
// A frame has two buffers, colour and light; a painter draws in them by the pixel; particles, debris and lights move by
// their own physics, seeded, so a drawing is the same on every visit.
export * from './math.js';
export * from './color.js';
export { Particles, Bits, Lights, Blazes, P, PF, B, GRAVITY, FIRE_RAMP, SMOKE_RAMP, sparkle, flare, band } from './sim.js';
export { Painter } from './painter.js';
export { createFrame, clearFrame, composite, painterFor } from './fx.js';
