import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cctv, ChevronRight, X } from "lucide-react";
import { useFarm } from "./FarmState";

const stamp = (time) =>
  new Date(63900000 + time * 1000).toISOString().slice(11, 19);
export function Shot({ photo, go }) {
  const { showPhoto, setUnread } = useFarm();
  return (
    <button
      className="shot"
      onClick={() => {
        showPhoto(photo);
        setUnread(0);
        go("Snapshot");
      }}
    >
      <img alt="" src={photo.image} />
      <span>
        <b>{photo.kind} detected</b>Zone {photo.zone + 1} · {stamp(photo.time)}
      </span>
      <ChevronRight size={15} />
    </button>
  );
}
export function Latest({ go, banner = false }) {
  const { photos, s, unread } = useFarm();
  const photo = photos[0];
  if (banner && (!unread || !photo || s.time - photo.time >= 4)) return null;
  return (
    <div className={banner ? "alertBanner" : "latest"} aria-live="polite">
      {photo ? (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          key={photo.id}
        >
          <Shot photo={photo} go={go} />
        </motion.div>
      ) : (
        <p>Watching for people and animals…</p>
      )}
    </div>
  );
}
export function Inbox({ go }) {
  const { photos, setUnread } = useFarm();
  const [filter, change] = useState("All");
  const items = photos.filter(
    (p) => filter === "All" || (p.kind === "Person") === (filter === "People"),
  );
  useEffect(() => setUnread(0), [photos, setUnread]);
  return (
    <div className="inbox">
      <p>Camera snapshots · {photos.length} recent</p>
      <div className="phoneZones">
        {["All", "People", "Animals"].map((key) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => change(key)}
          >
            {key}
          </button>
        ))}
      </div>
      {items.length ? (
        items.map((p) => <Shot key={p.id} photo={p} go={go} />)
      ) : (
        <p>No matching crossings yet.</p>
      )}
    </div>
  );
}
export function Snapshot({ go }) {
  const { review, select, setAngle, s } = useFarm();
  const modal = useRef(null);
  if (!review)
    return (
      <button className="primary" onClick={() => go("Alerts")}>
        Open alerts
      </button>
    );
  const { zone, kind, image, time } = review;
  return (
    <div className="photoReview">
      <p>
        CAM 0{zone + 1} · Zone {zone + 1} · {stamp(time)}
      </p>
      <button
        aria-label="Enlarge snapshot"
        onClick={() => modal.current.showModal()}
      >
        <img alt={kind + " on the farm path"} src={image} />
      </button>
      <div className="inset">
        <strong>
          <Cctv size={17} />
          {kind} detected
        </strong>
        <p>
          A {kind.toLowerCase()} crossed the path by the{" "}
          {s.zones[zone].name.toLowerCase()}. Tap the image to inspect the
          frame.
        </p>
      </div>
      <button
        className="primary"
        onClick={() => {
          select(zone);
          setAngle(0);
          go("Camera");
        }}
      >
        View camera {zone + 1} <ChevronRight size={15} />
      </button>
      <button className="notice" onClick={() => go("Alerts")}>
        All snapshots <ChevronRight size={15} />
      </button>
      <dialog
        className="fullShot"
        ref={modal}
        onClick={() => modal.current.close()}
      >
        <img alt={kind + " snapshot"} src={image} />
        <button aria-label="Close snapshot">
          <X />
        </button>
      </dialog>
    </div>
  );
}
