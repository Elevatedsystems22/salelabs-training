/* Every hour: save the current recruiting week, so each finished week is kept even if nobody opens the page. */
import { pull } from "../lib/recruiting.mjs";
export default async () => { await pull(); };
export const config = { schedule: "25 * * * *" };
