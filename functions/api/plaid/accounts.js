import { guard, plaid, loadItem, json } from '../../_lib/plaid.js';

/* POST /api/plaid/accounts { item_ref }: fictional sandbox accounts and the last 30 days of transactions, for Liv and the account pages.
   Plaid's ids, the item id and the token are dropped; accounts get local ids (a0, a1...). Safe to show; never log or send to analytics. */
export async function onRequestPost({ request, env }) {
  const bad = guard(request, env); if (bad) return bad;
  let body; try { body = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  const token = await loadItem(env, body && body.item_ref);
  if (!token) return json({ error: 'unknown_item' }, 404);
  try {
    const acc = await plaid(env, '/accounts/get', { access_token: token });
    const ids = new Map();
    const accounts = (acc.accounts || []).map((a, i) => {
      ids.set(a.account_id, 'a' + i);
      return { id: 'a' + i, name: a.name, type: a.type, subtype: a.subtype, mask: a.mask || '', balance: a.balances ? a.balances.current : null, available: a.balances ? a.balances.available : null };
    });
    const end = new Date(), start = new Date(Date.now() - 30 * 86400000), day = (d) => d.toISOString().slice(0, 10);
    let transactions = [], ready = true;
    try {
      const t = await plaid(env, '/transactions/get', { access_token: token, start_date: day(start), end_date: day(end), options: { count: 100 } });
      transactions = (t.transactions || []).map((x) => ({ account: ids.get(x.account_id) || null, date: x.date, name: x.merchant_name || x.name, amount: x.amount, category: (x.personal_finance_category && x.personal_finance_category.primary) || (x.category && x.category[0]) || null, pending: !!x.pending }));
    } catch (e) { if (e.code === 'PRODUCT_NOT_READY') ready = false; else throw e; }
    return json({ accounts, transactions, transactions_ready: ready, sandbox: true });
  } catch (e) { return json({ error: e.code || 'plaid_error' }, 502); }
}
