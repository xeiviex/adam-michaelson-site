import { guard, plaid, saveItem, json } from '../../_lib/plaid.js';

/* POST /api/plaid/exchange { public_token }: trade it for an access token that stays on the server.
   The browser only receives an opaque item_ref, never the token and never Plaid's item id. */
export async function onRequestPost({ request, env }) {
  const bad = guard(request, env); if (bad) return bad;
  let body; try { body = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  const pub = body && typeof body.public_token === 'string' ? body.public_token : '';
  if (!/^public-sandbox-[A-Za-z0-9-]{8,80}$/.test(pub)) return json({ error: 'bad_request' }, 400);
  try {
    const r = await plaid(env, '/item/public_token/exchange', { public_token: pub });
    const item_ref = await saveItem(env, r.access_token);
    return json({ item_ref });
  } catch (e) { return json({ error: e.code || 'plaid_error' }, 502); }
}
