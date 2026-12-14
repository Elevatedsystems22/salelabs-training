/* GET /api/grade/status?id=…  -> { status: "pending" | "done" | "error" | "missing", text? }
   The course polls this while grade-background.mjs grades a call. Job ids are long and random, made by the course. */
import { getStore } from "@netlify/blobs";
import { json } from "../lib/guard.mjs";

const ID = /^[A-Za-z0-9_-]{16,64}$/;

export default async (req) => {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!ID.test(id)) return json({ error: "bad_request" }, 400);
  const job = await getStore({ name: "grades", consistency: "strong" }).get(id, { type: "json" }).catch(() => null);
  if (!job) return json({ status: "missing" });
  return json(job.status === "done" ? { status: "done", text: job.text } : { status: job.status, error: job.error || undefined });
};

export const config = { path: "/api/grade/status" };
