# FertoBot

Next.js App Router, React, Framer Motion and Three.js. The project builds a static, self-hosted site. External company and booking links still use the original HexPrs website.

## Local preview

Use Node.js 24 and npm. In the project directory run the following commands.

```sh
npm ci
npm test
npm run build
npm start
```

Open http://127.0.0.1:4321/#field in a browser with WebGL 2 enabled. For development use `npm run dev`. To deploy, serve the contents of `out` at the web root using an HTTP server with byte-range support for the video. The preview server binds only to the local computer.

## Using the demo

- Start at the top and choose **Follow a day on the farm**. Scroll or use the three chapter buttons to follow Alok from the first moisture warning through irrigation and an evening camera alert. Choose **Open the camera** to try the simulated farm yourself.
- The field opens in Watch with the phone on Camera. Farmers and cattle walk the paths around the plots. The three online probes check for crossings independently of the camera you are viewing. Disconnect a probe in Devices to stop its feed and alerts.
- Tap a detection on the field or phone to inspect the snapshot. Tap the picture to enlarge it, or choose View camera to check that zone. The bell opens the inbox, where you can filter by People or Animals. The most recent 18 pictures stay in browser memory until reset or reload.
- In Controls, switch on Zone 1. The matching probe sprays while its moisture reading climbs. The pump follows the sprinklers.
- Drag to orbit, pinch or scroll to zoom. Use Field for an overhead view. Select a bed by clicking or tapping it, or use the numbered zone buttons. Bot and Nozzle restore camera presets.
- Controls includes field lighting, automatic irrigation, tank refill and an all-off switch. Dashboard charts the selected zone. Devices lets you disconnect or reconnect a probe. Alerts shows active warnings and history.
- Tap the phone in the hero or Decide illustration to open Alok’s dashboard. These phones, the field controls and the full app tour share the same in-memory farm. Each view can show a different tab.
- Camera shows a second view rendered from the Three.js scene. Select a zone and switch between Bot cam, Side and Overhead. Detection boxes follow people and animals in Bot cam. The demo projects the 3D characters into each probe’s field of view and captures a labeled frame as they cross. It uses the model positions and types. There is no computer vision service, real camera access, image upload or external push notification.
- More opens the soil monitor, AI coach, devices, alerts and profile. The soil monitor compares moisture, temperature, pH, conductivity, nitrogen, phosphorus, potassium and humidity. Tap the layers icon in the field to display sensor data by plot. The colors represent the simulated values, not an agronomic rating.
- The AI coach uses local sensor rules and a linear regression on six recent simulated moisture samples. It does not call an external AI service. All thresholds are for demonstration only.
- Market lets you install and remove a virtual beacon, weather vane or solar wing on the selected bot. Prices are illustrative. There are no orders or payments.
- The simulation runs when the field, expanded phone or app tour is visible in an active tab. Pause freezes movement and new detections. Reset restarts the routes and clock, clears pictures and upgrades, and restores sample readings.

## Scope

Readings, pump operation and timing are illustrative. The interface uses a local simulation and does not communicate with physical equipment or a separate native app. The 3D model is an interpretation of the product imagery, not engineering CAD. The original product photo, five mobile screens, video, brochure and landing copy were sourced from HexPrs. Landscape illustrations, the probe cutout and the farm environment textures were generated for this redesign.

## Source

- `app/page.jsx` and `app/Story.jsx` contain the landing page, animated hero and navigation. `app/Journey.jsx` and `app/journey.css` handle the scroll narrative.
- `app/visitors.js` builds and animates the farmers and cattle. `app/watch.js` renders the probe feeds and captures crossings. `app/Detections.jsx` provides the inbox, latest alerts and snapshot viewer.
- `app/Phone.jsx` supplies all phone screens. `app/FarmState.jsx` shares state across the site. `app/model.mjs` and `app/readings.mjs` handle the simulation and coach.
- `app/Field.jsx` loads the 3D scene on demand. Camera logic lives in `app/scene.js`. The crop geometry and lighting assets live in `app/farm.js` and the probe and particle shader in `app/robot.js`.
- `public/assets` contains website media and fonts.

