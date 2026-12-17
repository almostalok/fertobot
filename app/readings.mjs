export function readings(z, time, water = z.water) {
  const wave = Math.sin(time / 12);
  const offset = z.history[0] - water;
  const [n, p, k] = z.nutrients;
  return {
    Moisture: water,
    Temperature: z.temp + offset * 0.035 + wave * 0.35,
    pH: z.ph + offset * 0.006 + wave * 0.035,
    EC: z.ec + offset * 0.012 + wave * 0.038,
    Nitrogen: n + wave * 0.9 + offset * 0.06,
    Phosphorus: p + wave * 0.45 + offset * 0.023,
    Potassium: k + wave * 1.5 + offset * 0.16,
    Humidity: 43.8 + (water - 24.5) * 0.18 + wave * 2.1,
  };
}
export const units = {
  Moisture: "%",
  Temperature: "°C",
  pH: "",
  EC: " mS/cm",
  Nitrogen: " mg/kg",
  Phosphorus: " mg/kg",
  Potassium: " mg/kg",
  Humidity: "%",
};
export const ranges = {
  Moisture: 70,
  Temperature: 45,
  pH: 14,
  EC: 5,
  Nitrogen: 85,
  Phosphorus: 40,
  Potassium: 210,
  Humidity: 100,
};
export function display(key, value) {
  return value.toFixed(key === "pH" ? 2 : 1) + units[key];
}
// Fit a linear trend to recent moisture samples for a short local forecast.
export function forecast(z) {
  const recent = z.history.slice(-6);
  const center = (recent.length - 1) / 2;
  const slope =
    recent.reduce((sum, value, i) => sum + (i - center) * value, 0) /
    recent.reduce((sum, _, i) => sum + (i - center) ** 2, 0);
  const mean = recent.reduce((a, b) => a + b, 0) / recent.length;
  return Math.min(65, Math.max(12, mean + slope * (center + 5)));
}
export function coach(s, i) {
  const z = s.zones[i];
  if (!z.online)
    return [
      "Probe disconnected",
      "Reconnect this probe before using its soil readings.",
      "Reconnect",
      "connect",
    ];
  if (!s.tank)
    return [
      "Tank empty",
      "Refill the simulated tank before running a sprinkler.",
      "Refill tank",
      "refill",
    ];
  if (z.on)
    return [
      "Irrigation in progress",
      "Moisture is " +
        z.water.toFixed(1) +
        "%. " +
        (s.auto
          ? "Auto mode stops at 45%."
          : "Watch the moisture trend and stop when you reach your target."),
      "Stop spraying",
      "water",
    ];
  if (z.water < 30)
    return [
      "Dry soil detected",
      "Moisture is " +
        (30 - z.water).toFixed(1) +
        " points below the demo threshold. Auto mode starts dry zones and stops at 45%.",
      "Enable auto irrigation",
      "auto",
    ];
  if (s.tank < 15)
    return [
      "Tank running low",
      "Top up before the next scheduled run.",
      "Refill tank",
      "refill",
    ];
  if (!s.auto && forecast(z) < 30)
    return [
      "Moisture trending down",
      "The recent trend crosses 30% within five samples. Enable automatic monitoring to water when the threshold is reached.",
      "Enable auto irrigation",
      "auto",
    ];
  return [
    "No watering needed",
    "Moisture is above the 30% trigger. Compare nutrient readings across zones before planning the next application.",
    "Compare zones",
    "compare",
  ];
}
