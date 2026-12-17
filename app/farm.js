import * as T from "three";

let seed = 37;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function soil() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#765032";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 63000; i++) {
    let x = random() * 512,
      y = random() * 512,
      r = random() ** 4 * 5 + 0.32;
    ctx.fillStyle = [
      "#341c1170",
      "#b787575c",
      "#392c1c85",
      "#da97523b",
      "#9f694580",
    ][i % 5];
    ctx.fillRect(x, y, r * 1.6, r);
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(3, 7);
  tex.anisotropy = 4;
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function leaf(kind) {
  const v = [],
    colors = [],
    idx = [],
    uv = [];
  const width = [0.33, 0.52, 0.094][kind];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    for (let j = 0; j < 5; j++) {
      let u = (j - 2) / 2;
      let w = width * (0.013 + Math.sin(Math.PI * t) ** 0.69);
      uv.push((u + 1) * 0.5, t);
      v.push(
        w * u,
        0.86 * Math.sin(2.06 * t) + u * u * w * 0.4 - 0.3 * t * t,
        t,
      );
      const a = 0.33 + 0.64 * t + (j === 2 ? 0.15 : 0);
      colors.push(a, a, a);
      if (i && j) {
        const k = i * 5 + j;
        idx.push(k - 6, k - 5, k, k - 6, k, k - 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function farm(scene) {
  const backdrop = new T.TextureLoader().load("/assets/horizon.png");
  backdrop.colorSpace = T.SRGBColorSpace;
  const sky = new T.Mesh(
    new T.SphereGeometry(90, 80, 36),
    new T.MeshBasicMaterial({ map: backdrop, side: T.BackSide, fog: false }),
  );
  sky.rotation.y = 1.36;
  scene.add(sky);
  const crops = new T.TextureLoader().load("/assets/crops.png");
  crops.colorSpace = T.SRGBColorSpace;
  crops.anisotropy = 8;
  crops.wrapS = crops.wrapT = T.RepeatWrapping;
  crops.repeat.set(8, 8);
  const ground = new T.Mesh(
    new T.PlaneGeometry(92, 92),
    new T.MeshLambertMaterial({ map: crops, color: 0xc3d2b0 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.12;
  scene.add(ground);
  const map = soil();
  // Keep the camera lanes open, with a strip of packed soil between beds.
  const road = map.clone();
  road.repeat.set(10, 1);
  for (const side of [-1, 1]) {
    const path = new T.Mesh(
      new T.PlaneGeometry(22, 3.12),
      new T.MeshLambertMaterial({ map: road, color: 0xffdeaf }),
    );
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.033, side * 3.96);
    path.receiveShadow = true;
    scene.add(path);
  }
  for (const side of [-1, 1]) {
    const path = new T.Mesh(
      new T.PlaneGeometry(10.95, 2.8),
      new T.MeshLambertMaterial({ map: road, color: 0xffdeaf }),
    );
    path.rotation.x = -Math.PI / 2;
    path.rotation.z = Math.PI * 0.5;
    path.position.set(side * 9.77, 0.034, 0);
    scene.add(path);
  }
  const veins = document.createElement("canvas");
  veins.width = 128;
  veins.height = 256;
  const paint = veins.getContext("2d");
  paint.fillStyle = "#c7d5bb";
  paint.fillRect(0, 0, 128, 256);
  paint.strokeStyle = "#f2ffdb";
  paint.lineWidth = 2;
  paint.beginPath();
  paint.moveTo(64, 0);
  paint.lineTo(64, 256);
  paint.stroke();
  paint.lineWidth = 1.2;
  for (let j = 0; j < 20; j++)
    for (const sign of [-1, 1]) {
      paint.beginPath();
      paint.moveTo(64, j * 14);
      paint.quadraticCurveTo(
        64 + sign * 24,
        j * 14 - 19,
        64 + sign * 66,
        j * 14 - 29,
      );
      paint.stroke();
    }
  const ribs = new T.CanvasTexture(veins);
  const beds = [];
  const breeze = { value: 0 };
  const dummy = new T.Object3D(),
    tint = new T.Color();
  for (let k = 0; k < 3; k++) {
    const center = (k - 1) * 5.6;
    const bed = new T.Mesh(
      new T.PlaneGeometry(5.61, 14, 112, 1),
      new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.025 }),
    );
    const coords = bed.geometry.attributes.position;
    for (let i = 0; i < coords.count; i++)
      coords.setZ(
        i,
        0.065 * Math.cos((coords.getX(i) * Math.PI * 2) / 0.56) - 0.04,
      );
    bed.geometry.computeVertexNormals();
    bed.rotation.x = -Math.PI / 2;
    bed.position.x = center;
    bed.receiveShadow = true;
    scene.add(bed);
    beds.push(bed);
    const leaves = new T.InstancedMesh(
      leaf(k),
      new T.MeshLambertMaterial({
        side: T.DoubleSide,
        vertexColors: true,
        map: ribs,
      }),
      4400,
    );
    leaves.material.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = breeze;
      shader.vertexShader =
        "uniform float breeze;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
    float phase=instanceMatrix[3].x*1.6+instanceMatrix[3].z*.7+breeze*1.65;
    transformed.x+=.033*uv.y*sin(phase);
    transformed.y+=.027*uv.y*sin(phase*1.8);
    #include <project_vertex>
   `,
        );
    };
    leaves.receiveShadow = leaves.castShadow = true;
    let count = 0;
    for (let row = -4; row <= 4; row++)
      for (let plant = -14; plant <= 14; plant++) {
        let x = 0.56 * row + (random() - 0.5) * 0.085,
          z = plant * 0.48 + (random() - 0.5) * 0.15;
        if (
          Math.hypot(x, z) < 0.52 ||
          (Math.abs(z) > 2.3 && Math.abs(z) < 5.63)
        )
          continue;
        const size = (0.81 + random() * 0.4) * [0.285, 0.36, 0.49][k];
        const offset = random() * 6;
        for (let j = 0; j < 10; j++) {
          dummy.position.set(x + center, 0.01 + (k === 2 ? j * 0.045 : 0), z);
          dummy.rotation.set(
            -0.065 * j - random() * 0.19,
            offset + j * 2.4,
            0,
            "YXZ",
          );
          dummy.scale.setScalar(size * (1.18 - random() * 0.29));
          dummy.updateMatrix();
          leaves.setMatrixAt(count, dummy.matrix);
          tint.setHSL(
            [0.232, 0.249, 0.22][k] + 0.035 * random(),
            0.45 + random() * 0.4,
            0.23 + random() * 0.18,
          );
          leaves.setColorAt(count++, tint);
        }
      }
    leaves.count = count;
    scene.add(leaves);
    for (const x of [-2.6, 2.6]) {
      const line = new T.Mesh(
        new T.CylinderGeometry(0.024, 0.024, 14, 10),
        new T.MeshStandardMaterial({ color: 0x202322 }),
      );
      line.rotation.x = Math.PI / 2;
      line.position.set(center + x, 0.015, 0);
      scene.add(line);
    }
  }

  return { beds, sky, breeze };
}
