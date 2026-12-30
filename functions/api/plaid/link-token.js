import { guard, plaid, json } from '../../_lib/plaid.js';

/* POST /api/plaid/link-token: create a sandbox Link token. Nothing sensitive goes in or out. */
export async function onRequestPost({ request, env }) {
  const bad = guard(request, env); if (bad) return bad;
  try {
    const r = await plaid(env, '/link/token/create', {
      client_name: 'Prototype (sandbox)', language: 'en', country_codes: ['US'], products: ['transactions'],
      user: { client_user_id: 'sandbox-' + crypto.randomUUID() },
    });
    return json({ link_token: r.link_token, expiration: r.expiration });
  } catch (e) { return json({ error: e.code || 'plaid_error' }, 502); }
}
