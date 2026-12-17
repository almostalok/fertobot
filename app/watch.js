import * as T from "three";
import { populate } from "./visitors";

export function watchFarm(scene, renderer, centers) {
  const actors = populate(scene);
  const lens = new T.PerspectiveCamera(57, 16 / 9, 0.025, 180);
  const frame = document.createElement("canvas");
  frame.width = 768;
  frame.height = 432;
  const ctx = frame.getContext("2d");
  const tracked = new Set();
  let elapsed = 0,
    lastAlert = 0,
    lastFeed = 0,
    previousReset;
  const v = new T.Vector3();
  function aim(i, angle) {
    const x = centers[i];
    if (angle === 0) {
      lens.position.set(x, 1.93, 0.22);
      lens.lookAt(x, 0.96, 3.6);
    } else if (angle === 1) {
      lens.position.set(x + 2.25, 2.45, 5.78);
      lens.lookAt(x, 1, 1.45);
    } else {
      lens.position.set(x, 8, 2.56);
      lens.lookAt(x, 0, 2.5);
    }
    lens.updateMatrixWorld();
  }
  function detect(i) {
    const boxes = [];
    for (let j = 0; j < actors.length; j++) {
      const { root, kind, width, height } = actors[j],
        p = root.position;
      if (p.z < 1.2 || Math.abs(p.x - centers[i]) > 2.81) continue;
      const left = v.set(p.x + width * 0.5, height / 2, p.z).project(lens).x;
      const right = v.set(p.x - width * 0.5, height / 2, p.z).project(lens).x;
      const top = v.set(p.x, height + 0.08, p.z).project(lens).y;
      const bottom = v.set(p.x, -0.065, p.z).project(lens).y;
      if (left < -1 || right > 1 || top > 1 || bottom < -1) continue;
      boxes.push({
        key: i + "-" + j,
        zone: i,
        kind,
        x: (1 + left) * 384,
        y: (1 - top) * 216,
        w: (right - left) * 384,
        h: (top - bottom) * 216,
        delta: Math.abs(p.x - centers[i]),
      });
    }
    return boxes;
  }
  function capture(i, angle, s, boxes) {
    aim(i, angle);
    const canvas = renderer.domElement;
    const w = Math.min(canvas.width, (canvas.height * 16) / 9),
      h = (w * 9) / 16,
      ratio = renderer.getPixelRatio();
    renderer.setViewport(0, 0, w / ratio, h / ratio);
    renderer.render(scene, lens);
    ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, 768, 432);
    renderer.setViewport(0, 0, canvas.width / ratio, canvas.height / ratio);
    ctx.font = "bold 20px Arial";
    for (const b of boxes) {
      const tint = b.kind === "Person" ? "#ffe17b" : "#70ffd0";
      ctx.strokeStyle = tint;
      ctx.lineWidth = 3;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = tint;
      const ty = Math.max(2, b.y - 31);
      ctx.fillRect(b.x, ty, ctx.measureText(b.kind).width + 20, 31);
      ctx.fillStyle = "#10201d";
      ctx.fillText(b.kind, b.x + 10, ty + 22);
    }
    ctx.fillStyle = "#0a201edb";
    ctx.fillRect(14, 14, 238, 34);
    ctx.fillStyle = "white";
    ctx.font = "bold 18px monospace";
    ctx.fillText(
      "CAM 0" +
        (i + 1) +
        "  ·  " +
        new Date(63900000 + s.time * 1000).toISOString().slice(11, 19),
      25,
      37,
    );
  }
  return function step(
    now,
    dt,
    { s, idx, angle, feed, paused, notify, resetId },
  ) {
    if (previousReset !== resetId) {
      previousReset = resetId;
      tracked.clear();
      elapsed = 0;
      lastAlert = 0;
    }
    if (!paused) elapsed += dt;
    actors.forEach((a) => a.move(elapsed));
    const all = centers.map((_, i) => {
      if (!s.zones[i].online) return [];
      aim(i, 0);
      return detect(i);
    });
    const candidates = all.flat();
    for (const id of tracked)
      if (!candidates.some((a) => a.key === id)) tracked.delete(id);
    if (!paused && elapsed - lastAlert >= 0.6) {
      const found = [...all[idx], ...candidates].find(
        (b) => b.delta < 1.45 && !tracked.has(b.key),
      );
      if (found) {
        tracked.add(found.key);
        lastAlert = elapsed;
        capture(found.zone, 0, s, [found]);
        notify({
          id: found.key + "-" + elapsed,
          zone: found.zone,
          kind: found.kind,
          time: s.time,
          image: frame.toDataURL("image/jpeg", 0.91),
        });
      }
    }
    if (feed && s.zones[idx].online && now - lastFeed >= 66) {
      lastFeed = now;
      capture(idx, angle, s, angle === 0 ? all[idx] : []);
      feed.getContext("2d").drawImage(frame, 0, 0, feed.width, feed.height);
    }
  };
}
