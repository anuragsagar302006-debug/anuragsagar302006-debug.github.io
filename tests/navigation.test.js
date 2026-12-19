import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { clampPointToRadius, planSafeRoute, routeIsClear } from '../src/navigation.js';

function assertRouteClears(curve, obstacles, shipRadius) {
  assert.ok(curve, 'expected a safe route');
  assert.ok(routeIsClear(curve, obstacles, shipRadius), 'route intersects an obstacle');
}

test('keeps manual flight positions inside the solar-system boundary', () => {
  const position = new Vector3(30, 40, 0);

  assert.equal(clampPointToRadius(position, 10), true);
  assert.ok(Math.abs(position.length() - 10) < 1e-9);
  assert.equal(clampPointToRadius(position, 10), false);
});

test('plans a deterministic detour around an asteroid on the direct route', () => {
  const start = new Vector3(-5, 0, 0);
  const end = new Vector3(5, 0, 0);
  const obstacles = [{ center: new Vector3(0, 0, 0), radius: 0.5 }];

  const routeA = planSafeRoute(start, end, obstacles, 0.2, 17);
  const routeB = planSafeRoute(start, end, obstacles, 0.2, 17);

  assertRouteClears(routeA, obstacles, 0.2);
  assert.ok(routeA.getPoint(0.5).distanceTo(routeB.getPoint(0.5)) < 1e-9);
  assert.ok(Math.abs(routeA.getPoint(0.5).y) > 0.5);
});

test('plans around two obstacles on a shared route', () => {
  const start = new Vector3(-6, 0, 0);
  const end = new Vector3(6, 0, 0);
  const obstacles = [
    { center: new Vector3(-2, 0, 0), radius: 0.45 },
    { center: new Vector3(2, 0, 0), radius: 0.45 },
  ];

  assertRouteClears(planSafeRoute(start, end, obstacles, 0.15, 3), obstacles, 0.15);
});

test('holds when the ship starts inside an obstacle clearance radius', () => {
  const obstacle = { center: new Vector3(0, 0, 0), radius: 1 };
  assert.equal(
    planSafeRoute(new Vector3(0.5, 0, 0), new Vector3(5, 0, 0), [obstacle], 0.2),
    null,
  );
});
