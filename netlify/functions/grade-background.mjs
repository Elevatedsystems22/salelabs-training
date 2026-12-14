/* Grades a finished practice call or exam in the background, so a long presentation can never be cut off by the
   time limit on normal (streaming) functions. Netlify answers the course with 202 right away and this keeps running.
   POST /.netlify/functions/grade-background { id, prompt, useId }   (the course then checks /api/grade/status?id=…)
   The result (or the failure) is saved in the "grades" store under the job id. A failed job lets the course give the
   agent's call back (see /api/credits/refund with reason "grade_failed"). */
import { getStore } from "@netlify/blobs";
import { allowed } from "../lib/guard.mjs";
import { addUsage, claudePrice, whoFrom } from "../lib/usage.mjs";

const MAX_PROMPT = 400000;
const ID = /^[A-Za-z0-9_-]{16,64}$/;

export default async (req) => {
  if (req.method !== "POST" || !allowed(req)) return;
  let b; try { b = await req.json(); } catch (e) { return; }
  const id = String(b.id || ""), prompt = String(b.prompt || "");
  if (!ID.test(id) || !prompt || prompt.length > MAX_PROMPT || !process.env.ANTHROPIC_API_KEY) return;
  const db = getStore({ name: "grades", consistency: "strong" }), who = whoFrom(req), useId = String(b.useId || "").slice(0, 80);
  await db.setJSON(id, { status: "pending", at: Date.now(), useId });
  const models = [process.env.MODEL_SMART || "claude-sonnet-5-5", process.env.MODEL_FAST || "claude-haiku-5-5"];
  let lastErr = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    const model = models[Math.min(attempt, models.length - 1)];
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model, max_tokens: 6000, messages: [{ role: "user", content: prompt }] })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { lastErr = (j.error && j.error.message) || "status " + r.status; await new Promise(x => setTimeout(x, 3000 * (attempt + 1))); continue; }
      const text = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("");
      const u = j.usage || {}, [pi, pw, pr, po] = claudePrice(model);
      if (u.input_tokens || u.output_tokens) await addUsage(who, { calls: 1, claudeIn: u.input_tokens || 0, claudeOut: u.output_tokens || 0, claudeCost: ((u.input_tokens || 0) * pi + (u.output_tokens || 0) * po) / 1e6 });
      if (!/\{[\s\S]*\}/.test(text)) { lastErr = "no_json"; continue; }
      await db.setJSON(id, { status: "done", at: Date.now(), useId, text, model });
      return;
    } catch (e) { lastErr = String(e && e.message || e).slice(0, 200); }
  }
  await db.setJSON(id, { status: "error", at: Date.now(), useId, error: lastErr });
};
