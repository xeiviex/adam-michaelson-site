/* Site-wide: adds the scroll hint (public/scroll-hint.js) and Google Analytics (G-1TRY7CFCFG)
   to every public HTML page, records privacy-friendly pageviews to D1, and skips API/admin.
   A page can opt out of scroll hint with <html data-no-scroll-hint>. */
import { getVisitorId, recordPageView, isOwnerRequest, detectDeviceLabel } from "./_lib/analytics.js";

const SKIP = [/^\/api\//, /^\/admin(\/|$)/, /^\/clever\//];
const TAG = '<script src="/scroll-hint.js?v=1" defer></script>';
const GA4_ID = 'G-1TRY7CFCFG';
const GA4_TAG = `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA4_ID}');</script>`;

// adam-michaelson.com/q+a is the memorable address; the page lives at /q-and-a/ (a "+" is awkward in static paths).
const QA_ALIAS = /^\/q(\+|%2b|%20)a\/?$/i;

// Automated exploit scanner patterns - immediately reject with 404 plain text so D1 and SPA fallbacks are never hit
const EXPLOIT_PROBE = /\.(env|php|git|bak|old|save|sql|yaml|yml|ini|conf|config|log|sh|cgi|asp|aspx|jsp|action|do)($|\/)|^\/(wp-|cgi-bin|\.git|\.env|_profiler|_environment|administrator|backend|backup|panel|dashboard|vendor|core)/i;

const BOT_UA = /bot|spider|crawl|slurp|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|embedly|quora link preview|pinterest|googlebot|bingbot|yandex|duckduckgo|baiduspider|headlesschrome/i;

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  const path = url.pathname;

  // Immediately reject vulnerability scanner probes without touching D1 or static assets
  if (EXPLOIT_PROBE.test(path)) {
    return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain" } });
  }

  if (QA_ALIAS.test(path)) return Response.redirect(url.origin + '/q-and-a/', 301);
  const res = await ctx.next();
  if (ctx.request.method !== 'GET') return res;
  if (SKIP.some(function (re) { return re.test(path); })) return res;
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;

  // Track visitor via persistent cookie
  const existingVid = getVisitorId(ctx.request);
  const isReturning = Boolean(existingVid);
  const visitorId = existingVid || (typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));

  // Recognize owner traffic (MacBook Air / iPhone)
  const isOwner = isOwnerRequest(ctx.request, url);
  const customDevice = url.searchParams.get('device') || null;
  const deviceLabel = detectDeviceLabel(ctx.request, customDevice);

  // Check user agent to avoid logging known bots to D1
  const ua = ctx.request.headers.get('user-agent') || '';
  const isBotUser = BOT_UA.test(ua);

  // Record pageview in D1 asynchronously without blocking the response (skip bots)
  if (ctx.env?.SMS_OPTIN_DB && !isBotUser) {
    const recordPromise = recordPageView(ctx.env.SMS_OPTIN_DB, {
      request: ctx.request,
      url,
      visitorId,
      isReturning,
      isOwner,
      customDevice
    }).catch(function (err) {
      console.error('analytics recording error:', err);
    });

    if (typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(recordPromise);
    } else {
      await recordPromise;
    }
  }

  if (typeof HTMLRewriter === 'undefined') return res;

  let transformed = new HTMLRewriter()
    .on('head', { element: function (el) { el.append(GA4_TAG, { html: true }); } })
    .on('body', { element: function (el) { el.append(TAG, { html: true }); } })
    .transform(res);

  const cookiesToSet = [];
  if (!isReturning && !isBotUser) {
    cookiesToSet.push(`_am_vid=${visitorId}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
  }
  if (isOwner) {
    cookiesToSet.push(`_am_owner=1; Path=/; Max-Age=63072000; SameSite=Lax; Secure`);
    cookiesToSet.push(`_am_dev_label=${encodeURIComponent(deviceLabel)}; Path=/; Max-Age=63072000; SameSite=Lax; Secure`);
  }

  for (const c of cookiesToSet) {
    try {
      transformed.headers.append('Set-Cookie', c);
    } catch {
      const copy = new Response(transformed.body, transformed);
      if (transformed.__rewritten) copy.__rewritten = transformed.__rewritten;
      copy.headers.append('Set-Cookie', c);
      transformed = copy;
    }
  }

  return transformed;
}
