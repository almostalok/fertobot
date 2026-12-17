import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";
import { useState, useRef } from "react";
import {
  ArrowDown,
  ArrowRight,
  Sunrise,
  Sun,
  Sunset,
  Droplets,
  Radio,
  Check,
  Cctv,
} from "lucide-react";
import { Preview } from "./Phone";
import { useFarm } from "./FarmState";

const scenes = [
  {
    time: "06:15",
    icon: Sunrise,
    step: "Sense",
    title: "The soil dries before the leaves wilt.",
    copy: "Alok’s seedlings look healthy. Below the surface, moisture has dropped to 24.5%. A solar-powered FertoBot probe spots the change on his morning round.",
    flag: "Low moisture",
    value: "24.5%",
    glyph: Droplets,
  },
  {
    time: "12:30",
    icon: Sun,
    step: "Decide",
    title: "One dry plot. Three different needs.",
    copy: "Alok checks his phone from across the farm. The cabbage and maize have enough water. He selects just the seedling plot.",
    flag: "Zone 1 selected",
    value: "Seedlings",
    glyph: Radio,
  },
  {
    time: "17:45",
    icon: Sunset,
    step: "Respond",
    title: "Water stops. The camera stays on.",
    copy: "Automatic irrigation stops at the moisture target. As Alok heads home, a cow steps onto the farm path. FertoBot sends a photo with the time and location.",
    flag: "Watering complete",
    value: "45% moisture",
    glyph: Check,
  },
];
function SceneArt({ index }) {
  const { flag, value, glyph: Glyph } = scenes[index];
  return (
    <div className="dayArt">
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          className="picture"
          initial={{ clipPath: "circle(0% at 54% 50%)", scale: 1.08 }}
          animate={{ clipPath: "circle(85% at 54% 50%)", scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.74, ease: [0.22, 0.72, 0.15, 1] }}
        >
          <div
            className="tile"
            style={{ backgroundPosition: ["left", "center", "right"][index] }}
          >
            {index === 0 && (
              <>
                <svg viewBox="0 0 724 724" aria-label="FertoBot probe">
                  <text
                    x="382"
                    y="319"
                    textAnchor="middle"
                    fill="#12356b"
                    fontFamily="Arial"
                    fontWeight="bold"
                    fontSize="25"
                  >
                    {[..."FERTOBOT"].map((c, i) => (
                      <tspan key={i} x="382" dy={i ? 23 : 0}>
                        {c}
                      </tspan>
                    ))}
                  </text>
                </svg>
                <span className="soilEcho" />
                <span className="soilEcho echo2" />
              </>
            )}
            {index === 1 && (
              <div className="farmerPhone">
                <Preview />
              </div>
            )}
            {index === 2 && (
              <svg
                className="sprinkles"
                viewBox="0 0 724 724"
                aria-hidden="true"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <path
                    key={i}
                    d={
                      "M360 389 Q" +
                      (360 + (i % 2 ? 1 : -1) * (190 - i * 3)) +
                      " " +
                      (110 + i * 17) +
                      " " +
                      (360 + (i % 2 ? 1 : -1) * (370 - i * 12)) +
                      " " +
                      (390 + i * 10)
                    }
                    style={{ animationDelay: -i * 0.22 + "s" }}
                  />
                ))}
              </svg>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
      <motion.div
        key={flag}
        className="callout"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
      >
        <Glyph size={19} />
        <span>
          {flag}
          <b>{value}</b>
        </span>
        {index === 0 && (
          <svg viewBox="0 0 64 32" width="64">
            <motion.path
              d="M2 4L15 9L23 6L36 20L46 17L61 27"
              stroke="#f69248"
              strokeWidth="3"
              fill="none"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              transition={{ duration: 1.25 }}
            />
          </svg>
        )}
      </motion.div>
    </div>
  );
}
export function Journey() {
  const { openField, setAngle } = useFarm();
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const [index, setIndex] = useState(0);
  useMotionValueEvent(p, "change", (v) =>
    setIndex(v < 0.285 ? 0 : v < 0.665 ? 1 : 2),
  );
  const color = useTransform(
    p,
    [0, 0.18, 0.4, 0.54, 0.76, 1],
    ["#eef8e7", "#eff8e9", "#e7f4ff", "#e7f4ff", "#fff0d9", "#fff9ec"],
  );
  const progress = useTransform(p, [0, 0.29, 0.67, 1], [0, 0.5, 1, 1]);
  const arc = useTransform(p, [0, 1], [-37, 31]);
  const { time, icon: Icon, title, copy } = scenes[index];
  function jump(i) {
    const el = ref.current;
    window.scrollTo({
      top:
        el.getBoundingClientRect().top +
        window.scrollY +
        [0.03, 0.47, 0.87][i] * (el.offsetHeight - window.innerHeight),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section id="how" ref={ref}>
      <motion.div className="day" style={{ backgroundColor: color }}>
        <motion.div
          aria-hidden="true"
          className="orbital"
          style={{ rotate: arc }}
        >
          <span />
        </motion.div>
        <div className="dayContent">
          <div className="dayClock">
            <Icon size={22} />A day on Alok’s farm <span>{time}</span>
          </div>
          <div className="dayTabs">
            <div className="rail">
              <motion.div style={{ scaleX: progress }} />
            </div>
            {scenes.map((s, i) => (
              <button
                key={i}
                onClick={() => jump(i)}
                aria-pressed={index === i}
              >
                <span />
                {s.step}
              </button>
            ))}
          </div>
          <SceneArt index={index} />
          <div className="dayCopy">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 13 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: "easeOut" }}
            >
              <h2>{title}</h2>
              <p>{copy}</p>
            </motion.div>
            {index === 2 ? (
              <a
                href="#field"
                className="btn"
                onClick={() => {
                  openField("Camera");
                  setAngle(0);
                }}
              >
                Open the camera <Cctv size={18} />
              </a>
            ) : (
              <button className="nextStory" onClick={() => jump(index + 1)}>
                {index === 0
                  ? "Check the other plots"
                  : "See what happens next"}
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
export function Bridge({ children, variant = "" }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const line = useTransform(p, [0, 0.52], [0, 1]);
  return (
    <div className={"bridge " + variant} ref={ref}>
      <svg width="68" height="84" viewBox="0 0 68 84" aria-hidden="true">
        <motion.path
          d="M34 1 C34 31 3 29 17 45 C28 58 60 21 45 25 C29 29 34 63 34 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          style={{ pathLength: line }}
        />
      </svg>
      <motion.span
        initial={{ opacity: 0, y: 9 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {children}
      </motion.span>
      <ArrowDown size={16} />
    </div>
  );
}
