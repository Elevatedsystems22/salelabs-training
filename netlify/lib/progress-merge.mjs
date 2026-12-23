/* Merge two copies of a trainee's course progress so no device can erase work done on another.
   `newer` is the base (its settings and drafts win); `older` can only ADD progress:
   - a pass on either copy stays a pass; best scores and try counts keep the higher number
   - quiz scores and objection mastery keep the higher score
   - call history keeps every call from both copies (last 30)
   The same function is pasted into index.html (mergeProgress) so the course merges the same way when it pulls. */
export function mergeProgress(older, newer) {
  if (!older || typeof older !== "object") return newer;
  if (!newer || typeof newer !== "object") return older;
  const out = Object.assign({}, newer);
  const num = (a, b) => Math.max(Number(a) || 0, Number(b) || 0);
  const maxMap = k => { const a = older[k] || {}, b = newer[k] || {}, m = Object.assign({}, a, b); for (const id of Object.keys(m)) m[id] = num(a[id], b[id]); out[k] = m; };
  const resultMap = k => {
    const a = older[k] || {}, b = newer[k] || {}, m = Object.assign({}, a, b);
    for (const id of Object.keys(m)) {
      const x = a[id], y = b[id];
      if (!x || typeof x !== "object" || !y || typeof y !== "object") { m[id] = y || x; continue; }
      const base = String(x.at || "") > String(y.at || "") ? x : y;
      m[id] = Object.assign({}, base, { pass: !!(x.pass || y.pass), best: num(x.best, y.best), tries: num(x.tries, y.tries) });
      if (x.ok || y.ok) m[id].ok = Object.assign({}, x.ok, y.ok); // lesson parts finished on either device
    }
    out[k] = m;
  };
  maxMap("quiz"); maxMap("objMastery");
  ["drill", "roleplay", "objDrill", "scen", "zoomSim"].forEach(resultMap);
  out.doneNotified = Object.assign({}, older.doneNotified || {}, newer.doneNotified || {});
  out.granted = Object.assign({}, older.granted || {}, newer.granted || {}); // lessons an admin restored
  const seen = new Set(), calls = [];
  for (const c of [].concat(older.attempts || [], newer.attempts || [])) { const key = c && (c.id || c.date); if (!c || seen.has(key)) continue; seen.add(key); calls.push(c); }
  calls.sort((p, q) => String(p.date || p.id).localeCompare(String(q.date || q.id)));
  out.attempts = calls.slice(-30);
  out.callCount = num(older.callCount, newer.callCount);
  if (older.refAct && older.refAct.scen && newer.refAct && newer.refAct.scen) {
    const s = Object.assign({}, older.refAct.scen, newer.refAct.scen);
    for (const i of Object.keys(s)) { const x = older.refAct.scen[i], y = newer.refAct.scen[i]; if (x && y && x.result && (!y.result || (x.result.pct || 0) > (y.result.pct || 0))) s[i] = x; }
    out.refAct = Object.assign({}, newer.refAct, { scen: s });
  } else if (!newer.refAct && older.refAct) out.refAct = older.refAct;
  return out;
}
