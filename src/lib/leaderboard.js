import { supabase } from "./supabase";

// Shared leaderboard for the "Stacked" mini game: one row per player.
// Each browser gets a private player key (never shown on the board). The first
// score asks for a name; after that every game just updates that player's row,
// keeping their best all-time score and their best score today.
// Without Supabase configured, a board kept on this device stands in.

const KEY_STORE = "emma-stack-player";
const ME_STORE = "emma-stack-me";
const LOCAL = "emma-stack-players";

export const isGlobal = Boolean(supabase);

export const cleanName = (raw) =>
  String(raw || "")
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 16);

// UTC, to match the database's idea of "today".
export const todayKey = () => new Date().toISOString().slice(0, 10);

const uuid = () =>
  crypto.randomUUID?.() ??
  "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));

const playerKey = () => {
  try {
    let k = localStorage.getItem(KEY_STORE);
    if (!k) { k = uuid(); localStorage.setItem(KEY_STORE, k); }
    return k;
  } catch { return uuid(); }
};

// The player's own profile on this device: { id, name } or null.
export const loadMe = () => {
  try { return JSON.parse(localStorage.getItem(ME_STORE)) || null; }
  catch { return null; }
};
const saveMe = (me) => {
  try { me ? localStorage.setItem(ME_STORE, JSON.stringify(me)) : localStorage.removeItem(ME_STORE); } catch {}
};
// Name typed in the previous version of the game, used to prefill the form.
export const legacyName = () => { try { return localStorage.getItem("emma-stack-name") || ""; } catch { return ""; } };

export class BoardError extends Error {
  constructor(kind) { super(kind); this.kind = kind; } // taken | unknown-player | failed
}

/* ── local fallback ─────────────────────────────────────── */
const readLocal = () => { try { return JSON.parse(localStorage.getItem(LOCAL)) || []; } catch { return []; } };
const writeLocal = (rows) => { try { localStorage.setItem(LOCAL, JSON.stringify(rows)); } catch {} };

function saveLocal(key, name, score) {
  const rows = readLocal();
  const today = todayKey();
  const now = new Date().toISOString();
  if (name && rows.some((r) => r.key !== key && r.name.toLowerCase() === name.toLowerCase())) throw new BoardError("taken");
  let r = rows.find((x) => x.key === key);
  if (!r) {
    if (!name) throw new BoardError("unknown-player");
    r = { key, id: `${Date.now()}`, name, best: score, best_at: now, day: today, day_best: score };
    rows.push(r);
  } else {
    if (name) r.name = name;
    if (score > r.best) { r.best = score; r.best_at = now; }
    r.day_best = r.day === today ? Math.max(r.day_best, score) : score;
    r.day = today;
  }
  writeLocal(rows);
  return { id: r.id, name: r.name, best: r.best, rank: rows.filter((x) => x.best > r.best).length + 1 };
}

/* ── public api ─────────────────────────────────────────── */

// Top 10 for "all" time or "today", as { id, name, score }.
export async function fetchBoard(range = "all") {
  const today = todayKey();
  if (!supabase) {
    const rows = readLocal();
    const list = range === "all"
      ? rows.filter((r) => r.best > 0).map((r) => ({ id: r.id, name: r.name, score: r.best, at: r.best_at }))
      : rows.filter((r) => r.day === today && r.day_best > 0).map((r) => ({ id: r.id, name: r.name, score: r.day_best, at: r.best_at }));
    return list.sort((a, b) => b.score - a.score || a.at.localeCompare(b.at)).slice(0, 10);
  }
  const col = range === "all" ? "best" : "day_best";
  let q = supabase.from("stack_players").select("id, name, best, day_best").gt(col, 0).order(col, { ascending: false });
  q = range === "all" ? q.order("best_at", { ascending: true }) : q.eq("day", today);
  const { data, error } = await q.limit(10);
  if (error) throw error;
  return data.map((r) => ({ id: r.id, name: r.name, score: r[col] }));
}

// Joins (when a name is given and this device has no player yet), renames
// (name, score 0) or records a game (score only). Returns { id, name, best, rank }.
export async function saveScore({ name = null, score = 0 } = {}) {
  const clean = name == null ? null : cleanName(name);
  if (name != null && !clean) throw new BoardError("failed");
  if (!Number.isInteger(score) || score < 0 || score > 999) throw new BoardError("failed");
  const key = playerKey();
  let res;
  if (!supabase) {
    res = saveLocal(key, clean, score);
  } else {
    const { data, error } = await supabase.rpc("stack_save", { p_key: key, p_name: clean, p_score: score });
    if (error) {
      if (error.code === "23505") throw new BoardError("taken");
      if (/name required/i.test(error.message || "")) { saveMe(null); throw new BoardError("unknown-player"); }
      throw new BoardError("failed");
    }
    res = data;
  }
  saveMe({ id: res.id, name: res.name });
  return res;
}
