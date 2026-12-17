export function initial() {
  return {
    tank: 90,
    light: false,
    auto: false,
    time: 0,
    events: ["Zone 1 · Low moisture detected"],
    zones: [24.5, 47, 39].map((water, i) => ({
      name: ["Seedlings", "Cabbage", "Maize"][i],
      water,
      on: false,
      online: true,
      temp: [20.9, 22, 23][i],
      ph: [6.6, 6.3, 6.8][i],
      ec: [2.6, 2.1, 1.9][i],
      nutrients: [
        [32, 18, 124],
        [54, 25, 162],
        [46, 21, 148],
      ][i],
      gear: [],
      battery: [49, 51, 78][i],
      history: Array.from({ length: 28 }, (_, k) => water + (27 - k) * 0.18),
    })),
  };
}
function log(s, msg) {
  s.events = [msg, ...s.events].slice(0, 18);
}
export function update(state, { type, i, item }) {
  if (type === "reset") return initial();
  const s = { ...state, zones: state.zones.map((z) => ({ ...z })) };
  const zone = s.zones[i];
  function run(n, on, reason) {
    const z = s.zones[n];
    if (on && (!z.online || !s.tank || z.water >= 65)) return;
    if (z.on === on) return;
    z.on = on;
    log(
      s,
      "Zone " +
        (n + 1) +
        " · " +
        (on ? "Watering" : "Stopped") +
        " · " +
        reason,
    );
  }
  switch (type) {
    case "equip": {
      if (!["Beacon", "Weather vane", "Solar wing"].includes(item))
        return state;
      const has = zone.gear.includes(item);
      zone.gear = has
        ? zone.gear.filter((name) => name !== item)
        : [...zone.gear, item];
      log(
        s,
        "Zone " + (i + 1) + " · " + item + (has ? " removed" : " installed"),
      );
      break;
    }
    case "tick": {
      s.time++;
      const active = s.zones.filter((z) => z.on).length;
      const flow = active ? Math.min(0.55, s.tank / active) : 0;
      s.tank = Math.max(0, s.tank - flow * active);
      if (s.tank < 0.001) s.tank = 0;
      s.zones.forEach((z, n) => {
        if (!z.online) return;
        const previous = z.water;
        z.water = Math.max(
          12,
          Math.min(65, z.water + (z.on ? flow * 2.4 : -0.025)),
        );
        z.history = [...z.history.slice(-27), z.water];
        if (previous >= 30 && z.water < 30)
          log(s, "Zone " + (n + 1) + " · Low moisture");
        if (z.on && !s.tank) run(n, false, "Tank empty");
        if (z.on && z.water >= 65) run(n, false, "Upper limit");
      });
      break;
    }
    case "water":
      s.auto = false;
      run(i, !zone.on, "Manual");
      break;
    case "stop":
      s.auto = false;
      s.zones.forEach((_, n) => run(n, false, "All off"));
      s.light = false;
      break;
    case "auto":
      s.auto = !s.auto;
      s.zones.forEach((_, n) => run(n, false, "Mode change"));
      break;
    case "light":
      s.light = !s.light;
      log(s, s.light ? "Field lights on" : "Field lights off");
      break;
    case "refill":
      s.tank = 100;
      log(s, "Tank refilled");
      break;
    case "connect":
      zone.online = !zone.online;
      run(i, false, "Probe offline");
      log(
        s,
        "Probe " + (i + 1) + (zone.online ? " connected" : " disconnected"),
      );
      break;
  }
  if (s.auto)
    s.zones.forEach((z, n) => {
      if (z.water < 30) run(n, true, "Auto");
      if (z.water >= 45) run(n, false, "Target reached");
    });
  return s;
}
