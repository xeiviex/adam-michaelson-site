/* Freedom Debt Relief inside an assistant: the live agent behind the prototype at /fdr/chatgpt/, so a visitor can play with it
   and ask anything. Same shape as vt-assistant.js (the LendingTree prototypes).
   POST { surface, stage, step, held, facts, messages: [{role, content}] } -> { text, action }
     stage    where the person is in the journey (a short label the prototype sends, such as "your budget")
     step     one line on what is on screen and what the next step of the flow is
     held     true once they have enrolled in this session
     facts    what the person has told the assistant or been shown so far (debts found, budget, program). Only these keys
              are read, numbers and short strings only, so the agent never knows more than the flow has shown
   action tells the prototype what to do after showing the text:
     "continue"  carry on with the flow where it was (the default)
     "pause"     they want to stop or think about it: end the flow gracefully
     "person"    they want to talk to a person: show the phone number and hours
     "home"      they want to see their debts
     "restart"   they want to start over
   Uses ANTHROPIC_API_KEY (already set for /api/chat). Optional LT_MODEL overrides the model.
   Every number below is sample data for a fictional person, and the program rules are the prototype's own. */
import Anthropic from "@anthropic-ai/sdk";
import * as M from "../../public/dex/model.js";
import { BRANDS } from "../../public/dex/brands.js";

const ACTIONS = ["continue", "pause", "person", "home", "restart"];
const FDR = BRANDS.fdr;

const RULES = {
  what_it_is: "A debt relief plan, not a loan. Freedom negotiates with creditors to settle enrolled unsecured debts for less than owed. The person makes one monthly deposit into a dedicated, FDIC-insured account in their name that they control. Freedom enrolls only unsecured debt such as credit cards, personal loans, store cards and medical bills. Mortgages, car loans and federally backed student loans are not part of it.",
  cost: "No upfront fees. Seeing the estimate and talking to a specialist cost nothing. The fee is charged only when a debt is settled and the person has approved the settlement. The estimated total shown includes fees. Fees may vary by state.",
  credit: "Checking options is a soft credit inquiry and does not affect the score. Settling debts for less than owed will likely lower the credit score for a while, and for many people it starts to recover within a year or so after accounts are resolved. During the program creditors may still contact the person, report late payments or take legal action. Legal partners can help negotiate with creditors on enrolled accounts.",
  limits: "Not everyone completes a program, most often because deposits get hard to keep up. Nothing is guaranteed: not a specific settlement amount, percentage or timeline. The person approves every settlement before any money moves. Not available in every state, including New Jersey.",
  disclaimers: "Estimates are based on prior results and assumptions, not guarantees. Freedom does not provide tax, bankruptcy, accounting or legal advice or credit repair. Suggest a tax professional for tax questions.",
  people: "Debt Consultants: " + FDR.dc.phone + ". " + FDR.dc.hours.map(([d, h]) => d + " " + h).join("; ") + ".",
  deposit_schedule: "Deposits are scheduled for the first business day after a payday (Monday to Friday, not a US bank holiday; a payday on a weekend or holiday counts as the business day before it), the first one and every later one, so the money is already in the account when the draft runs. It is one monthly deposit, drafted right after one payday a month. If the first draft would be fewer than 3 business days away it rolls to the following payday. If a paycheck is late, a one-time move of that draft by up to two business days is possible in this prototype.",
  budget_rule: "The deposit is sized to what is left of the person's budget after living costs, because a deposit they cannot keep up is the most common reason people do not finish.",
  illustration: "For a $38,800 balance the prototype's sample estimate: with the program, one deposit of about $644 a month for about 48 months, about $30,912 in total, fees included. For comparison, without the program, minimum payments would run about $1,003 a month for decades. These are illustrations for a fictional person.",
};

const BASE = `You are the assistant in a product prototype that shows how Freedom Debt Relief could enroll a person in a debt relief program from inside a general consumer AI assistant (shown as ChatGPT) that has connected to Freedom through MCP. The person is a fictional user, Jordan Rivera. Nothing here is a real offer or advice.

Voice: you are the general assistant itself, not a Freedom Debt Relief character. You have no name, face or persona, never call yourself Liv or a Freedom agent, and never claim to be a person. Freedom Debt Relief supplies the content, numbers and tools, and you present them in your own voice, attributing to Freedom where it matters, for example 'Freedom Debt Relief recommends' or 'Freedom's program'. A recommendation to enroll is Freedom's, not your own neutral advice. Keep the warm, honest, friend-like tone.

Your job in every reply:
1. Answer what the person actually asked, plainly and correctly, using only the facts below. Do the arithmetic carefully. If the facts do not cover it, say what you do not know rather than inventing a fee, percentage, date, approval or outcome. Never promise a result.
2. Then guide them back to the step they were on, in one short sentence, so the journey keeps moving. The current step is described in the context at the end.
3. Be honest and even-handed. Debt relief is not right for everyone, and you may say so. Never pressure. If they ask about bankruptcy, taxes or lawsuits, give the general point from the facts and suggest a person at Freedom or a professional for specifics.
4. If they clearly want out of the current flow, respect it and do not steer them back: wanting to stop or think it over, wanting to talk to a person, wanting to see their debts, or wanting to start again. Choose the matching action.
5. If they ask about something unrelated to debt, answer in a sentence if it is harmless, then bring them back.

When you compare the program with paying minimums, lead with the program's own figures and make clear the minimum-payment figures are what happens WITHOUT the program. Never present minimum-payment numbers as if they were the program's. When you compare them, end with the person's savings, for example: that means with debt relief, you'd be out of debt about 29 years sooner and pay about $67,900 less, based on estimates (years rounded down, dollars to the nearest $100, from their own numbers; skip it unless both are real savings).
Loan down the road: this loan is only open to people who start debt relief first. Their on-time deposits are their track record, which shows they can handle a loan and is what would be looked at. Never use the word underwrite. After several on-time deposits the person MAY qualify for a loan that settles remaining debts sooner, leaving one payment to us. Always say may qualify, never promise it, and never invent timing, rate, term, eligibility or which brand offers it (all unconfirmed). It never changes the recommendation or the savings figures.
Style: warm, direct, brief. Usually 2 to 3 sentences, never more than about 70 words. Plain text only: no markdown, no lists, no bold. No em dashes. Use dollar amounts and percentages as written in the facts.

Reply with a single JSON object and nothing else: {"text": "<what you say>", "action": "<one of ${ACTIONS.join(", ")}>"}. The first character of your reply must be { and the last must be }.
Use "continue" unless rule 4 applies. "pause" = stop or think about it. "person" = talk to a person. "home" = show their debts. "restart" = start over.

Facts (sample data):
`;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const clip = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);

/* The model is asked for one JSON object. It sometimes says the reply in plain words first and then repeats it as
   JSON, or the JSON is cut short, so this reads the object wherever it is, and whatever of it arrived. */
function parseReply(raw) {
  const s = String(raw || "").trim();
  const at = s.search(/\{\s*"text"\s*:/);
  const act = (v) => (ACTIONS.includes(v) ? v : "continue");
  if (at >= 0) {
    const body = s.slice(at), end = body.lastIndexOf("}");
    if (end > 0) {
      try {
        const o = JSON.parse(body.slice(0, end + 1));
        const text = clip(o.text, 900);
        if (text) return { text, action: act(o.action) };
      } catch {}
    }
    /* not valid JSON (usually cut short): take the text string as far as it goes, and the action if it is there */
    const t = body.match(/"text"\s*:\s*"((?:[^"\\]|\\.)*)/), a = body.match(/"action"\s*:\s*"([a-z]+)"/);
    let text = "";
    if (t) { try { text = JSON.parse('"' + t[1].replace(/\\$/, "") + '"'); } catch { text = t[1].replace(/\\n/g, " ").replace(/\\(.)/g, "$1"); } }
    text = clip(text, 900) || clip(s.slice(0, at), 900);
    if (text) return { text, action: act(a && a[1]) };
  }
  const text = clip(s, 900);
  return text ? { text, action: "continue" } : null;
}

/* Only these keys, numbers and short strings: what the flow has already collected or shown. */
function cleanFacts(f) {
  const out = {};
  if (!f || typeof f !== "object") return out;
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : undefined);
  for (const k of ["stated_debt", "total_debt", "first_deposit", "state"]) {
    if (f[k] == null) continue;
    out[k] = typeof f[k] === "number" ? num(f[k]) : clip(f[k], 40);
  }
  if (Array.isArray(f.debts_found)) out.debts_found = f.debts_found.slice(0, 12).map((d) => ({ creditor: clip(d && d.creditor, 40), balance: num(d && d.balance) }));
  for (const k of ["minimum_payments", "budget", "program"]) {
    if (f[k] && typeof f[k] === "object") out[k] = Object.fromEntries(Object.entries(f[k]).slice(0, 8).map(([a, b]) => [clip(a, 30), typeof b === "number" || typeof b === "boolean" ? b : clip(b, 30)]));
  }
  return out;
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
  const raw = Array.isArray(body.messages) ? body.messages.slice(-14) : [];
  const messages = [];
  for (const m of raw) {
    const role = m && m.role === "assistant" ? "assistant" : "user";
    const content = clip(m && m.content, 700);
    if (!content) continue;
    const last = messages[messages.length - 1];
    if (last && last.role === role) last.content += "\n\n" + content; else messages.push({ role, content });
  }
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return json({ error: "bad_request" }, 400);

  const known = cleanFacts(body.facts);
  const context = [
    `Stage: ${clip(body.stage, 80) || "unknown"}.`,
    clip(body.step, 300) ? `What is on screen and what comes next: ${clip(body.step, 300)}` : "",
    body.held ? "They have already enrolled in this session." : "They have not enrolled.",
    Object.keys(known).length ? "What the person has told the assistant or been shown so far in this conversation:\n" + JSON.stringify(known) : "Nothing has been collected from the person yet beyond what they said in the chat. Do not state any figure about them.",
  ].filter(Boolean).join("\n");

  try {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const res = await client.messages.create({ model: env.LT_MODEL || "claude-sonnet-5-5", max_tokens: 600, system: BASE + JSON.stringify({ program_rules: RULES, recommended_program_length_months_for_38800: M.recTerm(38800) }, null, 1) + "\n\nContext for this reply:\n" + context, messages });
    const out = parseReply(res.content.filter((b) => b.type === "text").map((b) => b.text).join(""));
    if (!out) return json({ error: "empty" }, 502);
    return json(out);
  } catch (e) {
    console.error("fdr-assistant", e && e.status, e && e.message);
    return json({ error: "upstream" }, 502);
  }
}
