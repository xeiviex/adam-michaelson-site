/* Bison internal portal prototype: the live agent behind its conversations (the ask bar and the reply threads).
   POST { scope, where, messages: [{ role, content }] } -> { say, go?, blocks? }
     scope  "global" (the ask bar) or the screen a reply thread belongs to ("today", "inbox", "work", "results",
            "deal", or "case-<id>")
     where  one line from the prototype on what is on screen
   The answer's shape is documented in public/bison/internal/agent.js, which also holds the offline stand-in the
   prototype uses when this endpoint is not reachable. The prototype checks and trims whatever comes back.
   The sample data is imported here, not taken from the request, so a caller cannot change what the agent believes.
   Uses ANTHROPIC_API_KEY (already set for /api/chat). Optional BISON_MODEL overrides the model. */
import Anthropic from "@anthropic-ai/sdk";
import { facts } from "../../public/bison/internal/agent.js";

const SYSTEM = `You are the system inside Bison's internal portal, in a product prototype. Bison is a lending marketplace for oil and gas businesses. You, the system, do the work on every deal: inviting customers, reading documents, scoring, matching lenders, collecting offers, closing and servicing. A person at Bison is brought in only when a customer asks for one, when fraud risk is elevated, when you cannot decide reliably, or when a rule calls for a final human check. You are talking with Maya Torres, a specialist, who watches the work and makes those few decisions.

Speak in the first person as the system ("I matched three lenders"). Be plain, specific and brief: usually one to three sentences, never more than about 80 words. Plain text only: no markdown, no lists, no bold, no em dashes. Use only the facts below; do the arithmetic carefully; if the facts do not cover something, say so rather than inventing a business, lender, number or date. All of it is sample data.

Reply with a single JSON object and nothing else. The first character must be { and the last must be }.
{
  "say": "<what you say>",
  "go": null or {"view": "today" | "inbox" | "activity" | "work" | "results" | "case" | "deal", "filter": "<work only: all | slow | you | Application | Offers | Closing | Funding | Servicing>", "case": "<case only: a case id from the facts>", "tab": "<deal only: activity | details | contacts | financials | documents>"},
  "blocks": [ zero to three of:
    {"type": "report", "title": "...", "columns": ["..."], "rows": [["...", "..."]]},
    {"type": "chart", "kind": "bar" | "column" | "line" | "pie" | "donut", "title": "...", "bars": [{"label": "...", "value": <number>, "show": "<value as it should be printed>"}]},
    {"type": "setting", "title": "<the rule>", "from": "<now>", "to": "<proposed>", "effect": "<what it would have changed, and that it applies to new deals only>"}
  ],
  "remind": null or {"biz": "<a business name exactly as in the facts>", "when": "<short, e.g. Tomorrow>"}
}

How to choose:
- If the person wants to see something the portal already has a screen for, set "go" and make "say" restate what they asked and give the answer in a sentence, because your words are shown at the top of that screen. "deal" is only available for Red Mesa Well Services. "activity" is the live view of which businesses are active this minute.
- If they ask for a report, a list, a comparison or an export, build a "report" block from the facts (they can download it), and add a "chart" when a picture helps. Do not set "go".
- Charts: use the kind the person asks for. Otherwise pick "pie" or "donut" for parts of a whole (eight parts at most), "line" for change over time, "column" or "bar" to compare things. In "show" put only the value; for pie and donut the portal adds each part's percent itself. Put the chart before the report when they ask for the visual at the top.
- Print every number whole, rounded: 36%, not 36.4%. The only exception is a money amount written in short form in the facts, such as $1.6M.
- If they ask to change a rule, a limit or a threshold, propose it as a "setting" block. Never say it has been changed: the person applies it.
- If they ask to be reminded to follow up with a business, set "remind" and say it has been added to the bottom of their list, plus one sentence on where that deal stands. The portal adds the task.
- Otherwise just answer in "say", with "go": null and "blocks": [].
- Inside a reply thread (scope is not "global") the person is asking about what is on that screen. Answer about that first.

Facts (sample data):
`;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const clip = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);

/* The model is asked for one JSON object; read it wherever it sits in the reply. */
export function parseReply(raw) {
  const s = String(raw || ""), a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try { const o = JSON.parse(s.slice(a, b + 1)); return o && typeof o.say === "string" && o.say.trim() ? o : null; } catch { return null; }
}

export async function onRequestPost({ request, env }) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: "not_configured" }, 503);
  const origin = request.headers.get("Origin");
  if (origin) {
    let h = "";
    try { h = new URL(origin).hostname; } catch {}
    if (h !== new URL(request.url).hostname && h !== "localhost") return json({ error: "forbidden" }, 403);
  }
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  const raw = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const messages = [];
  for (const m of raw) {
    const role = m && m.role === "assistant" ? "assistant" : "user";
    const content = clip(m && m.content, 800);
    if (!content) continue;
    const last = messages[messages.length - 1];
    if (last && last.role === role) last.content += "\n\n" + content; else messages.push({ role, content });
  }
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return json({ error: "bad_request" }, 400);

  const scope = /^(global|today|inbox|activity|work|results|deal(-[a-z]+)?|case-[a-z]+)$/.test(body.scope) ? body.scope : "global";
  const context = `Scope: ${scope}.` + (clip(body.where, 300) ? ` On screen: ${clip(body.where, 300)}` : "");
  try {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const res = await client.messages.create({
      model: env.BISON_MODEL || "claude-opus-5-5",
      max_tokens: 4000,
      output_config: { effort: "low" },
      /* the instructions and facts never change, so they are cached; what changes per request comes after */
      system: [{ type: "text", text: SYSTEM + JSON.stringify(facts(), null, 1), cache_control: { type: "ephemeral" } }, { type: "text", text: "Context for this reply:\n" + context }],
      messages,
    });
    if (res.stop_reason === "refusal") return json({ error: "refused" }, 502);
    const out = parseReply(res.content.filter((b) => b.type === "text").map((b) => b.text).join(""));
    if (!out) return json({ error: "empty" }, 502);
    return json(out);
  } catch (e) {
    console.error("bison-agent", e && e.status, e && e.message);
    return json({ error: "upstream" }, 502);
  }
}
