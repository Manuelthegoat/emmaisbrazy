import { useCallback, useEffect, useRef, useState } from "react";
import { BoardError, cleanName, fetchBoard, isGlobal, legacyName, loadMe, saveScore, todayKey } from "../lib/leaderboard";

// "Stacked": tap to drop the sliding block. Overhang gets sliced off,
// perfect drops build a combo, and three in a row grow the block back.

const KEY = "emma-stack";
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
  catch { return {}; }
};

export default function Stack() {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const game = useRef(null);
  const [phase, setPhase] = useState("ready"); // ready | playing | over
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [store, setStore] = useState(load);
  const [copied, setCopied] = useState(false);
  const [newBest, setNewBest] = useState(false);
  const [board, setBoard] = useState([]);
  const [range, setRange] = useState("all");
  const [boardState, setBoardState] = useState("loading"); // loading | ready | error
  const [me, setMe] = useState(loadMe); // { id, name } once this device has joined the board
  const [name, setName] = useState(() => loadMe()?.name || legacyName());
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved | error
  const [result, setResult] = useState(null); // { rank, best } after the last save

  const refresh = useCallback(async (r) => {
    try { setBoard(await fetchBoard(r)); setBoardState("ready"); }
    catch { setBoardState("error"); }
  }, []);
  useEffect(() => { refresh(range); }, [range, refresh]);
  const todayBest = store.day === todayKey() ? store.todayBest || 0 : 0;

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const g = {
      W: 0, H: 0, bh: 0, blocks: [], cur: null, falling: [], sparks: [], cam: 0, camTarget: 0,
      hue: Math.floor(Math.random() * 360), dir: 1, speed: 0, perfect: 0, state: "ready", visible: true, raf: 0, last: 0, flash: 0,
    };
    game.current = g;
    if (import.meta.env.DEV || window.__debugStack) window.__stack = g;

    const color = (i, l = 58) => `hsl(${(g.hue + i * 8) % 360} 85% ${l}%)`;

    const reset = () => {
      const w = g.W * 0.56;
      g.blocks = [{ x: (g.W - w) / 2, w, i: 0 }];
      g.falling = [];
      g.sparks = [];
      g.perfect = 0;
      g.cam = g.camTarget = 0;
      g.hue = Math.floor(Math.random() * 360);
      spawn();
    };

    const spawn = () => {
      const top = g.blocks[g.blocks.length - 1];
      const n = g.blocks.length;
      g.dir = n % 2 ? 1 : -1;
      g.speed = g.W * (0.42 + Math.min(n, 60) * 0.018);
      g.cur = { x: g.dir > 0 ? -top.w * 0.6 : g.W - top.w * 0.4, w: top.w, i: n };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect();
      const oldW = g.W || r.width;
      g.W = r.width; g.H = r.height;
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.bh = Math.max(16, Math.round(g.H * 0.055));
      if (!g.blocks.length) reset();
      else if (oldW !== g.W) {
        const k = g.W / oldW;
        for (const b of [...g.blocks, ...g.falling, g.cur].filter(Boolean)) { b.x *= k; b.w *= k; }
      }
      draw();
    };

    const yOf = (i) => g.H - g.bh * 2.2 - i * g.bh + g.cam;

    const drawBlock = (b, y, alpha = 1, rot = 0) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(b.x + b.w / 2, y + g.bh / 2);
      ctx.rotate(rot);
      const x = -b.w / 2, yy = -g.bh / 2;
      ctx.fillStyle = color(b.i, 52);
      ctx.fillRect(x, yy, b.w, g.bh);
      ctx.fillStyle = color(b.i, 66);
      ctx.fillRect(x, yy, b.w, g.bh * 0.32);
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(x, yy + g.bh - 2, b.w, 2);
      ctx.restore();
    };

    function draw() {
      const top = g.blocks.length;
      const bg = ctx.createLinearGradient(0, 0, 0, g.H);
      bg.addColorStop(0, `hsl(${(g.hue + top * 8 + 40) % 360} 45% 16%)`);
      bg.addColorStop(1, `hsl(${(g.hue + top * 8) % 360} 40% 8%)`);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, g.W, g.H);
      // faint grid
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      const step = g.bh * 2;
      for (let y = (g.cam % step); y < g.H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(g.W, y); ctx.stroke(); }

      g.blocks.forEach((b, i) => { const y = yOf(i); if (y > -g.bh && y < g.H) drawBlock(b, y); });
      if (g.cur && g.state !== "over") drawBlock(g.cur, yOf(g.cur.i));
      for (const f of g.falling) drawBlock(f, f.y, f.a, f.r);
      for (const s of g.sparks) {
        ctx.strokeStyle = `rgba(255,255,255,${s.a})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(s.x - s.p, s.y - s.p, s.w + s.p * 2, g.bh + s.p * 2);
      }
      if (g.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${g.flash * 0.25})`; ctx.fillRect(0, 0, g.W, g.H); }
    }

    const loop = (now) => {
      cancelAnimationFrame(g.raf);
      if (!g.visible) return;
      const dt = Math.min((now - (g.last || now)) / 1000, 0.04);
      g.last = now;
      if (g.state === "playing" && g.cur) {
        g.cur.x += g.dir * g.speed * dt;
        const top = g.blocks[g.blocks.length - 1];
        const minX = Math.min(-g.cur.w * 0.6, top.x - g.cur.w);
        const maxX = Math.max(g.W - g.cur.w * 0.4, top.x + top.w);
        if (g.cur.x > maxX) { g.cur.x = maxX; g.dir = -1; }
        if (g.cur.x < minX) { g.cur.x = minX; g.dir = 1; }
      }
      for (const f of g.falling) { f.vy += g.H * 2.4 * dt; f.y += f.vy * dt; f.r += f.vr * dt; f.a = Math.max(0, f.a - dt * 0.6); }
      g.falling = g.falling.filter((f) => f.y < g.H + 200 && f.a > 0);
      for (const s of g.sparks) { s.p += 60 * dt; s.a -= dt * 2; }
      g.sparks = g.sparks.filter((s) => s.a > 0);
      g.flash = Math.max(0, g.flash - dt * 3);
      g.cam += (g.camTarget - g.cam) * Math.min(1, dt * 6);
      draw();
      if (g.state !== "playing" && !g.falling.length && !g.sparks.length && g.flash <= 0 && Math.abs(g.camTarget - g.cam) < 0.5) return; // idle: sleep
      g.raf = requestAnimationFrame(loop);
    };

    g.drop = () => {
      if (g.state !== "playing") return null;
      const top = g.blocks[g.blocks.length - 1];
      const c = g.cur;
      const y = yOf(c.i);
      const left = Math.max(c.x, top.x);
      const right = Math.min(c.x + c.w, top.x + top.w);
      const overlap = right - left;
      if (overlap <= 0) {
        g.falling.push({ ...c, y, vy: 0, r: 0, vr: (c.x > top.x ? 1 : -1) * 2.5, a: 1 });
        g.cur = null;
        g.state = "over";
        return { over: true };
      }
      let perfect = false;
      if (Math.abs(c.x - top.x) <= Math.max(3, g.W * 0.008)) {
        perfect = true;
        g.perfect += 1;
        const grow = g.perfect >= 3 ? Math.min(g.W * 0.03, g.W * 0.56 - top.w) : 0;
        g.blocks.push({ x: top.x - grow / 2, w: top.w + grow, i: c.i });
        g.sparks.push({ x: top.x - grow / 2, y, w: top.w + grow, p: 0, a: 1 });
        if (!reduce) g.flash = 0.6;
        if (navigator.vibrate) navigator.vibrate(12);
      } else {
        g.perfect = 0;
        g.blocks.push({ x: left, w: overlap, i: c.i });
        const cutX = c.x < top.x ? c.x : right;
        const cutW = c.w - overlap;
        g.falling.push({ x: cutX, w: cutW, i: c.i, y, vy: 0, r: 0, vr: (c.x < top.x ? -1 : 1) * 2, a: 1 });
      }
      const n = g.blocks.length;
      if (yOf(n) < g.H * 0.42) g.camTarget += g.bh;
      spawn();
      return { score: n - 1, perfect, combo: g.perfect };
    };

    g.start = () => { reset(); g.state = "playing"; g.last = 0; loop(performance.now()); };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();
    const io = new IntersectionObserver(([e]) => {
      g.visible = e.isIntersecting;
      if (g.visible) { g.last = 0; g.raf = requestAnimationFrame(loop); }
    });
    io.observe(cv);
    return () => { g.visible = false; cancelAnimationFrame(g.raf); ro.disconnect(); io.disconnect(); };
  }, []);

  const save = (next) => {
    setStore(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  const tap = () => {
    const g = game.current;
    if (!g) return;
    if (phase !== "playing") {
      setScore(0); setCombo(0); setNewBest(false); setSendError(""); setSaveState("idle"); setResult(null);
      g.start();
      setPhase("playing");
      return;
    }
    const r = g.drop();
    if (!r) return;
    if (r.over) {
      setPhase("over");
      const day = todayKey();
      const best = Math.max(store.best || 0, score);
      setNewBest(score > (store.best || 0) && score > 0);
      save({
        ...store,
        best,
        plays: (store.plays || 0) + 1,
        day,
        todayBest: Math.max(store.day === day ? store.todayBest || 0 : 0, score),
      });
      if (score > 0 && me) record(score);
      else refresh(range);
      return;
    }
    setScore(r.score);
    setCombo(r.perfect ? r.combo : 0);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== "Space" || e.target.closest?.("input, textarea, button, a, [role=dialog]")) return;
      const r = wrap.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      e.preventDefault();
      tap();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const share = async () => {
    const text = `I stacked ${score} on emmaisbrazy's site. Beat that 👉 ${window.location.origin}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch {}
  };

  const errorText = (err) =>
    err instanceof BoardError && err.kind === "taken" ? "That name's taken. Try another." : "Couldn't save that. Try again in a moment.";

  // Known player: every finished game just updates their row.
  const record = async (pts) => {
    setSaveState("saving");
    try {
      const res = await saveScore({ score: pts });
      setResult(res); setSaveState("saved");
    } catch (err) {
      if (err instanceof BoardError && err.kind === "unknown-player") { setMe(null); setSaveState("idle"); }
      else setSaveState("error");
    }
    refresh(range);
  };

  // First time on the board (with this score), or a rename (score 0).
  const send = async (e) => {
    e.preventDefault();
    const clean = cleanName(name);
    if (!clean || sending) return;
    const renaming = editing && me;
    setSending(true); setSendError("");
    try {
      const res = await saveScore({ name: clean, score: renaming ? 0 : score });
      setMe({ id: res.id, name: res.name });
      setName(res.name);
      if (renaming) setEditing(false);
      else { setResult(res); setSaveState("saved"); }
      await refresh(range);
    } catch (err) {
      setSendError(errorText(err));
    } finally {
      setSending(false);
    }
  };

  const nameForm = (label, cta) => (
    <form className="stack-form" onSubmit={send}>
      <label htmlFor="stack-name">{label}</label>
      <div>
        <input id="stack-name" value={name} onChange={(e) => { setName(e.target.value); setSendError(""); }} maxLength={16} placeholder="Your name" autoComplete="nickname" enterKeyHint="send" autoFocus={editing} />
        <button type="submit" disabled={!cleanName(name) || sending}>{sending ? "Saving…" : cta}</button>
      </div>
      {sendError && <p className="stack-error" role="alert">{sendError}</p>}
      {editing && <button type="button" className="stack-link" onClick={() => { setEditing(false); setName(me?.name || ""); setSendError(""); }}>Cancel</button>}
    </form>
  );

  const footText = () => {
    if (phase === "over" && score > 0 && me) {
      if (saveState === "saving") return "Saving…";
      if (saveState === "saved" && result) return `Saved · #${result.rank} · best ${result.best}`;
      if (saveState === "error") return "Couldn't save that one.";
    }
    return `${store.plays || 0} games played · Space or tap`;
  };

  return (
    <div ref={wrap} className="stack">
      <div className="stack-head">
        <div>
          <p className="stack-kicker">Mini game · tap to play</p>
          <h3 className="stack-title">Stacked</h3>
        </div>
        <div className="stack-stats">
          <span><b>{store.best || 0}</b>best</span>
          <span><b>{todayBest}</b>today</span>
        </div>
      </div>

      <div className="stack-body">
      <div className="stack-play">
      <div className="stack-stage" onPointerDown={(e) => { e.preventDefault(); tap(); }} role="button" tabIndex={0} aria-label={phase === "playing" ? `Score ${score}. Tap to drop the block.` : "Tap to start Stacked"}>
        <canvas ref={canvas} className="stack-canvas" />
        <span className="stack-score" aria-hidden="true">{score}</span>
        {combo >= 2 && phase === "playing" && <span key={combo} className="stack-combo" aria-hidden="true">Perfect ×{combo}</span>}
        {phase !== "playing" && (
          <div className="stack-overlay">
            {phase === "ready" ? (
              <>
                <strong>Tap to stack</strong>
                <span>Drop each block on the one below. Perfect drops build a combo.</span>
              </>
            ) : (
              <>
                <small>{newBest ? "New best! 🎉" : "Tower down"}</small>
                <strong>{score}</strong>
                <span>Tap to go again{store.best ? ` · best ${store.best}` : ""}</span>
              </>
            )}
          </div>
        )}
      </div>

      {phase === "over" && score > 0 && !me ? (
        nameForm(`Put ${score} on the board`, "Join")
      ) : (
        <div className="stack-foot">
          <span>{footText()}</span>
          {saveState === "error" && <button type="button" className="stack-link" onClick={() => record(score)}>Retry</button>}
          {phase === "over" && score > 0 && <button type="button" className="stack-share" onClick={share}>{copied ? "Copied ✓" : "Share score"}</button>}
        </div>
      )}
      </div>

      <aside className="stack-board" aria-label="Leaderboard">
        <div className="stack-board-head">
          <h4>Leaderboard</h4>
          <div className="stack-tabs" role="tablist">
            {[["all", "All time"], ["today", "Today"]].map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={range === k} className={range === k ? "on" : ""} onClick={() => setRange(k)}>{l}</button>
            ))}
          </div>
        </div>
        <ol className="stack-list">
          {boardState === "loading" && <li className="stack-empty">Loading…</li>}
          {boardState === "error" && <li className="stack-empty">Leaderboard is offline right now.</li>}
          {boardState === "ready" && board.length === 0 && <li className="stack-empty">No scores yet. Be the first.</li>}
          {boardState === "ready" && board.map((row, i) => (
            <li key={row.id} className={me && String(me.id) === String(row.id) ? "is-me" : ""}>
              <span className="stack-rank">{i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span>
              <span className="stack-name">{row.name}</span>
              <span className="stack-pts">{row.score}</span>
            </li>
          ))}
        </ol>
        {me && (editing ? nameForm("Change your name", "Save") : (
          <p className="stack-me">Playing as <b>{me.name}</b> <button type="button" className="stack-link" onClick={() => { setName(me.name); setSendError(""); setEditing(true); }}>Edit name</button></p>
        ))}
        {!isGlobal && <p className="stack-note">Local board: saved on this device until the global leaderboard is connected.</p>}
      </aside>
      </div>
    </div>
  );
}
