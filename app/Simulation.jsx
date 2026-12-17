import { useRef } from "react";
import { Radio, Pause, Play, RotateCcw, Droplets } from "lucide-react";
import { useFarm, useVisible } from "./FarmState";
import Field from "./Field";
import { Phone } from "./Phone";
export default function Simulation() {
  const {
    idx,
    z,
    s,
    select,
    act,
    visible,
    see,
    paused,
    pause,
    reset,
    resetId,
    fieldPage: page,
    openField: go,
  } = useFarm();
  const root = useRef();
  useVisible(root, see);
  const action = !z.online
    ? "Reconnect probe"
    : !s.tank
      ? "Refill tank"
      : z.on
        ? "Stop spraying"
        : z.water >= 65
          ? "Upper limit reached"
          : "Spray Zone " + (idx + 1);
  return (
    <section id="field" ref={root}>
      <small>Interactive 3D farm</small>
      <h2>Who just crossed the field?</h2>
      <p>
        Your turn on Alok’s farm. Tap a camera alert to see who passed, then try
        watering the dry plot from Controls.
      </p>
      <div className="lab">
        <div className="plotPanel">
          <div className="toolbar">
            <b>
              <Radio size={18} /> Field view
            </b>
            <button onClick={() => pause(!paused)}>
              {paused ? <Play /> : <Pause />}
              {paused ? "Resume" : "Pause"}
            </button>
            <button
              onClick={() => {
                reset();
                go("Camera");
              }}
            >
              <RotateCcw /> Reset
            </button>
          </div>
          <Field
            page={page}
            go={go}
            s={s}
            idx={idx}
            choose={select}
            visible={visible}
            paused={paused}
            resetId={resetId}
          />
          <div className="tools">
            <div>
              <b>
                Zone {idx + 1} · {z.name}
              </b>
              <div>
                {paused ? "Paused" : s.auto ? "Automatic" : "Manual"} · Tank{" "}
                {Math.ceil(s.tank)}%
              </div>
            </div>
            <button
              disabled={z.online && !!s.tank && z.water >= 65}
              onClick={() =>
                act(!z.online ? "connect" : !s.tank ? "refill" : "water")
              }
            >
              <Droplets />
              {action}
            </button>
          </div>
          <p className="note">
            Simulated readings and accelerated time. No physical equipment is
            connected.
          </p>
        </div>
        <Phone page={page} go={go} />
      </div>
    </section>
  );
}
