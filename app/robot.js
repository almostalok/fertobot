import * as T from "three";

export function robot(scene, x, zone) {
  const body = new T.Group();
  scene.add(body);
  body.position.x = x;
  const mat = (color, metalness = 0.12, roughness = 0.48) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const white = mat(0xf7faf8),
    blue = mat(0x082751),
    silver = mat(0xc6ced3, 0.52, 0.33),
    rubber = mat(0x15222c),
    brass = mat(0xd2a250, 0.53);
  function part(shape, material, x, y, z, parent = body) {
    const mesh = new T.Mesh(shape, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const cylinder = (r, h, m, y, x = 0, z = 0) =>
    part(new T.CylinderGeometry(r, r, h, 36), m, x, y, z);
  const box = (w, h, d, m, x, y, z, parent) =>
    part(new T.BoxGeometry(w, h, d), m, x, y, z, parent);
  function tube(points, r, m) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    part(new T.TubeGeometry(path, 32, r, 10, false), m, 0, 0, 0);
  }
  // Stainless probe cage and cable
  for (const dx of [-0.105, 0.105])
    for (const dz of [-0.105, 0.105]) {
      box(0.022, 0.39, 0.022, silver, dx, 0.175, dz);
      box(0.22, 0.022, 0.022, silver, 0, dz < 0 ? 0.08 : 0.31, dx);
      box(0.022, 0.022, 0.22, silver, dx, dz < 0 ? 0.08 : 0.31, 0);
    }
  box(0.25, 0.035, 0.25, silver, 0, 0.37, 0);
  cylinder(0.097, 0.104, blue, 0.423);
  cylinder(0.082, 1.54, white, 1.23);
  for (const h of [0.486, 1.96]) cylinder(0.086, 0.016, silver, h);
  cylinder(0.091, 0.075, blue, 2);
  cylinder(0.055, 0.13, silver, 2.089);
  tube(
    [
      [-0.06, 0.45, 0],
      [-0.19, 0.46, 0],
      [-0.178, 0.57, 0],
      [-0.127, 0.625, 0],
    ],
    0.013,
    blue,
  );
  box(0.055, 0.116, 0.066, mat(0x9ec830), -0.104, 0.65, 0);
  // Printed wrap around the enclosure
  const label = document.createElement("canvas");
  label.width = 512;
  label.height = 1536;
  const ctx = label.getContext("2d");
  ctx.fillStyle = "#f7faf8";
  ctx.fillRect(0, 0, 512, 1536);
  ctx.font = "bold 110px Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = "#0b305e";
  [..."FERTOBOT"].forEach((c, i) => ctx.fillText(c, 256, 172 + 156 * i));
  ctx.font = "bold 55px Arial";
  ctx.fillText("0" + (zone + 1), 256, 1450);
  const decal = new T.CanvasTexture(label);
  decal.colorSpace = T.SRGBColorSpace;
  decal.anisotropy = 8;
  part(
    new T.CylinderGeometry(
      0.0824,
      0.0824,
      1.04,
      48,
      1,
      true,
      -Math.PI,
      Math.PI * 2,
    ),
    new T.MeshStandardMaterial({ map: decal }),
    0,
    1.1,
    0,
  );
  for (const h of [0.52, 1.91])
    for (const dx of [-0.063, 0.063])
      part(new T.SphereGeometry(0.007), silver, dx, h, 0.055);
  const lamp = new T.MeshBasicMaterial({ color: 0x39ffa5 });
  cylinder(0.02, 0.02, rubber, 1.834, 0, 0.083).rotation.x = Math.PI / 2;
  cylinder(0.014, 0.012, lamp, 1.834, 0, 0.093).rotation.x = Math.PI / 2;
  // Framed photovoltaic module
  const panel = new T.Group();
  body.add(panel);
  panel.position.y = 2.19;
  panel.rotation.x = 0.39;
  box(0.87, 0.043, 0.59, silver, 0, 0, 0, panel);
  box(0.848, 0.006, 0.568, rubber, 0, 0.024, 0, panel);
  const cell = mat(0x173b67, 0.27, 0.26);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++)
      box(
        0.135,
        0.004,
        0.135,
        cell,
        (i - 2.5) * 0.14,
        0.029,
        (j - 1.5) * 0.14,
        panel,
      );
  for (let i = -5; i <= 5; i++)
    box(0.002, 0.001, 0.55, silver, i * 0.07, 0.032, 0, panel);
  for (const d of [-1, 1])
    box(0.033, 0.27, 0.028, silver, 0.126 * d, 2.073, 0).rotation.z = -d * 0.85;
  tube(
    [
      [0, 1.95, -0.08],
      [0, 2.03, -0.17],
      [0.19, 2.09, -0.16],
      [0.24, 2.19, -0.14],
    ],
    0.009,
    rubber,
  );
  // Side arm, valve and swivel nozzle
  cylinder(0.047, 0.106, silver, 1.57, 0.105).rotation.z = Math.PI / 2;
  cylinder(0.04, 0.045, brass, 1.57, 0.17).rotation.z = Math.PI / 2;
  tube(
    [
      [0.18, 1.57, 0],
      [0.305, 1.57, 0],
      [0.35, 1.59, 0],
      [0.36, 1.67, 0],
    ],
    0.018,
    silver,
  );
  cylinder(0.028, 0.054, blue, 1.675, 0.36);
  cylinder(0.035, 0.024, brass, 1.712, 0.36);
  const rotor = new T.Group();
  rotor.position.set(0.36, 1.74, 0);
  body.add(rotor);
  box(0.126, 0.035, 0.041, blue, 0, 0, 0, rotor);
  for (const d of [-1, 1])
    box(0.026, 0.026, 0.03, brass, d * 0.067, 0, 0, rotor).rotation.z =
      d * 0.35;
  const lampLight = new T.PointLight(0xffdd9c, 0, 4);
  lampLight.position.set(0, 1.89, 0.21);
  body.add(lampLight);
  // Camera and optional marketplace accessories are mounted on each probe.
  box(0.13, 0.09, 0.11, white, 0, 1.93, 0.112);
  cylinder(0.038, 0.043, rubber, 1.93, 0, 0.173).rotation.x = Math.PI / 2;
  cylinder(0.026, 0.01, mat(0x234b66, 0.4, 0.14), 1.93, 0, 0.197).rotation.x =
    Math.PI / 2;
  const wing = panel.clone();
  wing.position.x = -0.89;
  body.add(wing);
  const vane = new T.Group();
  body.add(vane);
  box(0.021, 0.6, 0.021, silver, 0, 2.39, -0.09, vane);
  const arrow = new T.Group();
  vane.add(arrow);
  arrow.position.set(0, 2.66, -0.09);
  const orange = mat(0xf06b12);
  box(0.45, 0.028, 0.02, orange, 0, 0, 0, arrow);
  box(0.12, 0.113, 0.025, orange, -0.2, 0, 0, arrow);
  part(
    new T.ConeGeometry(0.073, 0.13, 4),
    orange,
    0.23,
    0,
    0,
    arrow,
  ).rotation.z = -Math.PI / 2;
  const beacon = new T.Group();
  body.add(beacon);
  box(0.24, 0.03, 0.05, silver, -0.16, 1.55, 0, beacon);
  part(
    new T.CylinderGeometry(0.077, 0.077, 0.035, 20),
    blue,
    -0.26,
    1.58,
    0,
    beacon,
  );
  const bulb = new T.MeshBasicMaterial({ color: 0xffb500 });
  part(
    new T.CapsuleGeometry(0.065, 0.044, 8, 18),
    bulb,
    -0.26,
    1.66,
    0,
    beacon,
  );
  function accessories(zone, time) {
    wing.visible = zone.gear.includes("Solar wing");
    vane.visible = zone.gear.includes("Weather vane");
    beacon.visible = zone.gear.includes("Beacon");
    bulb.color.set(
      !zone.online
        ? 0x595651
        : zone.water >= 30
          ? 0x18d984
          : Math.sin(time * 6) > 0
            ? 0xff5028
            : 0xffd449,
    );
    arrow.rotation.y = 0.45 * Math.sin(time * 1.7);
  }
  return { body, lamp, rotor, lampLight, accessories };
}

// Particle attributes encode emission phase, horizontal speed and angular spread.
// Each droplet retains the heading of the rotating nozzle at emission time.
export function jet(scene, x) {
  const geo = new T.BufferGeometry(),
    seeds = [];
  for (let i = 0; i < 9800; i++)
    seeds.push(Math.random(), Math.random(), Math.random());
  geo.setAttribute("position", new T.Float32BufferAttribute(seeds, 3));
  const material = new T.ShaderMaterial({
    uniforms: {
      clock: { value: 0 },
      start: { value: 0 },
      end: { value: 0 },
      scale: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
   uniform float clock,start,end,scale;
   varying float opacity;
   void main(){
    float t=fract(clock+position.x);
    float born=clock-t;
    float jitter=position.z-.5;
    float direction=born*2.05+step(.5,fract(position.x*117.))*3.14159+jitter*.21;
    float speed=1.85+position.y*.84;
    float r=.075+speed*t;
    float speedY=1.4+jitter*.78;
    float h=speedY*t-4.905*t*t;
    float hit=(speedY+sqrt(speedY*speedY+19.62*1.71))/9.81;
    float after=max(0.,t-hit);
    if(after>0.){
     h=-1.71+(.65+position.y)*after-8.*after*after;
     r-=speed*after*.8;
    }
    vec4 eye=modelViewMatrix*vec4(cos(direction)*r,h,-sin(direction)*r,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(scale*(.005+.008*position.y)/max(.1,-eye.z),1.,7.);
    opacity=born>=start && born<=end && h> -1.71 ? .84-.48*t : 0.;
   }`,
    fragmentShader: `
   varying float opacity;
   void main(){
    float d=length(gl_PointCoord-vec2(.5));
    gl_FragColor=vec4(.78,.94,1.,opacity*(1.-smoothstep(.14,.5,d)));
   }`,
  });
  const points = new T.Points(geo, material);
  points.position.set(x + 0.36, 1.74, 0);
  points.frustumCulled = false;
  scene.add(points);
  let active = false,
    clock = 0,
    ended = -2;
  return (on, dt, scale, rotor) => {
    const u = material.uniforms;
    if (on !== active) {
      if (on) u.start.value = clock;
      else ended = clock;
      active = on;
    }
    if (!on && clock - ended > 1) {
      points.visible = false;
      return;
    }
    points.visible = true;
    clock += dt;
    u.end.value = on ? clock : ended;
    u.clock.value = clock;
    u.scale.value = scale;
    rotor.rotation.y = u.end.value * 2.05;
  };
}
