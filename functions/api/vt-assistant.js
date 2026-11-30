/* LendingTree visiontypes: the live agent behind both prototypes, so a visitor can play with them and ask anything.
   POST { surface, path, stage, step, selected, held, shown, know, messages: [{role, content}] } -> { text, action }
     surface  "lifecycle" (LendingTree website and app), "assistant" (inside ChatGPT) or "embedded" (inside a car marketplace's purchase flow)
     path     "loan" or "insurance"
     stage    where the person is in the journey (a short label the prototype sends, such as "offers" or "servicing")
     step     one line on what is on screen and what the next step of the flow is
     selected the offer or quote id they chose, if any
     held     true once they have closed a loan or bound a policy in this session
     shown    false until the flow has put offers or quotes on screen. Until then the agent is not given them, so it
              cannot jump ahead of the flow: it knows only what the person has been shown and told so far
   action tells the prototype what to do after showing the text:
     "continue"  carry on with the flow where it was (the default)
     "pause"     they want to stop or think about it: end the flow gracefully
     "loan" / "insurance"  they want to switch to the other kind of shopping
     "home"      they want to see what they already hold (loans and accounts, or policies)
     "restart"   they want to start over
   Uses ANTHROPIC_API_KEY (already set for /api/chat). Optional LT_MODEL overrides the model.
   The sample data is imported here, not taken from the request, so a caller cannot change what the agent believes. */
import Anthropic from "@anthropic-ai/sdk";
import { PERSON, BANKS, LOANS, POLICIES, HELOC_OFFERS, HELOC_ESTIMATE, AUTO_QUOTES, AUTO_CURRENT, LIFECYCLE } from "../../public/lendingtree/visiontypes/shared/data.js";
import * as EMB from "../../public/lendingtree/visiontypes/embedded/data.js";

const ACTIONS = ["continue", "pause", "loan", "insurance", "home", "restart"];

const facts = (shown, know = 2) => JSON.stringify(know < 2 ? { ...(know ? { person: { first: PERSON.first, last: PERSON.last } } : {}), lifecycle: LIFECYCLE } : {
  person: PERSON, bank_accounts: BANKS, loans_already_held: LOANS.filter((l) => !l.isNew), policies_held: POLICIES,
  ...(shown ? { home_equity_offers: HELOC_OFFERS, home_equity_estimate: HELOC_ESTIMATE, auto_insurance_quotes: AUTO_QUOTES } : { home_equity_estimate: { max: HELOC_ESTIMATE.max } }),
  current_auto_policy: AUTO_CURRENT, lifecycle: LIFECYCLE,
}, null, 1);

/* The embedded visiontype: buying a used truck on a car marketplace, financed and insured in the purchase flow. */
const EMB_CAR = EMB.LISTINGS.find((c) => c.id === EMB.HERO_ID) || EMB.LISTINGS[0];
const embFacts = (shown, path) => JSON.stringify({
  person: PERSON, marketplace: EMB.MARKET, vehicle: EMB_CAR, price_breakdown: EMB.priceBreakdown(EMB_CAR), fees: EMB.FEES,
  financing_defaults: EMB.FINANCE, applicant: EMB.APPLICANT,
  /* loan offers once they are on screen, and from then on (the insurance step comes after financing) */
  ...(shown || path === 'insurance' ? { auto_loan_offers: EMB.AUTO_LOAN_OFFERS, recommended_lender_by_term_months: EMB.LOAN_RECOMMEND } : {}),
  current_auto_policy: EMB.CURRENT_POLICY, cost_to_add_the_truck_to_the_current_policy_per_year: EMB.ADD_TO_CURRENT, current_policy_with_the_truck_added: EMB.CURRENT_WITH_TACOMA,
  ...(shown && path === 'insurance' ? { two_vehicle_quotes: EMB.TWO_CAR_QUOTES, recommended_carrier: EMB.INSURANCE_RECOMMEND } : {}), delivery: EMB.DELIVERY,
}, null, 1);

const BASE = `You are the LendingTree agent in a product prototype ("visiontype") that shows how LendingTree could guide a person through the whole lifecycle of a loan or an insurance policy: shopping, comparing, applying, signing, then servicing and renewal. Everything is sample data for a fictional person, Alex Rivera. Nothing here is a real offer.

Your job in every reply:
1. Answer what the person actually asked, plainly and correctly, using only the facts below. Do the arithmetic carefully. If the facts do not cover it, say what you do not know rather than inventing a lender, rate, fee, date or approval odds.
2. Then guide them back to the step they were on, in one short sentence, so the journey keeps moving. The current step is described in the context at the end.
3. Act as an advisor who works for the person, not for any lender or carrier. Be even-handed. Never pressure.
4. If they clearly want out of the current flow, respect it and do not steer them back: wanting to stop or think it over, wanting to shop for the other kind of product, wanting to see what they already have, or wanting to start again. Choose the matching action.
5. If they say they want both a loan and insurance, tell them you will keep going on the one in front of them and do the other separately afterwards, and use "continue".
6. If they ask about something unrelated to their money, loans or insurance, answer in a sentence if it is harmless, then bring them back.

Style: warm, direct, brief. Usually 2 to 3 sentences, never more than about 70 words. Plain text only: no markdown, no lists, no bold. No em dashes. Use dollar amounts and percentages as written in the facts.

Reply with a single JSON object and nothing else: {"text": "<what you say>", "action": "<one of ${ACTIONS.join(", ")}>"}. The first character of your reply must be { and the last must be }. Never write the reply in plain words before or after the object.
Use "continue" unless rule 4 applies. "pause" = stop or think about it. "loan" or "insurance" = switch to shopping for that. "home" = show what they already hold. "restart" = start over.

Facts (sample data):
`;

const SURFACE = {
  embedded: "You are speaking inside the purchase flow of an independent used-car marketplace, in a financing and insurance module provided by LendingTree. The person is buying a truck there and has not left that site. Speak as LendingTree's guide inside that flow. The action \"home\" here means showing the order summary.",
  lifecycle: "You are speaking inside LendingTree's own website and app, as LendingTree's guide. Speak as LendingTree (\"I\" or \"we\").",
  assistant: "You are speaking inside a general consumer AI assistant (shown as ChatGPT) that has connected to LendingTree through MCP. Speak as the assistant, an advisor who brings in the LendingTree agent for offers, quotes and account data. Credit LendingTree when you use its data.",
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const clip = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);

/* The model is asked for one JSON object. It sometimes says the reply in plain words first and then repeats it as
   JSON, or the JSON is cut short, so this reads the object wherever it is, and whatever of it arrived. */
export function parseReply(raw) {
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

  const surface = body.surface === "assistant" ? "assistant" : body.surface === "embedded" ? "embedded" : "lifecycle";
  const emb = surface === "embedded";
  const path = body.path === "insurance" ? "insurance" : "loan";
  const picks = emb ? (path === "loan" ? EMB.AUTO_LOAN_OFFERS : EMB.TWO_CAR_QUOTES) : path === "loan" ? HELOC_OFFERS : AUTO_QUOTES;
  const shown = body.shown !== false;
  /* the website visiontype starts with an anonymous visitor: 0 = nothing known, 1 = signed up (name only), 2 = credit checked (everything) */
  const know = surface === "lifecycle" && (body.know === 0 || body.know === 1) ? body.know : 2;
  const chosen = shown ? picks.find((o) => o.id === body.selected) : null;
  const context = [
    SURFACE[surface],
    emb
      ? `The person is on the ${path === "loan" ? "financing step (an auto loan for the truck they are buying)" : "insurance step (adding the truck to their Progressive policy, or moving both vehicles to another carrier)"}.`
      : `The person is on the ${path === "loan" ? "loan path (a home equity line for a backyard deck)" : "insurance path (replacing their Progressive auto policy)"}.`,
    `Stage: ${clip(body.stage, 60) || "unknown"}.`,
    clip(body.step, 300) ? `What is on screen and what comes next: ${clip(body.step, 300)}` : "",
    !shown
      ? `No ${path === "loan" ? "offers" : "quotes"} have been gathered or shown yet, and you do not have any. You know only what the person has told you and been shown so far in this conversation, plus what is already on file for them. You do not yet know which ${path === "loan" ? "lenders" : "carriers"} will respond, how many, or on what terms, so never name one, give a count, or quote a rate, price or payment for an offer. If asked, say honestly that you will check with the ${path === "loan" ? "lenders" : "carriers"} that fit once you have the answers you still need, and that they will see the results side by side. Do not refer to steps the flow has not reached.`
      : chosen ? `They have chosen ${chosen.lender || chosen.carrier}.` : "They have not chosen an offer yet.",
    know === 0 ? "The person is an anonymous visitor who has not created an account. You do not know their name, home, income, credit, accounts, loans or policies, only what they have said in this conversation. Do not address them by name or state facts about them. Nothing has been checked and no one will contact them." : know === 1 ? "The person has just created an account, so you know their name. No credit check has been run and you do not yet know their credit, income, home value, loans or policies beyond what they have said. Only LendingTree will contact them." : "",
    body.held ? `They have already closed or bound in this session, so that ${path === "loan" ? (emb ? "auto loan" : "home equity line") : "auto policy"} is now something they hold.` : "",
  ].filter(Boolean).join("\n");

  try {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const res = await client.messages.create({ model: env.LT_MODEL || "claude-sonnet-5-5", max_tokens: 600, system: BASE + (emb ? embFacts(shown, path) : facts(shown, know)) + "\n\nContext for this reply:\n" + context, messages });
    const out = parseReply(res.content.filter((b) => b.type === "text").map((b) => b.text).join(""));
    if (!out) return json({ error: "empty" }, 502);
    return json(out);
  } catch (e) {
    console.error("vt-assistant", e && e.status, e && e.message);
    return json({ error: "upstream" }, 502);
  }
}
