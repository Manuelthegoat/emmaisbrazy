import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

export function Phone({ src, alt = "", className = "", style, eager = false }) {
  return (
    <div className={`phone ${className}`} style={style}>
      <div className="phone-screen">
        <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} draggable="false" />
      </div>
      <span className="phone-island" aria-hidden="true" />
      <span className="phone-sheen" aria-hidden="true" />
    </div>
  );
}

// Three phones fanned out in 3D. With `interactive`, the fan turns toward the pointer.
export function PhoneTrio({ project, interactive = false, className = "" }) {
  const ref = useRef(null);
  const shots = project.media.slice(0, 3);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 });
  const sy = useSpring(my, { stiffness: 120, damping: 18 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-14, 14]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [10, -6]);

  const move = (e) => {
    if (!interactive) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <div
      ref={ref}
      className={`trio ${className}`}
      style={{ "--accent-p": project.accent }}
      onPointerMove={move}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      <motion.div className="trio-stage" style={interactive ? { rotateY, rotateX } : undefined}>
        {shots[1] && <Phone className="trio-l" src={shots[1].src} alt={shots[1].alt} />}
        {shots[2] && <Phone className="trio-r" src={shots[2].src} alt={shots[2].alt} />}
        <Phone className="trio-c" src={shots[0].src} alt={shots[0].alt} eager={interactive} />
      </motion.div>
    </div>
  );
}
