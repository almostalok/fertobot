import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import { initial, update } from "./model.mjs";
const Farm = createContext(null);
export const useFarm = () => useContext(Farm);
export function FarmProvider({ children }) {
  const [s, dispatch] = useReducer(update, null, initial);
  const [idx, select] = useState(0),
    [paused, pause] = useState(false),
    [resetId, resetView] = useState(0);
  const [expanded, expand] = useState(false),
    [visible, see] = useState(false),
    [gallery, showGallery] = useState(false);
  const [angle, setAngle] = useState(0),
    [layer, setLayer] = useState("Moisture"),
    [stream, setStream] = useState("loading");
  const [feed, setFeed] = useState(null);
  const [fieldPage, openField] = useState("Camera");
  const [photos, setPhotos] = useState([]);
  const [review, showPhoto] = useState(null);
  const [unread, setUnread] = useState(0);
  const notify = (photo) => {
    setPhotos((list) => [photo, ...list].slice(0, 18));
    setUnread((n) => Math.min(18, n + 1));
  };
  const active = visible || expanded || gallery;
  useEffect(() => {
    if (!active || paused) return;
    const timer = setInterval(() => {
      if (!document.hidden) dispatch({ type: "tick" });
    }, 1000);
    return () => clearInterval(timer);
  }, [active, paused]);
  const act = (type, i = idx, item) => dispatch({ type, i, item });
  const reset = () => {
    setPhotos([]);
    setUnread(0);
    showPhoto(null);
    act("reset");
    select(0);
    pause(false);
    setAngle(0);
    setLayer("Moisture");
    resetView((n) => n + 1);
  };
  const alerts = s.zones.flatMap((a, i) =>
    !a.online
      ? ["Probe " + (i + 1) + " offline"]
      : a.water < 30
        ? ["Zone " + (i + 1) + " · Low moisture"]
        : [],
  );
  if (s.tank < 10) alerts.push("Water tank low");
  const z = s.zones[idx];
  return (
    <Farm.Provider
      value={{
        photos,
        review,
        showPhoto,
        notify,
        unread,
        setUnread,
        active,
        s,
        idx,
        z,
        select,
        paused,
        pause,
        resetId,
        reset,
        visible,
        see,
        gallery,
        showGallery,
        expanded,
        expand,
        act,
        alerts,
        angle,
        setAngle,
        layer,
        setLayer,
        stream,
        setStream,
        feed,
        setFeed,
        fieldPage,
        openField,
      }}
    >
      {children}
    </Farm.Provider>
  );
}
export function useVisible(ref, change) {
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => change(e.isIntersecting));
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref, change]);
}
