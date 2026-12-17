import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Preview } from "./Phone";
import { useFarm } from "./FarmState";
import { Droplets } from "lucide-react";

// Keep server and first client render identical before querying preferences.
function useMotionPreference() {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready && reduce;
}
export function Sky() {
  const reduce = useMotionPreference();
  if (reduce) return null;
  return (
    <motion.svg
      aria-hidden="true"
      className="birds"
      viewBox="0 0 180 94"
      initial={{ x: -50, y: 14, opacity: 0 }}
      animate={{
        x: [-50, 80, 150],
        y: [14, -20, -36],
        opacity: [0, 0.78, 0.62, 0],
      }}
      transition={{ duration: 23, ease: "linear", repeat: Infinity }}
    >
      {[
        [12, 36, 0.64],
        [55, 20, 1],
        [76, 57, 0.8],
        [125, 47, 0.52],
        [43, 76, 0.38],
      ].map(([x, y, s], i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
        >
          <motion.path
            fill="none"
            stroke="#18426b"
            strokeLinecap="round"
            strokeWidth="2.4"
            animate={{
              d: [
                "M0 0 Q9 -1 16 8 Q21 0 34 -2",
                "M0 11 Q9 3 16 8 Q24 4 34 10",
                "M0 0 Q9 -1 16 8 Q21 0 34 -2",
              ],
            }}
            transition={{
              duration: 1.3 + i * 0.19,
              repeat: Infinity,
              repeatDelay: 0.8,
            }}
          />
        </g>
      ))}
    </motion.svg>
  );
}

export function HeroMotion() {
  const { z } = useFarm();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [16, 0, 68]);
  const turn = useTransform(scrollYProgress, [0, 0.5, 1], [-9, 0, 14]);
  const reduce = useMotionPreference();
  return (
    <motion.div
      ref={ref}
      className="products"
      style={{ x: "-50%", y: reduce ? 0 : y }}
    >
      <span className="signal" />
      <motion.img
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.85, ease: [0.2, 0.75, 0.2, 1] }}
        className="probe"
        src="/assets/probe.png"
        alt="FertoBot solar soil probe"
      />
      <motion.div
        className="heroPhone"
        style={{ rotate: reduce ? 4 : turn }}
        initial={{ y: 180 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 80 }}
      >
        <Preview />
      </motion.div>
      <motion.div
        className="telemetry"
        initial={{ scale: 0.65, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.75, type: "spring" }}
      >
        <Droplets size={19} color="#2878fc" />
        <div>
          Soil moisture<b>{z.online ? z.water.toFixed(1) + "%" : "Offline"}</b>
        </div>
        <svg width="60" height="24" viewBox="0 0 60 24">
          <motion.path
            d="M1 14 Q7 2 14 9 T26 9 T37 13 T49 13 L59 19"
            stroke="#387eff"
            fill="none"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.7, delay: 1 }}
          />
        </svg>
      </motion.div>
    </motion.div>
  );
}
