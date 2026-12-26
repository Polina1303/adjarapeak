import assert from "node:assert/strict";
import test from "node:test";
import { nearestSkiSpot, skiSpots } from "../src/lib/ski-scene.ts";

test("all four winter markers can be hit on mobile and desktop", () => {
  for (const [width, height] of [
    [288, 250],
    [358, 256],
    [720, 320],
    [1336, 354],
  ]) {
    for (const id of ["trips", "rental", "shop", "service"]) {
      const { x, y } = skiSpots[id];
      for (const touch of [false, true]) {
        for (const offset of [-23, 0, 23]) {
          assert.equal(
            nearestSkiSpot(
              width * x + offset,
              height * y,
              width,
              height,
              touch,
            ),
            id,
          );
        }
      }
    }
  }
});

test("free movement between objects and a wider touch target for the workshop", () => {
  const { x, y } = skiSpots.service;
  const outside = [x * 358 + 40, y * 256, 358, 256];
  assert.equal(nearestSkiSpot(...outside, false), undefined);
  assert.equal(nearestSkiSpot(...outside, true), "service");
  assert.equal(nearestSkiSpot(600, 50, 1200, 360, false), undefined);
});
