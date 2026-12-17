import { watchFarm } from "./watch";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { farm } from "./farm";
import { robot, jet } from "./robot";
import { readings, ranges } from "./readings.mjs";

export default function setup(host, data) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(43, 1, 0.035, 180);
  let previousGear = "";
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const canvas = renderer.domElement;
  canvas.setAttribute(
    "aria-label",
    "3D FertoBot field. Drag to orbit, pinch or scroll to zoom.",
  );
  host.appendChild(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  scene.background = new T.Color(0xc9eaff);
  scene.fog = new T.FogExp2(0xcde4ed, 0.012);
  const ambient = new T.HemisphereLight(0xf4fbff, 0xffecca, 1.8);
  const sun = new T.DirectionalLight(0xffefd9, 2.85);
  sun.position.set(-6, 9, 7);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -11,
    right: 11,
    top: 11,
    bottom: -11,
    near: 0.5,
    far: 32,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.009;
  sun.shadow.bias = -0.00015;
  scene.add(sun, ambient);
  const { beds, sky, breeze } = farm(scene);
  const centers = [-5.6, 0, 5.6];
  const step = watchFarm(scene, renderer, centers);
  const bots = centers.map((x, i) => ({
    ...robot(scene, x, i),
    spray: jet(scene, x),
  }));
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.095;
  controls.minDistance = 0.65;
  controls.maxDistance = 22;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minPolarAngle = 0.09;
  controls.rotateSpeed = 0.65;
  const aim = new T.Vector3(),
    endPos = new T.Vector3();
  let flying = false,
    lastIdx = -1,
    mode = "bot",
    height = 600;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function view(name, snap = false) {
    const idx = data.current.idx,
      x = centers[idx];
    if (name === "in" || name === "out" || name === "turn") {
      flying = false;
      if (name === "turn") controls.rotateLeft(Math.PI / 4);
      else if (name === "in") controls.dollyIn(0.78);
      else controls.dollyOut(0.78);
      controls.update();
      return;
    }
    mode = name;
    const watch = name === "watch",
      wide = name === "wide",
      close = name === "nozzle";
    data.current.setCamera(name);
    aim.set(
      wide ? 0 : x + (close ? 0.36 : 0),
      watch ? 1 : wide ? 0.2 : close ? 1.65 : 1.47,
      watch ? 2.25 : 0,
    );
    endPos
      .copy(aim)
      .add(
        watch
          ? new T.Vector3(2.1, 2.33, 5.92)
          : wide
            ? new T.Vector3(0.2, 18, 9)
            : close
              ? new T.Vector3(0.65, 0.27, 1.48)
              : new T.Vector3(1.45, 0.8, host.clientHeight < 350 ? 4.54 : 4.08),
      );
    flying = true;
    lastIdx = idx;
    if (snap || reduced) {
      camera.position.copy(endPos);
      controls.target.copy(aim);
      controls.update();
      flying = false;
    }
  }
  controls.addEventListener("start", () => {
    flying = false;
  });
  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.fov = Math.max(
      43,
      Math.min(78, (2 * Math.atan(0.62 / camera.aspect) * 180) / Math.PI),
    );
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    height = canvas.height;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  view("watch", true);
  let down,
    frame,
    last = 0;
  const pointerDown = (e) => {
    down = e.isPrimary ? [e.clientX, e.clientY] : null;
  };
  function pick(e) {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4)
      return;
    const rect = canvas.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(
      {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: 1 - ((e.clientY - rect.top) / rect.height) * 2,
      },
      camera,
    );
    const hit = ray.intersectObjects(
      [...bots.map((b) => b.body), ...beds],
      true,
    )[0];
    if (hit) {
      const i = T.MathUtils.clamp(Math.round(hit.point.x / 5.6) + 1, 0, 2);
      data.current.choose(i);
      if (i === lastIdx) view("bot");
    }
  }
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointerup", pick);
  function render(now) {
    frame = requestAnimationFrame(render);
    const { s, visible, paused, idx, layer, scan } = data.current;
    if (
      !data.current.active ||
      document.hidden ||
      now - last < (flying || s.zones.some((z) => z.on) ? 15 : 31)
    )
      return;
    const dt = Math.min((now - last) * 0.001, 0.06);
    last = now;
    if (idx !== lastIdx) view(mode === "wide" ? "bot" : mode);
    if (flying) {
      const t = 1 - Math.exp(-dt * 6);
      controls.target.lerp(aim, t);
      camera.position.lerp(endPos, t);
      if (camera.position.distanceTo(endPos) < 0.005) flying = false;
    }
    controls.update();
    if (!reduced && !paused) breeze.value += dt;
    sun.intensity = s.light ? 0.25 : 2.85;
    ambient.intensity = s.light ? 0.64 : 1.8;
    sky.material.color.set(s.light ? 0x6b76a5 : 0xffffff);
    sky.position.copy(camera.position);
    const gear = s.zones.map((z) => z.gear.join(":")).join("|");
    if (gear !== previousGear) {
      previousGear = gear;
      renderer.shadowMap.needsUpdate = true;
    }
    bots.forEach((b, i) => {
      const z = s.zones[i];
      b.accessories(z, breeze.value);
      b.lamp.color.set(!z.online ? 0xff4630 : z.on ? 0x00dfff : 0x39ffa5);
      b.lampLight.intensity = s.light ? 6 : 0;
      b.spray(z.on, paused ? 0 : dt, height, b.rotor);
      beds[i].material.color.setScalar(1 - z.water * 0.009);
      const ratio = readings(z, s.time)[layer] / ranges[layer];
      beds[i].material.emissive.setHSL(0.07 + 0.44 * ratio, 0.95, 0.36);
      beds[i].material.emissiveIntensity = scan && z.online ? 0.62 : 0;
    });
    step(now, dt, data.current);
    if (visible) renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(render);
  return {
    view,
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointerup", pick);
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        obj.material?.map?.dispose();
        obj.material?.dispose();
        if (obj.isInstancedMesh) obj.dispose();
      });
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
