// Plaid sandbox endpoints with a mocked Plaid (globalThis.fetch) and an in-memory D1 stand-in.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { onRequestPost as linkToken } from "../functions/api/plaid/link-token.js";
import { onRequestPost as exchange } from "../functions/api/plaid/exchange.js";
import { onRequestPost as accounts } from "../functions/api/plaid/accounts.js";

function d1(sqlite) {
  const mk = (sql, args = []) => ({
    bind: (...a) => mk(sql, a),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    run: async () => { sqlite.prepare(sql).run(...args); return {}; },
  });
  return { prepare: (sql) => mk(sql) };
}
const realFetch = globalThis.fetch;
let calls, logs, env, restoreLog;
const req = (path, body, origin = "https://adam-michaelson.com") => new Request("https://adam-michaelson.com" + path, { method: "POST", headers: { Origin: origin, "content-type": "application/json" }, body: JSON.stringify(body || {}) });
const PUB = "public-sandbox-1234abcd-5678-efgh";

beforeEach(() => {
  calls = []; logs = [];
  env = { PLAID_CLIENT_ID: "cid", PLAID_SECRET: "sec", PLAID_ENV: "sandbox", PLAID_DB: d1(new DatabaseSync(":memory:")) };
  const orig = { log: console.log, error: console.error, warn: console.warn };
  console.log = console.error = console.warn = (...a) => logs.push(a.join(" "));
  restoreLog = () => Object.assign(console, orig);
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body); calls.push({ url, body });
    const ok = (o) => new Response(JSON.stringify(o), { status: 200 });
    if (url.endsWith("/link/token/create")) return ok({ link_token: "link-sandbox-abc", expiration: "2027-01-01T00:00:00Z" });
    if (url.endsWith("/item/public_token/exchange")) return ok({ access_token: "access-sandbox-SECRET", item_id: "item-123" });
    if (url.endsWith("/accounts/get")) return ok({ accounts: [{ account_id: "acc-xyz", name: "Plaid Checking", type: "depository", subtype: "checking", mask: "0000", balances: { current: 110, available: 100 } }] });
    if (url.endsWith("/transactions/get")) return ok({ transactions: [{ account_id: "acc-xyz", date: "2026-12-20", name: "Fictional Coffee", amount: 4.5, pending: false, personal_finance_category: { primary: "FOOD_AND_DRINK" } }] });
    return new Response("{}", { status: 404 });
  };
});
afterEach(() => { globalThis.fetch = realFetch; restoreLog(); });

test("refuses to run unless PLAID_ENV is sandbox", async () => {
  env.PLAID_ENV = "production";
  for (const h of [linkToken, exchange, accounts]) { const r = await h({ request: req("/x", {}), env }); assert.equal(r.status, 503); assert.equal((await r.json()).error, "sandbox_only"); }
  assert.equal(calls.length, 0);
});
test("rejects other origins and missing config", async () => {
  assert.equal((await linkToken({ request: req("/x", {}, "https://evil.example"), env })).status, 403);
  delete env.PLAID_SECRET;
  assert.equal((await linkToken({ request: req("/x", {}), env })).status, 503);
});
test("link token: secrets are sent to Plaid only, the browser gets the token", async () => {
  const r = await linkToken({ request: req("/api/plaid/link-token"), env }); const b = await r.json();
  assert.equal(b.link_token, "link-sandbox-abc");
  assert.ok(calls[0].url.startsWith("https://sandbox.plaid.com/"));
  assert.equal(calls[0].body.secret, "sec");
  assert.ok(!JSON.stringify(b).includes("sec\""));
});
test("exchange: the access token never reaches the browser or the logs", async () => {
  assert.equal((await exchange({ request: req("/x", { public_token: "nope" }), env })).status, 400);
  const r = await exchange({ request: req("/x", { public_token: PUB }), env }); const text = await r.text();
  assert.match(JSON.parse(text).item_ref, /^[0-9a-f]{36}$/);
  assert.ok(!text.includes("access-sandbox") && !text.includes("item-123"));
  assert.ok(!logs.join("\n").includes("access-sandbox"));
});
test("accounts: fictional data with local ids, no Plaid ids or tokens", async () => {
  const { item_ref } = await (await exchange({ request: req("/x", { public_token: PUB }), env })).json();
  const r = await accounts({ request: req("/x", { item_ref }), env }); const text = await r.text(); const b = JSON.parse(text);
  assert.equal(b.sandbox, true);
  assert.equal(b.accounts[0].id, "a0"); assert.equal(b.transactions[0].account, "a0");
  assert.ok(!text.includes("acc-xyz") && !text.includes("access-sandbox") && !text.includes("item-123"));
  assert.equal((await accounts({ request: req("/x", { item_ref: "0".repeat(36) }), env })).status, 404);
});
test("transactions not ready yet: still returns accounts", async () => {
  const { item_ref } = await (await exchange({ request: req("/x", { public_token: PUB }), env })).json();
  const f = globalThis.fetch;
  globalThis.fetch = async (url, init) => url.endsWith("/transactions/get") ? new Response(JSON.stringify({ error_code: "PRODUCT_NOT_READY" }), { status: 400 }) : f(url, init);
  const b = await (await accounts({ request: req("/x", { item_ref }), env })).json();
  assert.equal(b.transactions_ready, false); assert.equal(b.accounts.length, 1);
});
test("Plaid errors surface as a short code only", async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ error_code: "INVALID_API_KEYS", error_message: "secret details" }), { status: 400 });
  const r = await linkToken({ request: req("/x"), env }); const text = await r.text();
  assert.equal(r.status, 502); assert.ok(!text.includes("secret details")); assert.match(text, /INVALID_API_KEYS/);
});
