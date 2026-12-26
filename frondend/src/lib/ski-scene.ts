// Positions are fractions of the visible panorama. The photo is cropped around
// the skier, keeping them at the same horizontal coordinate on narrow screens.
export const skiSpots = {
  trips: { x: 0.167, y: 0.38, offset: 0.15 },
  rental: { x: 0.38, y: 0.66, offset: 0.15 },
  shop: { x: 0.665, y: 0.385, offset: -0.14 },
  service: { x: 0.84, y: 0.685, offset: -0.16 },
} as const;

export type SkiSpot = keyof typeof skiSpots;
export const skiSpotIds = Object.keys(skiSpots) as SkiSpot[];

export function nearestSkiSpot(
  x: number,
  y: number,
  width: number,
  height: number,
  touch: boolean,
) {
  // Use a larger target for fingers without capturing a neighbouring marker.
  let distance = touch ? 58 : Math.max(29, Math.min(58, width * 0.063));
  let nearest: SkiSpot | undefined;
  for (const id of skiSpotIds) {
    const spot = skiSpots[id];
    const d = Math.hypot(x - width * spot.x, y - height * spot.y);
    if (d < distance) {
      distance = d;
      nearest = id;
    }
  }
  return nearest;
}
