import { initial, update } from "./model.mjs";
import assert from "node:assert/strict";
let s = initial();
const act = (type, i = 0) => {
  s = update(s, { type, i });
};
const ticks = (n) => {
  for (let i = 0; i < n; i++) act("tick");
};
act("auto");
assert.deepEqual(
  s.zones.map((z) => z.on),
  [true, false, false],
);
ticks(16);
assert.ok(s.zones[0].water >= 45 && !s.zones[0].on);
act("water", 1);
act("connect", 1);
assert.ok(!s.zones[1].on && !s.zones[1].online);
act("connect", 1);
act("water", 1);
act("water", 2);
s.tank = 0.6;
ticks(1);
assert.equal(s.tank, 0);
assert.ok(s.zones.every((z) => !z.on));
act("refill");
assert.equal(s.tank, 100);
act("water");
for (let k = 0; k < 30 && s.zones[0].on; k++) act("tick");
assert.equal(s.zones[0].water, 65);
assert.ok(!s.zones[0].on);
act("reset");
assert.deepEqual(s, initial());
import { forecast, coach, readings, units } from "./readings.mjs";
assert.equal(coach(s, 0)[3], "auto");
assert.ok(forecast(s.zones[0]) < s.zones[0].water);
act("auto");
ticks(6);
assert.ok(forecast(s.zones[0]) > s.zones[0].water);
assert.equal(coach(s, 0)[3], "water");
act("connect");
assert.equal(coach(s, 0)[3], "connect");
for (const key of Object.keys(units))
  assert.ok(Number.isFinite(readings(s.zones[2], s.time)[key]));
for (const item of ["Beacon", "Solar wing", "Weather vane"]) {
  const install = { type: "equip", item, i: 1 };
  const changed = update(s, install);
  assert.deepEqual(changed.zones[1].gear, [item]);
  assert.deepEqual(changed.zones[2].gear, []);
  assert.deepEqual(update(changed, install).zones[1].gear, []);
}
console.log("Simulation tests passed");
