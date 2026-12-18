/* The AI family brain and the grader. Streams plain text back to the course.
   Needs the environment variable ANTHROPIC_API_KEY.
   Optional: MODEL_PHONE (the client on opening phone calls; default Haiku, the quickest), MODEL_FAMILY (the AI family on practice calls and exams; default Sonnet), MODEL_FAST (drills and quick checks; default Haiku)
   and MODEL_SMART (final call grading; default Sonnet).
   The family's instructions are sent as a cached "system" block so each turn of a call only pays full price for the new part. */
import { allowed, json } from "../lib/guard.mjs";
// Answer right away, with no silent thinking first: Haiku turns it off with "disabled", Sonnet with "between_tools".
const noThink = model => ({ thinking: { type: /haiku/.test(model) ? "disabled" : "between_tools" } });
import CHECK_PROMPTS from "../lib/check-prompts.json" with { type: "json" };
import { addUsage, claudePrice, whoFrom } from "../lib/usage.mjs";

const MAX_PROMPT = 400000;

// Speed check: /api/claude?check=1 times how fast each model starts a client's reply on a phone call.
async function speedCheck() {
  const sys = "You are Danielle Brooks, 34, on a phone call with a life insurance agent. Answer like a real person on the phone: one or two short sentences. Format every line as Danielle: <words>. Then a line #STATE mood=<0-100> decision=none note=\n" + "Background: You live in Mobile, Alabama with your daughter Aubree, who is six. You work as a dental assistant. Your coworker Keisha signed you up for a no-cost accidental death benefit. You're friendly but busy, and you don't like long sales pitches. You care about your daughter's future and about not wasting money. ".repeat(40);
  const one = async (model, n, off) => {
    const t0 = Date.now(); let first = 0, line = 0, txt = "";
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: 120, stream: true, ...(off ? noThink(model) : {}), system: [{ type: "text", text: sys, cache_control: { type: "ephemeral" } }], messages: [{ role: "user", content: "TRANSCRIPT SO FAR:\nAgent: Hi, is this Danielle? This is Jordan with Globe Life. I'm calling about the free benefit Keisha left you. Did I catch you at an okay time?" + (n ? " " : "") + "\n\nWrite Danielle's reply." }] }) });
    if (!r.ok) return { model, error: r.status, detail: (await r.text()).slice(0, 200) };
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = "";
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i;
      while ((i = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!l.startsWith("data:")) continue;
        try { const ev = JSON.parse(l.slice(5)); if (ev.type === "content_block_delta" && ev.delta.text) { if (!first) first = Date.now() - t0; txt += ev.delta.text; if (!line && /\n/.test(txt.trim() + (txt.endsWith("\n") ? "\n" : ""))) line = Date.now() - t0; } } catch (e) {} } }
    return { model: model.replace("claude-", ""), firstWordMs: first, firstLineMs: line || Date.now() - t0, allMs: Date.now() - t0, said: txt.split("\n")[0].slice(0, 120) };
  };
  const models = [process.env.MODEL_FAMILY || "claude-sonnet-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"].filter((m, i, a) => a.indexOf(m) === i), out = [];
  for (const m of models) for (const off of [false, true]) for (const n of [0, 1, 2]) out.push(Object.assign(await one(m, n, off), { thinkingOff: off }));
  return json({ ok: true, family: process.env.MODEL_FAMILY || "claude-sonnet-5-5", runs: out });
}

// Quality check (test copy): real lesson-call prompts through each model, to compare what the client says.
async function qualityCheck(models, think) {
  const out = [];
  await Promise.all(Object.entries(CHECK_PROMPTS).flatMap(([lesson, steps]) => Object.entries(steps).flatMap(([step, b]) => models.map(async model => {
    const t0 = Date.now();
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: 300, ...(think ? {} : noThink(model)), system: [{ type: "text", text: b.system, cache_control: { type: "ephemeral" } }], messages: [{ role: "user", content: b.prompt }] }) });
    const j = await r.json().catch(() => ({})), tx = (j.content || []).find(c => c.type === "text");
    out.push({ lesson, step, model: model.replace("claude-", ""), ms: Date.now() - t0, thought: (j.content || []).some(c => c.type === "thinking"), text: tx ? tx.text : JSON.stringify(j).slice(0, 300) });
  }))));
  out.sort((a, b) => (a.lesson + a.step + a.model).localeCompare(b.lesson + b.step + b.model));
  return json({ ok: true, out });
}

export default async (req) => {
  if (req.method === "GET" && new URL(req.url).searchParams.get("check") === "2" && process.env.ANTHROPIC_API_KEY) return qualityCheck(["claude-sonnet-5-5", "claude-haiku-5-5"], new URL(req.url).searchParams.get("think") === "1");
  if (req.method === "GET" && new URL(req.url).searchParams.get("check") === "1" && process.env.ANTHROPIC_API_KEY) return speedCheck();
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!allowed(req)) return json({ error: "forbidden" }, 403);
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: "missing_key", message: "ANTHROPIC_API_KEY is not set in Netlify." }, 500);
  let body;
  try { body = await req.json(); } catch (e) { return json({ error: "bad_request" }, 400); }
  const prompt = String(body.prompt || "");
  if (!prompt || prompt.length > MAX_PROMPT) return json({ error: "bad_request" }, 400);
  const who = whoFrom(req);
  const smart = body.tier === "complex", family = body.tier === "family", phone = body.tier === "phone";
  // Opening phone calls use the quicker model (MODEL_PHONE) so the client answers sooner.
  const model = phone ? (process.env.MODEL_PHONE || "claude-haiku-5-5") : smart ? (process.env.MODEL_SMART || "claude-sonnet-5-5") : family ? (process.env.MODEL_FAMILY || "claude-sonnet-5-5") : (process.env.MODEL_FAST || "claude-haiku-5-5");
  // The conversation so far arrives in stable chunks; caching up to the last one means each turn only processes what's new.
  const hist = Array.isArray(body.history) ? body.history.filter(x => typeof x === "string" && x).slice(0, 60) : [];
  const userContent = hist.length && hist.join("").length <= MAX_PROMPT
    ? hist.map((x, i) => ({ type: "text", text: x, ...(i === hist.length - 1 ? { cache_control: { type: "ephemeral" } } : {}) })).concat([{ type: "text", text: prompt }])
    : prompt;
  const system = typeof body.system === "string" && body.system.length && body.system.length <= MAX_PROMPT ? [{ type: "text", text: body.system, cache_control: { type: "ephemeral" } }] : undefined;

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: smart ? 4000 : 1200, stream: true, ...(phone ? noThink(model) : {}), ...(system ? { system } : {}), messages: [{ role: "user", content: userContent }] }),
    signal: req.signal
  });
  if (!upstream.ok || !upstream.body) {
    const status = upstream.status === 429 ? 429 : 502;
    return json({ error: status === 429 ? "rate_limited" : "upstream_error", detail: (await upstream.text()).slice(0, 500) }, status);
  }

  const enc = new TextEncoder(), dec = new TextDecoder();
  const reader = upstream.body.getReader();
  const out = new ReadableStream({
    async start(controller) {
      let buf = "", u = {};
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
            if (!line.startsWith("data:")) continue;
            try {
              const ev = JSON.parse(line.slice(5));
              if (ev.type === "content_block_delta" && ev.delta && ev.delta.type === "text_delta") controller.enqueue(enc.encode(ev.delta.text));
              else if (ev.type === "message_start" && ev.message && ev.message.usage) u = Object.assign({}, ev.message.usage);
              else if (ev.type === "message_delta" && ev.usage) Object.assign(u, ev.usage);
            } catch (e) {}
          }
        }
      } catch (e) {}
      // Cost meter: exact token counts Anthropic reported for this reply.
      const [pi, pw, pr, po] = claudePrice(model);
      const ti = u.input_tokens || 0, tw = u.cache_creation_input_tokens || 0, tr = u.cache_read_input_tokens || 0, to = u.output_tokens || 0;
      if (ti || to) await addUsage(who, { calls: 1, claudeIn: ti, claudeCacheWrite: tw, claudeCacheRead: tr, claudeOut: to, claudeCost: (ti * pi + tw * pw + tr * pr + to * po) / 1e6 });
      controller.close();
    },
    cancel() { try { reader.cancel(); } catch (e) {} }
  });
  return new Response(out, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
};

export const config = { path: "/api/claude" };
