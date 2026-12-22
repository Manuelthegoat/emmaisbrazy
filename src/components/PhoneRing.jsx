import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion,
  useScroll, useSpring, useTransform,
} from "motion/react";
import { Phone } from "./Phone";
import { Magnetic } from "./fx";

// The StreetSouk feature: a ring of phones that turns as you scroll past it.
export default function PhoneRing({ project }) {
  const section = useRef(null);
  const reduce = useReducedMotion();
  const shots = project.media;
  const n = shots.length;
  const step = 360 / n;

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const turn = useTransform(scrollYProgress, [0.04, 0.96], [0, -step * (n - 1)], { clamp: true });
  const spin = useSpring(turn, { stiffness: 70, damping: 20, mass: 0.6 });
  const marqueeX = useTransform(scrollYProgress, [0, 1], ["5%", "-45%"]);

  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const tiltX = useSpring(useTransform(ty, [-0.5, 0.5], [2, -14]), { stiffness: 90, damping: 18 });
  const tiltZ = useSpring(useTransform(tx, [-0.5, 0.5], [3, -3]), { stiffness: 90, damping: 18 });

  const [active, setActive] = useState(0);
  useMotionValueEvent(spin, "change", (v) => {
    const i = ((Math.round(-v / step) % n) + n) % n;
    setActive((cur) => (cur === i ? cur : i));
  });

  const [radius, setRadius] = useState(420);
  const [phoneW, setPhoneW] = useState(220);
  useEffect(() => {
    const fit = () => {
      const w = Math.max(132, Math.min(window.innerWidth * 0.17, 236));
      setPhoneW(w);
      setRadius(((w / 2) / Math.tan(Math.PI / n)) * 1.18);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [n]);

  const onMove = (e) => {
    tx.set(e.clientX / window.innerWidth - 0.5);
    ty.set(e.clientY / window.innerHeight - 0.5);
  };

  const cur = shots[active];

  return (
    <section ref={section} className="ss" style={{ "--ss": project.accent, "--slots": n }} aria-labelledby="ss-title" onPointerMove={onMove}>
      <div className="ss-sticky">
        <motion.div className="ss-bigword" style={{ x: reduce ? 0 : marqueeX }} aria-hidden="true">
          STREET SOUK · STREET SOUK · STREET SOUK
        </motion.div>
        <div className="ss-glow" aria-hidden="true" />

        <div className="ss-grid wrap">
          <div className="ss-copy">
            <p className="ss-kicker"><span className="ss-blip" /> Featured project · {project.year}</p>
            <h2 id="ss-title" className="ss-title">Street <br />Souk<span>®</span></h2>
            <p className="ss-blurb">{project.blurb}</p>
            <ul className="ss-tags">
              <li>{project.role}</li>
              {project.stack.map((s) => <li key={s}>{s}</li>)}
            </ul>
            <Magnetic>
              <Link to={`/work/${project.slug}`} className="ss-cta" data-cursor="Read">
                Read the case study <span aria-hidden="true">→</span>
              </Link>
            </Magnetic>
          </div>

          <div className="ss-stage">
            <motion.div
              className="ss-ring"
              style={{
                rotateX: reduce ? -6 : tiltX,
                rotateZ: reduce ? 0 : tiltZ,
                rotateY: reduce ? 0 : spin,
                "--r": `${radius}px`,
                "--pw": `${phoneW}px`,
                z: -radius * 0.45,
              }}
            >
              {shots.map((s, i) => (
                <RingSlot key={s.src} index={i} step={step} spin={spin} reduce={reduce}>
                  <Phone src={s.src} alt={s.alt} eager={i < 2} />
                </RingSlot>
              ))}
            </motion.div>
            <div className="ss-floor" aria-hidden="true" />
          </div>
        </div>

        <div className="ss-hud wrap" aria-live="polite">
          <div className="ss-count">
            <strong>{String(active + 1).padStart(2, "0")}</strong>
            <span>/ {String(n).padStart(2, "0")}</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              className="ss-caption"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.3 }}
            >
              <strong>{cur.caption}</strong>
              <span>{cur.note}</span>
            </motion.div>
          </AnimatePresence>
          <div className="ss-dots" aria-hidden="true">
            {shots.map((s, i) => <i key={s.src} className={i === active ? "on" : ""} />)}
          </div>
          <span className="ss-hint" aria-hidden="true">Scroll to spin ↓</span>
        </div>
      </div>
    </section>
  );
}

function RingSlot({ index, step, spin, reduce, children }) {
  const angle = index * step;
  // Phones facing away from you dim and soften.
  const facing = useTransform(spin, (v) => Math.cos(((angle + v) * Math.PI) / 180));
  const filter = useTransform(facing, (f) => `brightness(${0.35 + Math.max(f, 0) * 0.65}) saturate(${0.6 + Math.max(f, 0) * 0.4})`);
  return (
    <motion.div
      className="ss-slot"
      style={{ transform: `rotateY(${angle}deg) translateZ(var(--r))`, filter: reduce ? undefined : filter }}
    >
      {children}
    </motion.div>
  );
}
