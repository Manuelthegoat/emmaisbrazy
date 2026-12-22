import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

// A pile of polaroids. Tap (or flick) the top one and it slides to the back.
const PHOTOS = [
  { src: "/assets/me/cs.webp", alt: "Emmanuel in a navy kaftan and cap beside the Department of Computer Science sign", cap: "dept. of computer science ✦", pos: "62% 46%", rot: -4 },
  { src: "/assets/me/jacket.webp", alt: "Emmanuel in a black leather jacket, holding a fan of naira notes over his face", cap: "no face, no case ✦", pos: "50% 34%", rot: 5 },
  { src: "/assets/me/split.webp", alt: "Mirror selfie in a half red, half black leather jacket", cap: "half red, half leather", pos: "50% 38%", rot: -7 },
  { src: "/assets/me/mirror.webp", alt: "Mirror selfie in a black graphic tee and baggy jeans", cap: "fit check ✦", pos: "50% 30%", rot: 7 },
];

export default function PhotoStack() {
  const reduce = useReducedMotion();
  const [order, setOrder] = useState(() => PHOTOS.map((_, i) => i));
  const [leaving, setLeaving] = useState(null); // { idx, dir }
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const next = (dir = 1) => {
    if (leaving) return;
    const idx = order[0];
    if (reduce) { setOrder((o) => [...o.slice(1), o[0]]); return; }
    setLeaving({ idx, dir });
    timer.current = setTimeout(() => {
      setOrder((o) => [...o.slice(1), o[0]]);
      setLeaving(null);
    }, 240);
  };

  const top = PHOTOS[order[0]];
  const n = PHOTOS.indexOf(top) + 1;

  return (
    <div className="pstack">
      <div className="pstack-deck" role="button" tabIndex={0} aria-label={`Photo ${n} of ${PHOTOS.length}: ${top.alt}. Press to see the next photo.`}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } }}>
        {order.map((idx, depth) => {
          const p = PHOTOS[idx];
          const isTop = depth === 0;
          const out = leaving?.idx === idx;
          return (
            <motion.figure
              key={p.src}
              className="polaroid pstack-card"
              style={{ zIndex: out ? PHOTOS.length + 1 : PHOTOS.length - depth }}
              initial={false}
              animate={out
                ? { x: `${leaving.dir * 115}%`, rotate: p.rot + leaving.dir * 16, y: -10, scale: 1 }
                : { x: 0, rotate: isTop ? p.rot * 0.5 : p.rot, y: depth * 7, scale: 1 - depth * 0.035 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              drag={isTop && !leaving ? "x" : false}
              dragSnapToOrigin
              dragElastic={0.6}
              onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 450) next(info.offset.x < 0 ? -1 : 1); }}
              onTap={isTop ? () => next(1) : undefined}
              whileHover={isTop && !leaving ? { scale: 1.02, rotate: 0 } : undefined}
              aria-hidden={!isTop}
              data-cursor={isTop ? "Next" : undefined}
            >
              <span className="tape tape-a" /><span className="tape tape-b" />
              <img src={p.src} alt="" draggable="false" style={{ objectPosition: p.pos }} loading={depth > 1 ? "lazy" : undefined} />
              <figcaption className="name-font">{p.cap}</figcaption>
            </motion.figure>
          );
        })}
      </div>
      <p className="pstack-meta">
        <span className="tnum">{String(n).padStart(2, "0")} / {String(PHOTOS.length).padStart(2, "0")}</span>
        <span>tap the photo ↻</span>
      </p>
    </div>
  );
}
