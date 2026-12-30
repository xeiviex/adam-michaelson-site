/* My climb: ordered goals list and activity feed (account flows C2 to C4).
   Kept in its own file so the hub and the goal journeys can change without colliding. */
<<<<<<< HEAD
import { h } from './dom.js?v=fdrtest8';
import { addGoalSheet, goalSheet } from './journey.js?v=fdrtest8';
=======
import { h } from './dom.js?v=fdrtest4';
import { addGoalSheet, goalSheet } from './journey.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

const mine = (H) => (H.myGoals ||= []);
const logOf = (H) => (H.actLog ||= []);
const note = (H, goal, t) => logOf(H).unshift({ goal, t, at: Date.now() });
const fmt = (d) => d.toLocaleDateString(document.body.dataset.lang === 'es' ? 'es-US' : 'en-US', { month: document.body.dataset.lang === 'es' ? 'long' : 'short', day: 'numeric' });

/* Goals in rank order. Rank 1 is debt relief (Everest) while a program exists, rank 2 is the plan goal (K2), then the rest. */
export function goalRanks(env) {
  const { H } = env, out = [];
  if (!env.ctx.product) out.push({ id: 'debt', kind: 'debt', name: 'Get out of debt', sub: 'Debt relief program' });
  if (H.goal) out.push({ id: 'k2', kind: 'k2', name: H.goal, sub: 'Your plan goal' });
  mine(H).forEach((x) => { x.id ||= Date.now() + Math.random(); out.push({ id: 'g' + x.id, kind: 'mine', ref: x, name: x.name, sub: x.draft ? 'Draft plan' : 'Your goal' }); });
  return out;
}
const es = () => document.body.dataset.lang === 'es';
const rankLabel = (i) => (i === 0 ? (es() ? 'Everest · Meta fija' : 'Everest · Fixed') : i === 1 ? (es() ? 'K2 · Próxima meta' : 'K2 · Up next') : (es() ? 'En espera ' : 'On deck ') + (i - 1));
/* The lock shows only once the person has signed the enrollment agreement. */
const locked = (env, g) => g.kind === 'debt' && !!env.H.todo.sign;

export function goalsSection(env, c) {
  const { H, ic, sheet } = env, ranks = goalRanks(env);
  const wrap = h('section', { class: 'hb-sec', 'data-vo': 'goals-page' });
  wrap.append(h('div', { class: 'hb-sec-h' }, h('h3', null, 'Your goals'), h('span', { class: 'hb-cnt' }, ranks.length + (ranks.length === 1 ? ' goal' : ' goals'))));
  const list = h('div', { class: 'hb-card hb-list cl-goals' });
  const open = (H.openGoal ||= null);
  ranks.forEach((g, i) => {
    const isLocked = locked(env, g), expanded = H.openGoal === g.id;
    const fixedRank = i < 2, base = ranks.findIndex((x) => x.kind === 'mine'), firstMovable = Math.max(0, 2 - base);
    const mineIdx = g.kind === 'mine' && !fixedRank ? mine(H).indexOf(g.ref) : -1;
    const cta = g.kind === 'debt'
      ? (c.free ? 'Debt free. Celebrate.' : c.next ? `Next: Milestone ${c.settledN + 1}, ${c.next.name}` : 'Make your next deposit')
      : 'Open your plan';
    const go = () => { if (g.kind === 'debt') { if (c.next) env.openDebt(c.next, c.settledN, c); else env.accelSheet(c); } else if (g.kind === 'k2') goalSheet(env); else goalSheet(env, g.ref); };
    const head = h('button', { type: 'button', class: 'hb-li cl-head', 'data-gid-h': g.id, 'aria-expanded': String(expanded), 'data-vo': 'goal-card', 'data-rank': String(i + 1), 'data-pinned': String(isLocked),
        onclick: () => { H.openGoal = expanded ? null : g.id; env.render(); } },
      h('span', { class: 'hb-li-i' }, isLocked ? ic('lock', 19) : ic('flag', 19)),
      h('span', { class: 'hb-li-b' }, h('small', { class: 'cl-rank' }, rankLabel(i)), h('b', null, g.name), h('small', null, cta)),
      ic(expanded ? 'chevU' : 'chevD', 18, 2.2));
    const row = h('div', { class: 'cl-row' + (expanded ? ' on' : ''), 'data-gid': g.id }, head);
    if (expanded) {
      const body = h('div', { class: 'cl-body' });
      body.append(h('button', { type: 'button', class: 'btn sm', onclick: go }, cta));
      if (isLocked) body.append(h('p', { class: 'hb-fine', 'data-vo': 'goal-lock-tip' }, 'Debt relief is always your top priority while you are in the program. Finishing it frees up everything else.'));
      const acts = h('div', { class: 'cl-acts' });
      if (g.kind !== 'debt') acts.append(h('button', { type: 'button', class: 'btn sm ghost', onclick: () => editGoal(env, g) }, 'Edit'));
      if (mineIdx >= 0) {
        acts.append(h('button', { type: 'button', class: 'btn sm ghost', 'aria-label': 'Move up', disabled: mineIdx <= firstMovable, onclick: () => move(env, g, -1) }, ic('chevU', 16, 2.4), 'Move up'),
          h('button', { type: 'button', class: 'btn sm ghost', 'aria-label': 'Move down', disabled: mineIdx === mine(H).length - 1, onclick: () => move(env, g, 1) }, ic('chevD', 16, 2.4), 'Move down'));
      }
      if (!isLocked) acts.append(h('button', { type: 'button', class: 'btn sm ghost', onclick: () => removeGoal(env, g, c) }, 'Delete'));
      body.append(acts);
      row.append(body);
    }
    if (mineIdx >= 0) {
      row.draggable = true; row.dataset.drag = String(mineIdx);
      head.prepend(h('span', { class: 'cl-handle', 'data-vo': 'goal-reorder-handle', 'aria-hidden': 'true', title: 'Drag to reorder' }, '\u22EE\u22EE'));
      row.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', String(mineIdx)); e.dataTransfer.effectAllowed = 'move'; row.classList.add('drag'); });
      row.addEventListener('dragend', () => row.classList.remove('drag'));
      row.addEventListener('dragover', (e) => { e.preventDefault(); row.classList.add('over'); });
      row.addEventListener('dragleave', () => row.classList.remove('over'));
      row.addEventListener('drop', (e) => { e.preventDefault(); row.classList.remove('over'); const from = Number(e.dataTransfer.getData('text/plain')); if (Number.isNaN(from) || from === mineIdx || from < firstMovable || mineIdx < firstMovable) return; const a = mine(H), [x] = a.splice(from, 1); a.splice(mineIdx, 0, x); note(H, 'g' + x.id, 'Moved ' + x.name); env.render(); env.toast('Order updated'); });
    }
    list.append(row);
  });
  wrap.append(list, h('button', { type: 'button', class: 'btn ghost', 'data-vo': 'goal-add', onclick: () => addGoalSheet(env) }, ic('plus', 16, 2.6), 'Add a goal'));
  return wrap;
}

function move(env, g, dir) {
  const { H } = env, a = mine(H), i = a.indexOf(g.ref), j = i + dir;
  if (j < 0 || j >= a.length) return;
  [a[i], a[j]] = [a[j], a[i]]; note(H, g.id, 'Moved ' + g.name + (dir < 0 ? ' up' : ' down')); env.render(); announce(env, g, dir < 0 ? 'Move up' : 'Move down'); env.toast('Order updated');
}
/* Keep focus on the moved goal and say where it landed (R-034). */
function announce(env, g, which) {
  const ranks = goalRanks(env), pos = ranks.findIndex((x) => x.ref === g.ref) + 1;
  const row = document.querySelector('[data-gid="' + g.id + '"]');
  const btn = row && (row.querySelector('[aria-label="' + which + '"]:not([disabled])') || row.querySelector('.cl-head'));
  if (btn) btn.focus();
  let live = document.getElementById('clLive');
  if (!live) { live = h('div', { id: 'clLive', class: 'sr-only', role: 'status', 'aria-live': 'polite', style: 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)' }); (document.querySelector('.hb') || document.body).append(live); }
  live.textContent = g.name + (es() ? ', posición ' : ', position ') + pos + (es() ? ' de ' : ' of ') + ranks.length;
}
function editGoal(env, g) {
  const { H, sheet } = env, inp = h('input', { class: 'inp', value: g.name, maxlength: 80, 'aria-label': 'Goal name' });
  const s = sheet('Edit goal', h('div', null, h('p', { class: 'hb-fine' }, 'Use your own words.'), inp,
    h('button', { type: 'button', class: 'btn', onclick: () => { const v = inp.value.trim(); if (v.length < 3) { inp.focus(); return; } if (g.kind === 'k2') H.goal = v; else g.ref.name = v; note(H, g.id, 'Renamed to ' + v); s.close(); env.render(); env.toast('Goal updated'); } }, 'Save')));
}
function removeGoal(env, g, c) {
  const { H, sheet } = env;
  if (g.kind === 'debt') { sheet('Debt relief', h('div', null, h('p', { class: 'hb-fine' }, 'You have not signed your agreement yet, so nothing is locked in. To change or remove the program, talk with your success team.'), h('button', { type: 'button', class: 'btn', onclick: () => { env.closeSheets(); env.callSheet(); } }, 'Talk to my team'))); return; }
  if (g.kind === 'k2' && !mine(H).length) { env.toast('Add another goal first, then you can remove this one'); return; }
  const s = sheet('Delete this goal?', h('div', null, h('p', { class: 'hb-fine' }, g.name + ' will be removed from your list. Your accounts and money are not affected.'),
    h('button', { type: 'button', class: 'btn', onclick: () => {
      if (g.kind === 'k2') { const nx = mine(H).shift(); H.goal = nx.name; H.goal2 = nx.a || {}; } else mine(H).splice(mine(H).indexOf(g.ref), 1);
      H.openGoal = null; note(H, g.id, 'Deleted ' + g.name); s.close(); env.render(); env.toast('Goal deleted'); } }, 'Delete goal'),
    h('button', { type: 'button', class: 'btn ghost', onclick: () => s.close() }, 'Keep it')));
}

/* Activity, mixed across goals, filterable by goal. */
export function activitySection(env, c) {
  const { H, ic } = env, ranks = goalRanks(env), items = [];
  const today = new Date();
  for (let k = 0; k < Math.min(c.e || 0, 12); k++) { const d = new Date(today); d.setMonth(d.getMonth() - k); items.push({ goal: 'debt', t: 'Program deposit', v: '+$' + Math.round(H.monthly + H.extra).toLocaleString('en-US'), at: d.getTime(), i: 'card' }); }
  c.debts.forEach((d, i) => { if (d.status === 'settled') items.push({ goal: 'debt', t: `Milestone ${i + 1} reached: ${d.name}`, at: today.getTime() - (c.debts.length - i) * 864e5 * 20, i: 'trophy' }); });
  mine(H).forEach((x) => { x.addedAt ||= Date.now(); items.push({ goal: 'g' + x.id, t: 'Goal added: ' + x.name, at: x.addedAt, i: 'flag' }); });
  logOf(H).forEach((l) => items.push({ goal: l.goal, t: l.t, at: l.at, i: 'flag' }));
  items.sort((a, b) => b.at - a.at);
  const f = H.actFilter || 'all', shown = items.filter((x) => f === 'all' || x.goal === f), all = !!H.actAll, rows = all ? shown : shown.slice(0, 5);
  const opts = [['all', es() ? 'Todas las metas' : 'All goals'], ...ranks.map((g) => [g.id, g.name])];
  const chips = opts.length > 3 ? h('div', { class: 'hb-chips' }, h('select', { class: 'inp', 'aria-label': es() ? 'Filtrar actividad por meta' : 'Filter activity by goal', onchange: (e) => { H.actFilter = e.target.value; env.render(); } }, ...opts.map(([id, t]) => h('option', { value: String(id), selected: f === id }, t)))) : h('div', { class: 'hb-chips', role: 'group', 'aria-label': es() ? 'Filtrar actividad por meta' : 'Filter activity by goal' }, opts.map(([id, t]) => h('button', { type: 'button', class: f === id ? 'on' : '', 'aria-pressed': String(f === id), onclick: () => { H.actFilter = id; env.render(); } }, t)));
  return h('section', { class: 'hb-sec', 'data-vo': 'goal-activity' }, h('div', { class: 'hb-sec-h' }, h('h3', null, 'Recent activity'), shown.length > 5 ? h('button', { type: 'button', class: 'hb-link', onclick: () => { H.actAll = !all; env.render(); } }, all ? 'Show less' : 'See all', ic('chevR', 16, 2.4)) : null), chips,
    h('div', { class: 'hb-card hb-list tight' }, rows.length ? rows.map((x) => h('div', { class: 'hb-act' }, h('span', null, x.t, h('small', { style: 'display:block' }, fmt(new Date(x.at)))), x.v ? h('b', null, x.v) : null)) : h('div', { class: 'hb-act soft' }, h('span', null, f === 'all' ? 'Your deposits and milestones will show up here' : 'Nothing yet for this goal'))));
}

/* Typed or spoken reorder through Liv: "make my emergency fund my next goal". Returns Liv's reply. */
export function reorderByText(env, text) {
  const { H } = env, a = mine(H), t = text.toLowerCase();
  const x = a.find((g) => g.name && t.includes(g.name.toLowerCase())) || a.find((g) => g.name && g.name.toLowerCase().split(/\s+/).filter((w) => w.length > 3).some((w) => t.includes(w)));
  if (!x) return 'Which goal do you want to move? Open My climb to see your list, or tell me its name. Your debt plan and your plan goal stay in their places for now.';
  const i = a.indexOf(x);
  if (i === 0) return x.name + ' is already first among your other goals.';
  a.splice(i, 1); a.unshift(x); note(H, 'g' + x.id, 'Moved ' + x.name + ' to the top of your other goals'); env.render();
  return 'Done. ' + x.name + ' is now the first of your other goals, right after your plan goal. I never move a goal without you asking, and you can change this on My climb.';
}

/* Voice reorder (R-034): the confirmation card shows the proposed order; confirming applies it here. Locked goals (debt, plan goal) never move. */
export function goalOrderList(env) { return goalRanks(env).map((g) => g.name); }
export function applyGoalOrder(env, names) {
  const { H } = env, a = mine(H), want = (names || []).map((n) => String(n).toLowerCase());
  const next = want.map((n) => a.find((g) => g.name && g.name.toLowerCase() === n)).filter(Boolean);
  if (!next.length || next.length !== new Set(next).size) return { ok: false, error: 'no_match' };
  const rest = a.filter((g) => !next.includes(g));
  a.splice(0, a.length, ...next, ...rest);
  const first = next[0]; note(H, 'g' + first.id, 'Reordered your goals by voice'); env.render();
  return { ok: true, order: goalOrderList(env) };
}
