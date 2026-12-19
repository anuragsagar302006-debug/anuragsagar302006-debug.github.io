import { CatmullRomCurve3, LineCurve3, Vector3 } from 'three';

const routeSafetyMargin = 0.18;
const routeCheckSteps = 256;
const maxAvoidancePoints = 20;

export function clampPointToRadius(point, radius) {
  if (!Number.isFinite(radius) || radius <= 0) throw new RangeError('Radius must be a positive finite number.');
  const distanceSquared = point.lengthSq();
  if (!Number.isFinite(distanceSquared)) throw new TypeError('Point must contain finite coordinates.');
  if (distanceSquared <= radius * radius) return false;
  point.multiplyScalar(radius / Math.sqrt(distanceSquared));
  return true;
}

function pointSegmentDistanceSquared(point, start, end) {
  const segment = end.clone().sub(start);
  const lengthSquared = segment.lengthSq();
  if (lengthSquared === 0) return point.distanceToSquared(start);
  const offset = point.clone().sub(start);
  const amount = Math.max(0, Math.min(1, offset.dot(segment) / lengthSquared));
  return point.distanceToSquared(start.clone().addScaledVector(segment, amount));
}

function closestPointOnCurve(curve, point, steps = routeCheckSteps) {
  let closest = null;
  for (let index = 0; index <= steps; index++) {
    const t = index / steps;
    const candidate = curve.getPoint(t);
    const distanceSquared = candidate.distanceToSquared(point);
    if (!closest || distanceSquared < closest.distanceSquared) {
      closest = { t, point: candidate, distanceSquared };
    }
  }
  return closest;
}

function createDetourDirection(tangent, obstacleCenter, pathPoint, seed) {
  const normal = pathPoint.clone().sub(obstacleCenter);
  normal.addScaledVector(tangent, -normal.dot(tangent));
  if (normal.lengthSq() > 1e-8) return normal.normalize();

  normal.crossVectors(tangent, new Vector3(0, 0, 1));
  if (normal.lengthSq() < 1e-8) normal.crossVectors(tangent, new Vector3(1, 0, 0));
  normal.normalize();
  return (seed & 1) === 0 ? normal : normal.negate();
}

function findCollision(curve, obstacles, shipRadius) {
  let collision = null;
  for (const obstacle of obstacles) {
    const requiredDistance = obstacle.radius + shipRadius + Math.max(routeSafetyMargin, shipRadius * 0.35);
    const closest = closestPointOnCurve(curve, obstacle.center);
    const clearance = Math.sqrt(closest.distanceSquared) - requiredDistance;
    if (clearance < 0 && (!collision || clearance < collision.clearance)) {
      collision = { obstacle, closest, clearance, requiredDistance };
    }
  }
  return collision;
}

export function planSafeRoute(start, end, obstacles, shipRadius, seed = 0) {
  if (!Number.isFinite(shipRadius) || shipRadius < 0 || start.distanceToSquared(end) < 1e-8) return null;

  const validObstacles = obstacles.filter(obstacle =>
    Number.isFinite(obstacle.radius)
    && obstacle.radius > 0
    && obstacle.center instanceof Vector3
    && Number.isFinite(obstacle.center.x)
    && Number.isFinite(obstacle.center.y)
    && Number.isFinite(obstacle.center.z),
  );
  const startCurve = new LineCurve3(start.clone(), end.clone());
  if (validObstacles.some(obstacle => {
    const requiredDistance = obstacle.radius + shipRadius + Math.max(routeSafetyMargin, shipRadius * 0.35);
    return start.distanceTo(obstacle.center) < requiredDistance || end.distanceTo(obstacle.center) < requiredDistance;
  })) return null;

  const points = [start.clone(), end.clone()];
  let curve = startCurve;
  for (let iteration = 0; iteration < maxAvoidancePoints; iteration++) {
    const collision = findCollision(curve, validObstacles, shipRadius);
    if (!collision) return curve;

    const { obstacle, closest, requiredDistance } = collision;
    const tangent = curve.getTangent(closest.t).normalize();
    const side = createDetourDirection(tangent, obstacle.center, closest.point, seed + iteration);
    const detour = closest.point.addScaledVector(side, requiredDistance * 1.8);

    let insertAt = 1;
    let nearestSegmentDistance = Infinity;
    for (let index = 0; index < points.length - 1; index++) {
      const segmentDistance = pointSegmentDistanceSquared(detour, points[index], points[index + 1]);
      if (segmentDistance < nearestSegmentDistance) {
        nearestSegmentDistance = segmentDistance;
        insertAt = index + 1;
      }
    }
    if (points.some(point => point.distanceToSquared(detour) < 1e-6)) return null;
    points.splice(insertAt, 0, detour);
    curve = new CatmullRomCurve3(points, false, 'centripetal');
  }
  return null;
}

export function routeIsClear(curve, obstacles, shipRadius, steps = routeCheckSteps) {
  return !findCollision(curve, obstacles, shipRadius);
}

export function segmentIsClear(start, end, obstacles, shipRadius) {
  const requiredMargin = Math.max(routeSafetyMargin, shipRadius * 0.35);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dz = end.z - start.z;
  const lengthSquared = dx * dx + dy * dy + dz * dz;
  return obstacles.every(obstacle => {
    const requiredDistance = obstacle.radius + shipRadius + requiredMargin;
    const amount = lengthSquared === 0
      ? 0
      : Math.max(0, Math.min(1, (
        (obstacle.center.x - start.x) * dx
        + (obstacle.center.y - start.y) * dy
        + (obstacle.center.z - start.z) * dz
      ) / lengthSquared));
    const offsetX = obstacle.center.x - start.x - dx * amount;
    const offsetY = obstacle.center.y - start.y - dy * amount;
    const offsetZ = obstacle.center.z - start.z - dz * amount;
    return offsetX * offsetX + offsetY * offsetY + offsetZ * offsetZ >= requiredDistance ** 2;
  });
}
