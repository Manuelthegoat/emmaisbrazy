import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Magnetic, SplitText } from "./fx";
import { Phone } from "./Phone";
import { profile } from "../data";

const BUILDS = ["apps", "websites", "onchain things", "interfaces"];
const DIRECTS = ["videos", "stories", "moments", "music videos"];

function LocalTime() {
  const fmt = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: profile.timezone }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 20_000);
    return () => clearInterval(id);
  }, []);
  return <span className="tnum">{time}</span>;
}

function Rotating({ words, offset = 0 }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return undefined;
    let id;
    const t = setTimeout(() => { id = setInterval(() => setI((n) => (n + 1) % words.length), 2600); }, offset);
    return () => { clearTimeout(t); clearInterval(id); };
  }, [words, offset, reduce]);
  return (
    <span className="rot">
      <AnimatePresence initial={false}>
        <motion.span key={words[i]} initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-100%", opacity: 0 }} transition={{ duration: 0.35, ease: [0.76, 0, 0.24, 1] }}>
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// Clapperboard. Click it to call a new take.
function Slate() {
  const [take, setTake] = useState(1);
  const [claps, setClaps] = useState(0);
  const today = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" }).format(new Date());
  return (
    <button type="button" className="slate" onClick={() => { setTake((t) => t + 1); setClaps((c) => c + 1); }} aria-label={`Clapperboard, take ${take}. Click to call the next take.`} data-cursor="Action!">
      <motion.span
        key={claps}
        className="slate-stick"
        initial={{ rotate: claps ? 0 : -30 }}
        animate={{ rotate: claps ? [0, -30, 0] : [-30, -30, 0] }}
        transition={{ duration: claps ? 0.42 : 2.2, times: claps ? [0, 0.55, 1] : [0, 0.9, 1], ease: "easeIn" }}
      >
        <i /><i /><i /><i /><i /><i />
      </motion.span>
      <span className="slate-hinge" aria-hidden="true" />
      <span className="slate-board">
        <span className="slate-row slate-prod"><b>Prod.</b><span className="name-font">emmaisbrazy</span></span>
        <span className="slate-cells">
          <span><b>Roll</b>A001</span>
          <span><b>Scene</b>01</span>
          <span><b>Take</b><AnimatePresence mode="popLayout"><motion.em key={take} initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}>{take}</motion.em></AnimatePresence></span>
        </span>
        <span className="slate-row"><b>Dir.</b>Emmanuel</span>
        <span className="slate-row slate-split"><span><b>Cam.</b>A</span><span><b>Date</b>{today}</span></span>
      </span>
    </button>
  );
}

// One thing on the board: floats with the pointer (parallax) and can be dragged around.
function Item({ id, className, depth, rot, delay, z, front, board, mx, my, canDrag, children }) {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth);
  const reduce = useReducedMotion();
  const dragged = useRef(false);
  return (
    <motion.div className={`mb-item ${className}`} style={{ x, y, zIndex: z }}>
      <motion.div
        className="mb-drag"
        drag={canDrag}
        dragConstraints={board}
        dragElastic={0.2}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 16 }}
        onPointerDown={() => front(id)}
        onDragStart={() => { dragged.current = true; }}
        onDragEnd={() => { setTimeout(() => { dragged.current = false; }, 60); }}
        onClickCapture={(e) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); } }}
        initial={reduce ? { rotate: rot } : { opacity: 0, y: 220, rotate: rot + (rot > 0 ? 30 : -30), scale: 0.8 }}
        animate={{ opacity: 1, y: 0, rotate: rot, scale: 1 }}
        transition={{ delay, type: "spring", stiffness: 110, damping: 15 }}
        whileHover={canDrag ? { scale: 1.035, rotate: rot * 0.5 } : undefined}
        whileDrag={{ scale: 1.08, rotate: rot * 0.2 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

const ITEMS = ["film", "note", "slate", "polaroid", "phone", "sticker"];

export default function Hero() {
  const hero = useRef(null);
  const board = useRef(null);
  const [order, setOrder] = useState(ITEMS);
  const [canDrag, setCanDrag] = useState(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const mx = useSpring(px, { stiffness: 70, damping: 18 });
  const my = useSpring(py, { stiffness: 70, damping: 18 });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    setCanDrag(mq.matches);
  }, []);

  const onMove = (e) => {
    if (!canDrag) return;
    const r = hero.current.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width - 0.5) * -28);
    py.set(((e.clientY - r.top) / r.height - 0.5) * -22);
  };
  const front = (id) => setOrder((o) => [...o.filter((k) => k !== id), id]);
  const common = { board, mx, my, canDrag, front };
  const z = (id) => order.indexOf(id) + 1;

  return (
    <section ref={hero} className="hero mb" onPointerMove={onMove}>
      <div className="hero-inner wrap">
        <div className="mb-copy">
          <motion.p className="kicker hero-kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8 }}>
            {profile.available && <span className="live-dot" />}
            {profile.available ? "Available for work" : "Currently booked"} · {profile.location} · <LocalTime />
          </motion.p>

          <h1 className="hero-title">
            <span className="hero-hey"><SplitText text="Hey there, I'm" delay={0.5} stagger={0.025} /></span>
            <span className="hero-name"><SplitText text="Emmanuel" delay={0.7} stagger={0.055} /></span>
            <motion.span className="hero-aka name-font" initial={{ opacity: 0, scale: 0.6, rotate: -14 }} animate={{ opacity: 1, scale: 1, rotate: -6 }} transition={{ delay: 1.3, type: "spring", stiffness: 200, damping: 12 }}>
              aka emmaisbrazy
            </motion.span>
          </h1>

          <motion.p className="hero-line" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.35, duration: 0.8 }}>
            I build <Rotating words={BUILDS} /> <br className="br-sm" />and direct <Rotating words={DIRECTS} offset={1300} />.
          </motion.p>

          <motion.div className="hero-foot" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.55, duration: 0.9 }}>
            <p className="hero-sub">
              A software engineer in Nigeria who also works behind the camera. Same obsession either way: how it looks, how it moves, and whether people actually want to keep using it.
            </p>
            <div className="hero-ctas">
              <Magnetic><Link to="/work" className="btn btn-solid" data-cursor="Go">See my work</Link></Magnetic>
              <Magnetic><Link to="/contact" className="btn btn-ghost">Let's talk</Link></Magnetic>
            </div>
          </motion.div>
        </div>

        <div className="mb-board" ref={board}>
          <Item id="film" className="mb-film" depth={0.6} rot={-7} delay={0.9} z={z("film")} {...common}>
            <div className="film">
              {["/assets/reel/sabiplex.webp", "/assets/reel/ss-events.webp", "/assets/reel/dvo.webp"].map((src) => (
                <span key={src} className="film-frame"><img src={src} alt="" draggable="false" /></span>
              ))}
            </div>
          </Item>

          <Item id="note" className="mb-note" depth={1.6} rot={5} delay={1.05} z={z("note")} {...common}>
            <div className="note">
              <span className="note-tape" />
              <code>
                <span className="c-com">// me.js</span>{"\n"}
                <span className="c-key">const</span> me = {"{"}{"\n"}
                {"  "}builds: <span className="c-str">"products"</span>,{"\n"}
                {"  "}directs: <span className="c-str">"video"</span>,{"\n"}
                {"  "}from: <span className="c-str">"Nigeria"</span>,{"\n"}
                {"}"};
              </code>
            </div>
          </Item>

          <Item id="slate" className="mb-slate" depth={0.9} rot={-9} delay={1.2} z={z("slate")} {...common}>
            <Slate />
          </Item>

          <Item id="phone" className="mb-phone" depth={2.1} rot={8} delay={1.1} z={z("phone")} {...common}>
            <Link to="/work/streetsouk" className="mb-phone-link" draggable="false" aria-label="Street Souk case study">
              <Phone src="/assets/streetsouk/home.webp" alt="Street Souk app home screen" eager />
              <span className="mb-label">now shipping: Street Souk ↗</span>
            </Link>
          </Item>

          <Item id="polaroid" className="mb-polaroid" depth={1.2} rot={-3} delay={0.8} z={z("polaroid")} {...common}>
            <figure className="polaroid">
              <span className="tape tape-a" /><span className="tape tape-b" />
              <img src="/assets/me.webp" alt="Emmanuel in a red sweater and patterned scarf, hand over his face" draggable="false" />
              <figcaption className="name-font">Coolest Creative ✦</figcaption>
            </figure>
          </Item>

          {profile.available && (
            <Item id="sticker" className="mb-sticker" depth={2.6} rot={12} delay={1.45} z={z("sticker")} {...common}>
              <Link to="/contact" className="sticker" aria-label="Available for work, get in touch" draggable="false">
                <svg viewBox="0 0 200 200" aria-hidden="true">
                  <defs><path id="sticker-path" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" /></defs>
                  <text><textPath href="#sticker-path">AVAILABLE FOR WORK ✦ AVAILABLE FOR WORK ✦ </textPath></text>
                </svg>
                <span className="name-font">hire<br />me</span>
              </Link>
            </Item>
          )}

          {canDrag && <span className="mb-hint name-font" aria-hidden="true">drag stuff around <svg viewBox="0 0 60 40"><path d="M4 6c18 2 34 10 44 28m0 0-12-4m12 4 2-12" /></svg></span>}
        </div>
      </div>
    </section>
  );
}
