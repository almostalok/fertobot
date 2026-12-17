import { useRef, useState, useEffect } from "react";
import {
  Cctv,
  Plus,
  Minus,
  Rotate3D,
  Scan,
  Focus,
  Map,
  Layers,
} from "lucide-react";
import { useFarm } from "./FarmState";
import { readings, display, units } from "./readings.mjs";
import { motion } from "framer-motion";
import { Shot } from "./Detections";

export default function Field({
  s,
  idx,
  choose,
  visible,
  paused,
  resetId,
  page,
  go: openPage,
}) {
  const { notify, active, feed, angle, layer, setLayer, setStream, photos } =
    useFarm();
  const scan = page === "Soil";
  const host = useRef(),
    api = useRef(),
    data = useRef();
  const [status, setStatus] = useState("loading");
  const [load, setLoad] = useState(false);
  const [camera, setCamera] = useState("bot");
  const go = (name) => {
    api.current?.view(name);
    if (["watch", "wide", "bot", "nozzle"].includes(name)) setCamera(name);
  };
  useEffect(() => {
    data.current = {
      s,
      idx,
      visible,
      paused,
      choose,
      setCamera,
      notify,
      active,
      resetId,
      feed,
      angle,
      layer,
      scan,
    };
  });
  useEffect(() => {
    if (active) setLoad(true);
  }, [active]);
  useEffect(() => {
    go("watch");
  }, [resetId]);
  useEffect(() => {
    if (status !== "ready") return;
    if (scan) go("wide");
    if (page === "Market" || page === "Controls") go("bot");
    if (page === "Camera") go("watch");
  }, [status, page, scan]);
  useEffect(() => {
    if (!load) return;
    let cancelled = false;
    import("./scene")
      .then(({ default: setup }) => {
        if (cancelled) return;
        api.current = setup(host.current, data);
        setStatus("ready");
        setStream("ready");
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) {
          setStatus("error");
          setStream("error");
        }
      });
    return () => {
      cancelled = true;
      api.current?.dispose();
    };
  }, [load, setStream]);
  const current = s.zones[idx];
  return (
    <>
      <div className="stage">
        <div className="viewport" ref={host} />
        {status !== "ready" ? (
          <div className="waiting">
            {status === "loading"
              ? "Preparing the 3D field…"
              : "3D unavailable. Enable WebGL 2 and reload to orbit the field."}
          </div>
        ) : (
          <>
            <div className="viewbar">
              {[
                [Cctv, "watch", "Watch"],
                [Map, "wide", "Field"],
                [Scan, "bot", "Bot"],
                [Focus, "nozzle", "Nozzle"],
              ].map(([Icon, key, title]) => (
                <button
                  key={key}
                  aria-pressed={camera === key}
                  onClick={() => go(key)}
                >
                  <Icon size={16} />
                  {title}
                  {camera === key && (
                    <motion.span
                      layoutId="camera-highlight"
                      transition={{
                        type: "spring",
                        bounce: 0.15,
                        duration: 0.35,
                      }}
                    />
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="soilToggle"
              title="Toggle soil map"
              aria-label="Toggle soil map"
              aria-pressed={scan}
              onClick={() => {
                openPage(scan ? "Controls" : "Soil");
                if (scan) go("bot");
              }}
            >
              <Layers size={18} />
            </button>
            {scan && (
              <select
                aria-label="Field sensor layer"
                className="layerChoice"
                value={layer}
                onChange={(e) => setLayer(e.target.value)}
              >
                {Object.keys(units).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            )}
            <div className="zoom">
              {[
                [Plus, "in", "Zoom in"],
                [Minus, "out", "Zoom out"],
                [Rotate3D, "turn", "Rotate camera"],
              ].map(([Icon, key, label]) => (
                <button
                  title={label}
                  aria-label={label}
                  key={key}
                  onClick={() => go(key)}
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>
            {camera === "watch" &&
            photos.length &&
            !paused &&
            s.time - photos[0].time < 10 ? (
              <motion.div
                key={photos[0].id}
                className="watchAlert"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Shot
                  photo={photos[0]}
                  go={(name) => {
                    openPage(name);
                    if (matchMedia("(max-width:760px)").matches)
                      document
                        .querySelector("#field .handset")
                        ?.scrollIntoView({ block: "end" });
                  }}
                />
              </motion.div>
            ) : (
              <div className="hud">
                <span className={current.on && !paused ? "activeJet" : ""} />
                {paused
                  ? "Paused"
                  : !current.online
                    ? "Offline"
                    : current.on
                      ? "Spraying"
                      : current.water < 30
                        ? "Dry soil"
                        : "Monitoring"}{" "}
                · {current.name}
              </div>
            )}
          </>
        )}
      </div>
      <div className="selectors">
        {s.zones.map((zone, i) => (
          <button
            key={i}
            onClick={() => {
              choose(i);
              if (i === idx) go("bot");
            }}
            aria-pressed={idx === i}
          >
            Zone {i + 1}{" "}
            <b>
              {zone.online
                ? scan
                  ? display(layer, readings(zone, s.time)[layer])
                  : zone.water.toFixed(1) + "%"
                : "Offline"}
            </b>
            {zone.on && <span />}
          </button>
        ))}
      </div>
    </>
  );
}
