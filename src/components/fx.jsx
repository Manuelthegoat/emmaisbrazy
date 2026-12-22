import { Fragment, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

const fine = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
const ease = [0.22, 1, 0.36, 1];

// 3D tilt that follows the pointer, with a soft glare (reads --gx / --gy).
export function Tilt({ children, className = "", max = 9, scale = 1.015, ...rest }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const s = useMotionValue(1);
  const srx = useSpring(rx, { stiffness: 220, damping: 20 });
  const sry = useSpring(ry, { stiffness: 220, damping: 20 });
  const ss = useSpring(s, { stiffness: 260, damping: 22 });

  const move = (e) => {
    if (reduce || !fine()) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set((0.5 - py) * max * 2);
    s.set(scale);
    ref.current.style.setProperty("--gx", `${px * 100}%`);
    ref.current.style.setProperty("--gy", `${py * 100}%`);
  };
  const leave = () => { rx.set(0); ry.set(0); s.set(1); };

  return (
    <motion.div
      ref={ref}
      className={`tilt ${className}`}
      style={{ rotateX: srx, rotateY: sry, scale: ss, transformPerspective: 1100 }}
      onPointerMove={move}
      onPointerLeave={leave}
      {...rest}
    >
      {children}
      <span className="tilt-glare" aria-hidden="true" />
    </motion.div>
  );
}

// Pulls its child toward the pointer while hovered.
export function Magnetic({ children, strength = 0.35, className = "" }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 200, damping: 15, mass: 0.4 });
  const move = (e) => {
    if (!fine()) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  return (
    <motion.span ref={ref} className={`magnetic ${className}`} style={{ x: sx, y: sy }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.span>
  );
}

// Fades and lifts content in once it scrolls into view.
export function Reveal({ children, delay = 0, y = 40, className = "", as = "div" }) {
  const Tag = motion[as] || motion.div;
  const reduce = useReducedMotion();
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </Tag>
  );
}

// Letters flip up into place, one after another.
export function SplitText({ text, delay = 0, stagger = 0.035, className = "", inView = false }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  let n = 0;
  const trigger = inView
    ? { whileInView: "show", viewport: { once: true, margin: "-10% 0px" } }
    : { animate: "show" };
  return (
    <motion.span className={`split ${className}`} aria-label={text} initial={reduce ? false : "hide"} {...trigger}>
      {words.map((word, wi) => (
        <Fragment key={wi}>
        <span className="split-word" aria-hidden="true">
          {[...word].map((ch) => {
            const i = n++;
            return (
              <motion.span
                className="split-char"
                key={i}
                variants={{
                  hide: { y: "105%", rotateX: -85, opacity: 0 },
                  show: { y: "0%", rotateX: 0, opacity: 1, transition: { duration: 0.9, delay: delay + i * stagger, ease } },
                }}
              >
                {ch}
              </motion.span>
            );
          })}
        </span>
        {wi < words.length - 1 && " "}
        </Fragment>
      ))}
    </motion.span>
  );
}

// Each word brightens as the paragraph scrolls through the viewport.
export function ScrollWords({ text, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={`scroll-words ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
      ))}
    </p>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span aria-hidden="true" style={{ opacity }}>{children} </motion.span>;
}
