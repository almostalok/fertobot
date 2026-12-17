import * as T from "three";

// Local +X is forward. Each joint pivots at the end of the previous segment.
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
const skin = 0x9f512e,
  dark = 0x211a18,
  cream = 0xfff6df;
function shape(parent, geo, color, x, y, z) {
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, roughness: 0.88 }),
  );
  parent.add(mesh);
  mesh.position.set(x, y, z);
  return mesh;
}
function oval(parent, color, x, y, z, rx, ry, rz) {
  const o = shape(parent, new T.SphereGeometry(1, 14, 10), color, x, y, z);
  o.scale.set(rx, ry, rz);
  return o;
}
function tube(parent, color, x, y, z, top, bottom, length) {
  return shape(
    parent,
    new T.CylinderGeometry(top, bottom, length, 14),
    color,
    x,
    y,
    z,
  );
}
function shadow(root, w, d) {
  const plane = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 p;void main(){gl_FragColor=vec4(.10,.055,.03,.56*(1.-smoothstep(.07,.50,length(p-.5))));}",
    }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(0.06, 0.007, -0.09);
  root.add(plane);
}

function farmer(root, second) {
  const shirt = second ? 0x126b72 : 0xe14f20,
    pants = second ? 0x5b432d : 0x1c3550;
  const hips = group(root, 0, 0.9, 0),
    torso = group(hips);
  oval(hips, pants, 0, 0, 0, 0.142, 0.115, 0.18);
  tube(torso, shirt, 0, 0.245, 0, 0.195, 0.15, 0.49).scale.x = 0.75;
  oval(torso, shirt, 0, 0.47, 0, 0.14, 0.096, 0.226);
  tube(torso, cream, 0, 0.526, 0, 0.107, 0.132, 0.04);
  tube(torso, skin, 0, 0.57, 0, 0.07, 0.073, 0.107);
  const head = group(torso, 0.017, 0.695);
  oval(head, skin, 0, 0, 0, 0.116, 0.148, 0.101);
  oval(head, skin, 0.106, -0.006, 0, 0.033, 0.036, 0.024);
  oval(head, dark, -0.044, 0.041, 0, 0.093, 0.113, 0.108);
  oval(head, dark, 0.083, -0.046, 0, 0.035, 0.016, 0.064);
  oval(head, dark, 0.047, -0.106, 0, 0.078, 0.062, 0.083);
  for (const side of [-1, 1]) {
    oval(head, skin, -0.015, 0, side * 0.101, 0.024, 0.036, 0.016);
    oval(head, dark, 0.098, 0.022, side * 0.047, 0.011, 0.01, 0.009);
    oval(head, dark, 0.091, 0.046, side * 0.049, 0.012, 0.006, 0.028);
  }
  if (second) {
    tube(head, 0xdfac57, 0, 0.104, 0, 0.222, 0.227, 0.017);
    tube(head, 0xe5b961, 0, 0.158, 0, 0.105, 0.136, 0.098);
    tube(head, 0x684637, 0, 0.134, 0, 0.131, 0.135, 0.036);
  } else {
    oval(head, 0xf48913, -0.018, 0.116, 0, 0.164, 0.114, 0.15);
    for (let n = 0; n < 3; n++)
      oval(
        head,
        [0xff9710, 0xffb124, 0xff8716][n],
        -0.014,
        0.093 + 0.029 * n,
        0,
        0.167,
        0.055,
        0.155,
      ).rotation.z = n % 2 ? -0.26 : 0.23;
  }
  const limbs = [];
  for (const side of [-1, 1]) {
    const thigh = group(hips, 0, 0, side * 0.092);
    tube(thigh, pants, 0, -0.201, 0, 0.094, 0.067, 0.411);
    const knee = group(thigh, 0, -0.401, 0);
    oval(knee, pants, 0, 0, 0, 0.071, 0.071, 0.068);
    tube(knee, pants, 0, -0.2, 0, 0.066, 0.059, 0.401);
    const boot = group(knee, 0, -0.402, 0);
    tube(boot, 0x422a20, 0, 0.042, 0, 0.068, 0.065, 0.17);
    oval(boot, 0x33241e, 0.05, -0.037, 0, 0.13, 0.062, 0.072);
    const arm = group(torso, 0, 0.444, side * 0.212);
    oval(arm, shirt, 0, 0, 0, 0.082, 0.083, 0.078);
    tube(arm, shirt, 0, -0.123, 0, 0.079, 0.065, 0.25);
    tube(arm, skin, 0, -0.267, 0, 0.054, 0.05, 0.089);
    const elbow = group(arm, 0, -0.297, 0);
    tube(elbow, skin, 0, -0.117, 0, 0.053, 0.036, 0.26);
    oval(elbow, skin, 0, -0.283, 0, 0.049, 0.082, 0.044);
    limbs.push({ side, thigh, knee, arm, elbow, boot });
  }
  shadow(root, 1.2, 0.67);
  return (time, distance) => {
    const phase = distance * 4.96;
    hips.position.y = 0.87 + 0.024 * Math.cos(phase * 2);
    torso.rotation.y = 0.1 * Math.sin(phase);
    head.rotation.y = 0.33 * Math.sin(time * 0.93);
    for (const { side, thigh, knee, arm, elbow, boot } of limbs) {
      const a = phase + (side < 0 ? Math.PI : 0),
        swing = Math.sin(a);
      const bend = 0.1 + 0.61 * Math.max(0, Math.cos(a));
      thigh.rotation.z = 0.37 * swing + 0.5 * bend;
      knee.rotation.z = -bend;
      boot.rotation.z = -thigh.rotation.z + bend;
      arm.rotation.z = -0.37 * swing - 0.13;
      arm.rotation.x = -side * 0.075;
      elbow.rotation.z = 0.32 + 0.14 * swing;
    }
  };
}

function cattle(root, calf) {
  const coat = calf ? 0xa95529 : 0xf5efdc,
    patch = calf ? 0xffdbad : 0x292321;
  const body = group(root, 0, 1, 0);
  oval(body, coat, 0, 0, 0, 0.81, 0.42, 0.356);
  oval(body, coat, -0.47, 0.04, 0, 0.36, 0.383, 0.348);
  oval(body, patch, 0.39, 0.044, 0, 0.35, 0.402, 0.34);
  oval(body, coat, 0.64, 0.13, 0, 0.41, 0.272, 0.23).rotation.z = 0.35;
  for (const side of [-1, 1]) {
    oval(
      body,
      patch,
      -0.49,
      0.104,
      0.27 * side,
      0.231,
      0.236,
      0.097,
    ).rotation.z = 0.4;
    oval(body, patch, -0.19, -0.107, 0.311 * side, 0.125, 0.164, 0.053);
    oval(body, coat, 0.25, -0.079, 0.298 * side, 0.139, 0.161, 0.068);
  }
  const head = group(body, 0.898, 0.23, 0);
  oval(head, patch, 0.09, 0, 0, 0.205, 0.198, 0.184);
  oval(head, coat, 0.217, -0.11, 0, 0.177, 0.197, 0.127).rotation.z = 0.42;
  oval(head, 0xcd8b77, 0.307, -0.24, 0, 0.105, 0.086, 0.147);
  for (const side of [-1, 1]) {
    oval(head, dark, 0.397, -0.224, 0.078 * side, 0.021, 0.013, 0.026);
    oval(head, dark, 0.203, 0.017, 0.145 * side, 0.031, 0.029, 0.025);
    oval(
      head,
      patch,
      0.017,
      0.082,
      0.214 * side,
      0.081,
      0.048,
      0.151,
    ).rotation.x = side * 0.29;
    if (!calf)
      tube(
        head,
        0xeace98,
        0.104,
        0.205,
        0.138 * side,
        0.006,
        0.042,
        0.182,
      ).rotation.x = side * 0.47;
  }
  const tail = group(body, -0.75, 0.217, 0);
  tube(tail, coat, 0, -0.354, 0, 0.027, 0.014, 0.71);
  oval(tail, patch, 0, -0.738, 0, 0.042, 0.127, 0.044);
  const legs = [];
  for (const side of [-1, 1])
    for (const front of [-1, 1]) {
      const hip = group(body, front * 0.495, -0.09, side * 0.202);
      oval(hip, front > 0 ? patch : coat, 0, -0.106, 0, 0.152, 0.285, 0.116);
      const knee = group(hip, 0, -0.41, 0);
      tube(hip, coat, 0, -0.31, 0, 0.098, 0.065, 0.212);
      oval(knee, coat, 0, 0, 0, 0.073, 0.079, 0.07);
      tube(knee, coat, 0, -0.198, 0, 0.059, 0.044, 0.4);
      oval(knee, dark, 0.018, -0.417, 0, 0.083, 0.064, 0.061);
      legs.push({ front, hip, knee, side });
    }
  shadow(root, 2.75, 1.34);
  return (t, d) => {
    const phase = d * (calf ? 5.4 : 3.8);
    body.position.y = 0.969 + 0.016 * Math.sin(phase * 2);
    head.rotation.z =
      -0.11 +
      0.087 * Math.sin(phase) -
      0.49 * Math.max(0, Math.sin(0.81 * t)) ** 6;
    tail.rotation.x = 0.29 * Math.sin(4 * t);
    tail.rotation.z = -0.24;
    for (const { front, hip, knee, side } of legs) {
      const a =
        phase + (side < 0 ? Math.PI : 0) + (front < 0 ? Math.PI * 0.69 : 0);
      const bend = front * 0.48 * Math.max(0, Math.cos(a));
      hip.rotation.z = 0.33 * Math.sin(a) + bend / 2;
      knee.rotation.z = -bend;
    }
  };
}

// Closed, rounded routes with separate walking lanes and headlands.
export function populate(scene) {
  const routes = [
    ["Person", -7.74, 1.07, 3.13, false],
    ["Cow", -0.35, -0.81, 4.78, false],
    ["Calf", 1.7, -0.81, 4.84, true],
    ["Person", 3.9, 1.07, 3.13, true],
    ["Person", 16.5, 1.07, 3.13, false],
    ["Person", -19.4, 1.07, 3.13, true],
    ["Cow", -21.1, -0.81, 4.8, false],
  ];
  return routes.map(([kind, x, speed, z, small]) => {
    const root = group(scene);
    const animate =
      kind === "Person" ? farmer(root, small) : cattle(root, small);
    const scale = small ? (kind === "Person" ? 0.945 : 0.65) : 1;
    root.scale.setScalar(scale);
    const end = z > 4 ? 10.2 : 8.8;
    const points = [
      [-end, z - 1],
      [-end + 0.9, z],
      [0, z],
      [end - 0.9, z],
      [end, z - 1],
      [end, -z + 1],
      [end - 0.9, -z],
      [0, -z],
      [-end + 0.9, -z],
      [-end, -z + 1],
    ];
    const curve = new T.CatmullRomCurve3(
      points.map(([a, b]) => new T.Vector3(a, 0, b)),
      true,
      "catmullrom",
      0.155,
    );
    const length = curve.getLength();
    const start = curve.getLengths(500)[100] + x;
    return {
      root,
      kind,
      height: (kind === "Person" ? 1.84 : 1.62) * scale,
      width: (kind === "Person" ? 0.9 : 2.88) * scale,
      move(time) {
        const u = T.MathUtils.euclideanModulo(
          (start + speed * time) / length,
          1,
        );
        const pt = curve.getPointAt(u),
          dir = curve.getTangentAt(u).multiplyScalar(speed);
        root.position.set(pt.x, 0.034, pt.z);
        root.rotation.y = Math.atan2(-dir.z, dir.x);
        animate(time, (time * Math.abs(speed)) / scale);
      },
    };
  });
}
