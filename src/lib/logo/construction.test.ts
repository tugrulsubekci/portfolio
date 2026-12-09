import { describe, expect, it } from 'vitest';
import { HEAD, arcCentre, crownEnd, onCircle } from '.';

// Helpers behind the blog's construction figure (LogoConstruction), not the logo itself.
describe('construction helpers', () => {
  it('finds the beak circle: both beak ends lie on it, radius 12', () => {
    const c = arcCentre(HEAD.beakTop, HEAD.beak.tip, HEAD.beak.radius);
    for (const p of [HEAD.beakTop, HEAD.beak.tip]) expect(Math.hypot(p.x - c.x, p.y - c.y)).toBeCloseTo(12, 6);
    // The short clockwise arc bulges forward, so the centre sits behind the beak.
    expect(c.x).toBeCloseTo(45.5, 1);
    expect(c.y).toBeCloseTo(30.5, 1);
  });

  it('starts the forehead where the crown arc ends', () => {
    expect(crownEnd()).toEqual(onCircle(HEAD.crown.centre, HEAD.crown.radius, HEAD.crown.to));
  });
});
