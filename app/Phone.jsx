import { useState, useEffect, useRef } from "react";
import {
  House,
  Cctv,
  SlidersHorizontal,
  Store,
  LayoutGrid,
  Sun,
  Wifi,
  BatteryFull,
  ChevronRight,
  Smartphone,
  User,
  Bell,
  Sparkles,
  Leaf,
  Wind,
  Siren,
  ChevronLeft,
  CloudSun,
  ArrowUpRight,
  X,
} from "lucide-react";
import { useFarm, useVisible } from "./FarmState";
import { Latest, Inbox, Snapshot } from "./Detections";
import {
  coach,
  forecast,
  readings,
  units,
  display,
  ranges,
} from "./readings.mjs";

const nav = {
  Dashboard: House,
  Camera: Cctv,
  Controls: SlidersHorizontal,
  Market: Store,
  More: LayoutGrid,
};
const extra = {
  Soil: Leaf,
  "AI coach": Sparkles,
  Devices: Smartphone,
  Alerts: Bell,
  Profile: User,
};
const titles = {
  Dashboard: "Hello, Alok 🌱",
  Camera: "Farm surveillance",
  Market: "Marketplace",
  Soil: "Soil monitor",
  Probe: "Probe details",
};
const clock = (s) =>
  new Date(63900000 + s.time * 1000).toISOString().slice(11, 19);
function ZonePicker() {
  const { s, idx, select } = useFarm();
  return (
    <div className="phoneZones">
      {s.zones.map((z, i) => (
        <button key={i} aria-pressed={idx === i} onClick={() => select(i)}>
          Zone {i + 1}
        </button>
      ))}
    </div>
  );
}
function Card({ name, go }) {
  const { s, z, setLayer } = useFarm();
  const samples = z.history.map(
    (w, i) => readings(z, s.time - 27 + i, w)[name],
  );
  const v = samples.at(-1);
  const extent = Math.max(
    Math.max(...samples) - Math.min(...samples),
    ranges[name] * 0.1,
  );
  const mid = (Math.max(...samples) + Math.min(...samples)) / 2;
  const pts = samples
    .map((a, i) => i * 4 + "," + (14 - (21 * (a - mid)) / extent))
    .join(" ");
  const color =
    name === "Moisture" && v < 30
      ? "#ffbd49"
      : name === "Temperature"
        ? "#ff9e68"
        : name === "Humidity"
          ? "#73caff"
          : "#49dda3";
  return (
    <button
      className="sensorCard"
      style={{ "--ink": color }}
      onClick={() => {
        setLayer(name);
        go("Soil");
      }}
    >
      <span>{name}</span>
      <b>{display(name, v)}</b>
      <svg viewBox="0 0 108 28">
        <polygon
          points={"0,28 " + pts + " 108,28"}
          fill={color}
          opacity=".13"
        />
        <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" />
      </svg>
    </button>
  );
}
function Coach({ go }) {
  const { s, z, idx, act, setLayer } = useFarm();
  const [title, body, label, action] = coach(s, idx);
  return (
    <div className="inset insight">
      <strong>
        <Sparkles size={15} /> AI coach · Zone {idx + 1}
      </strong>
      <b>{title}</b>
      <p>{body}</p>
      {z.online && (
        <div className="forecast">
          <span>
            Now <b>{z.water.toFixed(1)}%</b>
          </span>
          <ChevronRight size={16} />
          <span>
            In 5 samples <b>{forecast(z).toFixed(1)}%</b>
          </span>
        </div>
      )}
      <button
        className="primary"
        onClick={() => {
          if (action === "compare") {
            setLayer("Nitrogen");
            go("Soil");
          } else act(action);
        }}
      >
        {label}
        <ChevronRight size={15} />
      </button>
      <p>
        Demo suggestions use sensor rules and a local trend forecast. The
        forecast assumes the current trend continues.
      </p>
    </div>
  );
}
function Summary({ go }) {
  const { s, z, idx, alerts, act, paused } = useFarm();
  const online = s.zones.filter((a) => a.online);
  const health = Math.round(
    (100 *
      s.zones.reduce(
        (sum, a) => sum + (a.online ? (a.water < 30 ? 0.55 : 1) : 0),
        0,
      )) /
      3,
  );
  const stats = [
    ["Sensors", online.length, (online.length / 3) * 100],
    ["Tank", Math.ceil(s.tank) + "%", s.tank],
    ["Health", health + "/100", health],
    ["Offline", 3 - online.length, 100 - (100 * online.length) / 3],
    [
      "Lowest battery",
      Math.min(...s.zones.map((a) => a.battery)) + "%",
      Math.min(...s.zones.map((a) => a.battery)),
    ],
  ];
  return (
    <>
      <div className="subline">
        {paused ? "Paused" : z.online ? "Synced now" : "Offline"} · Zone{" "}
        {idx + 1} · {z.name}
      </div>
      <div className="stats">
        {stats.map(([name, value, level], i) => (
          <button
            key={name}
            onClick={() =>
              go(["Devices", "Controls", "AI coach", "Devices", "Devices"][i])
            }
          >
            {name}
            <b>{value}</b>
            <span>
              <em style={{ width: level + "%" }} />
            </span>
          </button>
        ))}
      </div>
      <button className="notice" onClick={() => go("Alerts")}>
        <Bell size={14} />
        {alerts.length} active {alerts.length === 1 ? "alert" : "alerts"} · Tap
        to view <ChevronRight size={16} />
      </button>
      {z.online ? (
        <div className="cardGrid">
          {["Moisture", "Temperature", "pH", "EC"].map((name) => (
            <Card key={name} name={name} go={go} />
          ))}
        </div>
      ) : (
        <button className="primary" onClick={() => act("connect")}>
          Reconnect probe
        </button>
      )}
      <div className="pair">
        <button onClick={() => go("Soil")}>All sensors</button>
        <button onClick={() => go("AI coach")}>AI coach</button>
      </div>
      <div className="meter">
        Tank level · {Math.ceil(s.tank)}%<progress max="100" value={s.tank} />
      </div>
      <div className="inset">
        <strong>
          <CloudSun size={16} /> Weather ·{" "}
          {Math.round(24 + Math.sin(s.time / 16))}°C
        </strong>
        <p>Partly cloudy · Wind 7.4 km/h</p>
      </div>
      <Coach go={go} />
    </>
  );
}
function Soil({ go }) {
  const { s, z, idx, select, layer, setLayer, act } = useFarm();
  return (
    <>
      <ZonePicker />
      <div className="inset">
        <label>
          Compare plots
          <select value={layer} onChange={(e) => setLayer(e.target.value)}>
            {Object.keys(units).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        {s.zones.map((a, i) => {
          const v = readings(a, s.time)[layer];
          return (
            <button
              className="compare"
              key={i}
              aria-pressed={idx === i}
              onClick={() => select(i)}
            >
              {a.name}
              <b>{a.online ? display(layer, v) : "Offline"}</b>
              <progress value={a.online ? v : 0} max={ranges[layer]} />
            </button>
          );
        })}
      </div>
      {z.online ? (
        <>
          <p>{z.name} · Last 28 samples</p>
          <div className="cardGrid">
            {Object.keys(units).map((name) => (
              <Card key={name} name={name} go={go} />
            ))}
          </div>
        </>
      ) : (
        <button className="primary" onClick={() => act("connect")}>
          Reconnect probe
        </button>
      )}
      <button className="primary" onClick={() => go("AI coach")}>
        Review suggestions
      </button>
    </>
  );
}
function Surveillance({ go }) {
  const { idx, z, s, angle, setAngle, stream, setFeed, paused, act } =
    useFarm();
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current;
    if (!z.online || !canvas) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setFeed(canvas);
      else setFeed((old) => (old === canvas ? null : old));
    });
    obs.observe(canvas);
    return () => {
      obs.disconnect();
      setFeed((old) => (old === canvas ? null : old));
    };
  }, [z.online, setFeed]);
  return (
    <>
      <ZonePicker />
      <p>
        CAM 0{idx + 1} · {z.name} · Simulated feed
      </p>
      {z.online ? (
        <>
          <div className="monitor">
            <canvas
              width="576"
              height="324"
              ref={ref}
              aria-label="Farm surveillance from the 3D simulation"
            />
            <span>
              {stream === "error"
                ? "WebGL unavailable"
                : stream === "loading"
                  ? "Connecting…"
                  : paused
                    ? "Paused"
                    : "● Live"}{" "}
              · {clock(s)}
            </span>
          </div>
          <div className="phoneZones">
            {["Bot cam", "Side", "Overhead"].map((name, i) => (
              <button
                key={i}
                aria-pressed={angle === i}
                onClick={() => setAngle(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <Latest go={go} />
          <Toggle
            label="Field lights"
            checked={s.light}
            click={() => act("light")}
          />
          <button
            className="primary"
            disabled={!s.tank || z.water >= 65}
            onClick={() => act("water")}
          >
            {z.on
              ? "Stop spray"
              : !s.tank
                ? "Empty tank"
                : z.water >= 65
                  ? "Moisture limit reached"
                  : "Start spray"}
          </button>
        </>
      ) : (
        <button className="primary" onClick={() => act("connect")}>
          Reconnect probe
        </button>
      )}
      <p>Field activity</p>
      {s.events.slice(0, 4).map((msg, i) => (
        <div key={i} className="notice">
          {msg}
        </div>
      ))}
      <button className="notice" onClick={() => go("Alerts")}>
        See all alerts <ChevronRight size={15} />
      </button>
    </>
  );
}
function Toggle({ label, checked, click, disabled }) {
  return (
    <button
      className="switch"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={click}
    >
      {label}
      <strong>{checked ? "ON" : "OFF"}</strong>
    </button>
  );
}
function Controls() {
  const { s, idx, select, act } = useFarm();
  return (
    <>
      <p>
        Auto starts below 30% and stops at 45%. Manual switches exit auto mode.
      </p>
      <Toggle
        label="Auto irrigation"
        checked={s.auto}
        click={() => act("auto")}
      />
      {s.zones.map((a, i) => (
        <Toggle
          key={i}
          label={
            "Zone " +
            (i + 1) +
            " · " +
            (!a.online
              ? "Offline"
              : !s.tank
                ? "Empty tank"
                : a.water.toFixed(1) + "%")
          }
          checked={a.on}
          disabled={!a.online || !s.tank || a.water >= 65}
          click={() => {
            select(i);
            act("water", i);
          }}
        />
      ))}
      <Toggle
        label="Field lights"
        checked={s.light}
        click={() => act("light")}
      />
      <p>
        Pump {s.zones.some((z) => z.on) ? "running" : "idle"} · Tank{" "}
        {Math.ceil(s.tank)}%
      </p>
      <div className="pair">
        <button onClick={() => act("stop")}>All off</button>
        <button onClick={() => act("refill")}>Refill tank</button>
      </div>
    </>
  );
}
function Market() {
  const { z, idx, act } = useFarm();
  return (
    <>
      <ZonePicker />
      <p>
        Try accessories on the 3D bot. Sample prices only. No orders or
        payments.
      </p>
      {[
        [Siren, "Beacon", "₹990", "Flashes while the plot is dry."],
        [
          Wind,
          "Weather vane",
          "₹1,450",
          "Shows wind direction above the probe.",
        ],
        [Sun, "Solar wing", "₹2,490", "Adds a second solar panel."],
      ].map(([Icon, item, price, desc]) => {
        const installed = z.gear.includes(item);
        return (
          <div className="inset accessory" key={item}>
            <strong>
              <Icon size={20} />
              {item}
              <b>{price}</b>
            </strong>
            <p>{desc}</p>
            <button
              className="primary"
              aria-pressed={installed}
              onClick={() => act("equip", idx, item)}
            >
              {installed ? "Remove from" : "Install on"} Zone {idx + 1}
            </button>
          </div>
        );
      })}
    </>
  );
}
export function Phone({ page, go }) {
  const {
    unread,
    idx,
    select,
    z,
    s,
    alerts,
    act,
    reset,
    paused,
    pause,
    expand,
    openField,
  } = useFarm();
  return (
    <div className="handset">
      <div className="topline">
        {clock(s)}
        <Wifi size={14} />
        <BatteryFull size={19} />
      </div>
      <div key={page} className="screens">
        <div className="appHeading">
          {!nav[page] && (
            <button
              aria-label="Back"
              onClick={() =>
                go(
                  page === "Snapshot"
                    ? "Alerts"
                    : page === "Probe"
                      ? "Devices"
                      : "More",
                )
              }
            >
              <ChevronLeft size={18} />
            </button>
          )}
          <h3>{titles[page] || page}</h3>
          {page !== "Alerts" && (
            <button aria-label="View alerts" onClick={() => go("Alerts")}>
              <Bell size={17} />
              {unread ? (
                <span className="count">{unread}</span>
              ) : (
                !!alerts.length && <span />
              )}
            </button>
          )}
        </div>
        {page === "Dashboard" && <Summary go={go} />}
        {page === "Soil" && <Soil go={go} />}
        {page === "Camera" && <Surveillance go={go} />}
        {page === "Controls" && <Controls />}
        {page === "Market" && <Market />}
        {page === "AI coach" && (
          <>
            <ZonePicker />
            <Coach go={go} />
          </>
        )}
        {page === "More" && (
          <>
            {Object.entries(extra).map(([name, Icon]) => (
              <button
                key={name}
                className="notice menuRow"
                onClick={() => go(name)}
              >
                <Icon size={17} />
                {name}
                <ChevronRight size={16} />
              </button>
            ))}
          </>
        )}
        {page === "Devices" &&
          s.zones.map((a, i) => (
            <div key={i} className="device">
              <button
                onClick={() => {
                  select(i);
                  go("Probe");
                }}
              >
                Probe {i + 1} · {a.name}
                <ChevronRight size={16} />
              </button>
              <p>
                {a.online ? "Connected" : "Offline"} · Battery {a.battery}% · FW
                2.{i + 1}
              </p>
              <button onClick={() => act("connect", i)}>
                {a.online ? "Disconnect" : "Connect"}
              </button>
            </div>
          ))}
        {page === "Probe" && (
          <>
            <ZonePicker />
            <div className="inset">
              Probe {idx + 1} · {z.name}
              <p>
                ID FB-00{idx + 1} · FW 2.{idx + 1}
              </p>
              <p>
                {z.online ? "Connected" : "Offline"} · Battery {z.battery}%
              </p>
              <p>Accessories · {z.gear.join(", ") || "None"}</p>
              <button className="primary" onClick={() => act("connect")}>
                {z.online ? "Disconnect" : "Connect"}
              </button>
            </div>
            <button className="primary" onClick={() => go("Soil")}>
              Sensor readings
            </button>
          </>
        )}
        {page === "Snapshot" && <Snapshot go={go} />}
        {page === "Alerts" && (
          <>
            <Inbox go={go} />
            <p>Active now</p>
            {alerts.length
              ? alerts.map((msg) => (
                  <div key={msg} className="notice warn">
                    {msg}
                  </div>
                ))
              : "All clear"}
            <p>Recent activity</p>
            {s.events.map((msg, i) => (
              <div key={i} className="notice">
                {msg}
              </div>
            ))}
          </>
        )}
        {page === "Profile" && (
          <>
            <p>Alok · Demo farm</p>
            <div className="inset">
              3 plots · 3 solar probes
              <p>
                All devices use simulated readings. Reset clears accessories and
                restores the original readings.
              </p>
            </div>
            <button
              className="primary"
              onClick={() => {
                reset();
                go("Dashboard");
              }}
            >
              Reset simulation
            </button>
          </>
        )}
        {paused && (
          <button className="primary" onClick={() => pause(false)}>
            Resume simulation
          </button>
        )}
        <a
          className="jumpField"
          onClick={() => {
            openField(page);
            expand(false);
          }}
          href="#field"
        >
          View 3D field <ArrowUpRight size={13} />
        </a>
      </div>
      {page === "Dashboard" && <Latest go={go} banner />}
      <div className="dock">
        {Object.entries(nav).map(([name, Icon]) => (
          <button
            key={name}
            aria-pressed={page === name || (!nav[page] && name === "More")}
            onClick={() => go(name)}
          >
            <Icon size={19} />
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Preview() {
  const { expand } = useFarm();
  return (
    <div className="miniApp">
      <div inert={true}>
        <Phone page="Dashboard" go={() => {}} />
      </div>
      <button
        aria-label="Open Alok’s FertoBot app"
        onClick={() => expand(true)}
      />
    </div>
  );
}
export function Expanded() {
  const { expanded, expand } = useFarm();
  const ref = useRef();
  const [page, go] = useState("Dashboard");
  useEffect(() => {
    if (expanded) ref.current.showModal();
    else ref.current.close();
  }, [expanded]);
  return (
    <dialog className="appDialog" ref={ref} onClose={() => expand(false)}>
      <button
        className="dismiss"
        aria-label="Close app"
        onClick={() => expand(false)}
      >
        <X size={18} />
      </button>
      {expanded && <Phone page={page} go={go} />}
    </dialog>
  );
}
export function Gallery() {
  const [page, go] = useState("Dashboard");
  const ref = useRef();
  const { showGallery } = useFarm();
  useVisible(ref, showGallery);
  return (
    <div className="appTour" ref={ref}>
      <Phone page={page} go={go} />
      <div className="tourTabs">
        {Object.entries({ ...nav, ...extra })
          .filter(([name]) => name !== "More")
          .map(([name, Icon]) => (
            <button
              key={name}
              aria-pressed={page === name}
              onClick={() => go(name)}
            >
              <Icon size={17} />
              {titles[name] && name !== "Dashboard" ? titles[name] : name}
            </button>
          ))}
      </div>
    </div>
  );
}
