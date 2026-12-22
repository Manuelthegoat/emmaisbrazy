import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { reel, postUrl } from "../reel";
import { Reveal } from "./fx";

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const fmtDate = (d) => new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(new Date(d));

// X's widget script, loaded once, the first time someone opens a video.
let widgets;
const loadWidgets = () => {
  if (window.twttr?.widgets) return Promise.resolve(window.twttr);
  widgets ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://platform.twitter.com/widgets.js";
    s.async = true;
    s.onload = () => (window.twttr?.ready ? window.twttr.ready(resolve) : resolve(window.twttr));
    s.onerror = () => { widgets = undefined; reject(new Error("widgets failed")); };
    document.head.appendChild(s);
  });
  return widgets;
};

function Poster({ v }) {
  const [broken, setBroken] = useState(false);
  return broken
    ? <span className="reel-poster reel-poster-empty" aria-hidden="true" />
    : <img className="reel-poster" src={v.poster} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />;
}

function Player({ v, onClose }) {
  const slot = useRef(null);
  const close = useRef(null);
  const [state, setState] = useState("loading"); // loading | ready | failed

  useEffect(() => {
    let live = true;
    close.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    if (slot.current) slot.current.innerHTML = "";
    loadWidgets()
      .then((twttr) => live && twttr.widgets.createTweet(v.id, slot.current, {
        theme: "dark", dnt: true, conversation: "none", align: "center",
        // Size the post to the dialog so it never spills off a phone screen.
        width: Math.max(250, Math.min(550, Math.floor(slot.current?.clientWidth || 550))),
      }))
      .then((el) => live && setState(el ? "ready" : "failed"))
      .catch(() => live && setState("failed"));
    return () => { live = false; document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [v, onClose]);

  return (
    <motion.div className="reel-modal" role="dialog" aria-modal="true" aria-label={`${v.title}, ${v.credit}`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} data-lenis-prevent>
      <motion.div className="reel-modal-box" onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, scale: 0.97 }} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
        <div className="reel-modal-head">
          <div>
            <strong>{v.title}</strong>
            <span>{v.credit} · {fmtDate(v.date)}</span>
          </div>
          <button ref={close} type="button" className="reel-close" onClick={onClose} aria-label="Close video">✕</button>
        </div>
        <div className="reel-embed">
          {state === "loading" && <p className="reel-status">Loading from X…</p>}
          {state === "failed" && <p className="reel-status">The X player didn't load here. You can still watch it on X.</p>}
          <div ref={slot} />
        </div>
        <a className="reel-out ulink" href={postUrl(v)} target="_blank" rel="noreferrer">Watch on X ↗</a>
      </motion.div>
    </motion.div>
  );
}

export default function Reel() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const total = reel.reduce((s, v) => s + v.secs, 0);

  return (
    <section className="reel" aria-labelledby="reel-title">
      <div className="reel-head">
        <div>
          <p className="kicker">Shot &amp; directed by me</p>
          <h2 id="reel-title" className="reel-title">The reel</h2>
        </div>
        <p className="reel-count tnum">{reel.length} videos · {fmtTime(total)} of footage</p>
      </div>

      <div className="reel-grid">
        {reel.map((v, i) => (
          <Reveal key={v.id} delay={(i % 3) * 0.06} className="reel-cell">
            <button type="button" className="reel-card" onClick={() => setOpen(v)} data-cursor="Play" aria-label={`Play ${v.title}, ${v.credit}, ${fmtTime(v.secs)}`}>
              <span className="reel-frame" style={{ aspectRatio: `${v.w} / ${v.h}` }}>
                <Poster v={v} />
                <span className="reel-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg></span>
                <span className="reel-time tnum" aria-hidden="true">{fmtTime(v.secs)}</span>
                <span className="reel-num tnum" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              </span>
              <span className="reel-meta">
                <strong>{v.title}</strong>
                <span>{v.credit} · {fmtDate(v.date)}</span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      <AnimatePresence>{open && <Player key={open.id} v={open} onClose={close} />}</AnimatePresence>
    </section>
  );
}
