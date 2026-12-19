# Anurag Sagar — Work in Orbit

An interactive Three.js portfolio that maps the existing portfolio content to the eight planets.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

## Explore

- Click a planet name in the scene or bottom dock to enter the first-person cockpit and fly there before opening the portfolio details. Click a planet itself for a direct view.
- The downloaded spacecraft is used for exterior flight and its own cockpit interior is shown during the first-person flight segment. At arrival, a slow camera sweep reveals the ship from changing three-quarter angles against the planet. Flights follow collision-checked routes with drifting dust and a distant stellar flare, without drawing a route line, then brake to a safe orbital hold outside the destination and its rings. Closing the planet details, pressing `Escape`, or choosing **System View** starts a cinematic departure back to the orrery.
- Choose **Pilot Ship** for arcade-style dual-stick flight, with responsive pitch/yaw, roll, thrust, boost, braking, a speed gauge, and a live system-range readout. A boundary around the outer planetary and moon orbits keeps manual flight inside the solar system. Desktop keyboard controls are shown under the profile name; touch controls and the guide adapt to phone portrait and landscape layouts. The bottom planet dock remains available for autopilot destinations.
- Automatic journeys use the exterior chase camera by default; the flight camera control can enable the automatic cockpit segment.
- Anurag's name, role, education, and contact links stay visible in a minimal profile outside cockpit mode.
- Hover to highlight, click a moon to identify it, and use **System View** to return to the full orrery.
- Drag with the left mouse button or one finger to pan between planets, right-drag to orbit through 360°, and scroll or pinch to zoom. These controls remain available in system view. Use **System View** to reset. Use the speed slider or pause control to adjust the simulation.
- Press `1`–`8` to visit planets, `0` to reset the camera, `Space` to pause/resume, and `Escape` to return to the orrery or close the details panel.

Planet surfaces, cloud layers, axial tilts, and rotation rates are modeled with detailed GLBs for Venus, Earth, Jupiter, Saturn, and Neptune. These GLBs load at startup; invisible selection targets are used while loading, and no procedural surface or ring is shown in their place. If a GLB fails, an explicit console error is reported and the planet remains selectable. Orbital speed follows each planet's relative orbital period and uses elliptical paths; revolution is faster while axial spin remains slow. The Sun uses the supplied Sun-and-flares GLB, normalized to a 5.8-unit surface radius (Jupiter is 1.15 units); no procedural Sun surface is shown. The scene includes selected natural moons, a layered 4,800-point starfield, and procedural nebulae; distances and sizes are adapted for the portfolio, and orbital time is compressed. Spacecraft routes are cinematic journeys through this scaled scene, not literal physical trajectories. Flights use drifting dust and a distant stellar event, without asteroid obstacles or a drawn route line. The final approach continuously tracks the planet's movement and holds at a safe orbital distance; banking is smoothed along the route. Arrival distance is calculated from the planet's apparent size, rings, and moons; the ship tracks the moving planet during orbital hold and departs smoothly when its content closes.

Planet and cloud maps use 1024×512 and 512×256 textures respectively; rendering uses antialiasing, anisotropic filtering, and supports up to 2× device pixel ratio. Planetary orbits are more widely spaced and revolution is faster; the camera can orbit across the full sphere, axial rotation remains slow, the Sun stays still, and Saturn's ring model remains fixed.

## GitHub Pages

The site deploys automatically from the `main` branch with GitHub Actions. After the first successful workflow, open the repository's **Settings → Pages** to confirm the published URL. For this account's Pages repository, the expected address is `https://anuragsagar302006-debug.github.io/`.

The deployed app needs the optimized runtime GLBs under `public/assets/`. Original downloaded models, Blender workspaces, and the unused legacy cockpit file stay local and are intentionally excluded from the public Git repository.

## Downloaded 3D assets

- The Sun is loaded from `public/assets/sun-and-flares.runtime.glb` and normalized to a 5.8-unit surface radius. The source model is **Sun and solar flares** by [Chaitanya Krishnan](https://sketchfab.com/chaitanyak), under the [Sketchfab Standard license](https://sketchfab.com/licenses). It is included only as part of this interactive site, not for standalone download, resale, or redistribution; reuse is subject to that license.
- The exterior spacecraft is loaded from `public/assets/spaceship.runtime.glb`; its own cockpit interior is used for first-person flight.
- The five optimized planetary runtime models are stored under `public/assets/planet-models/`. The remaining three planets use procedural surfaces.
- The supplied `space_rocks.glb` is marked CC-BY-NC-4.0, so it is not used in this portfolio that promotes paid services; no procedural asteroid belt is shown. Use a commercially cleared replacement if an asteroid model is needed.
- Keep the attribution and reuse notice above with the Sun asset when deploying the site.
