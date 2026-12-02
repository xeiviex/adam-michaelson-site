/* The business record's tabs beyond Activity: details, contacts, financials, documents. Markup only; the portal
   holds the state (which tab, which documents exist) and handles the actions. */
import { BIZ, PROFILE, CONTACTS, FIN } from './data.js?v=6';
const esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
export const usd = function (n) { return (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US'); };
export const TABS = [['activity', 'Activity'], ['details', 'Details'], ['contacts', 'Contacts'], ['financials', 'Financials'], ['documents', 'Documents']];
const cash = function () { return FIN.accounts.reduce(function (a, x) { return a + x.balance; }, 0); };
const facts = function (rows) { return '<dl class="facts wide">' + rows.map(function (v) { return '<div><dt>' + esc(v[0]) + '</dt><dd>' + esc(v[1]) + '</dd><em>' + esc(v[2]) + ' · ' + v[3] + '</em></div>'; }).join('') + '</dl>'; };

export function sayFor(tab, docs) {
  if (tab === 'details') return BIZ.summary;
  if (tab === 'contacts') return 'Three people are on this business. Dana Whitfield owns 80% and signs. Cole Whitfield owns the other 20% and would have to agree to any personal guarantee. Both owners’ credit is good.';
  if (tab === 'financials') return 'Revenue is ' + usd(FIN.revenue.value) + ' over the last 12 months, up ' + FIN.revenue.change + '%, and profit is up ' + FIN.profit.change + '%. ' + usd(cash()) + ' is in the bank across three accounts. Two loans are open and two are paid off, none ever late.';
  return docs.length + ' documents are on file. I read each one as it arrived; open any of them to see what I took from it.';
}

function details() {
  const sc = BIZ.score, max = Math.max.apply(null, sc.factors.map(function (f) { return Math.abs(f[1]); }));
  return '<section><h2>The business</h2>' + facts(PROFILE) + '</section><section><h2>What we know, and where it came from</h2>' + facts(BIZ.values) + '</section>' +
    '<section><h2>How the score of ' + sc.value + ' was built</h2><p class="fine">Starts at ' + sc.base + ' and adds or removes points for each signal.</p><ul class="factors">' + sc.factors.map(function (f) { return '<li><div><span>' + esc(f[0]) + '</span><b class="' + (f[1] < 0 ? 'neg' : '') + '">' + (f[1] > 0 ? '+' : '−') + Math.abs(f[1]) + '</b></div><div class="bar ' + (f[1] < 0 ? 'neg' : '') + '"><i style="width:' + Math.abs(f[1]) / max * 100 + '%"></i></div><em>' + esc(f[2]) + '</em></li>'; }).join('') + '</ul></section>';
}
function contacts() {
  return '<ul class="people">' + CONTACTS.map(function (c) {
    return '<li><span class="pav" aria-hidden="true">' + c.name.split(' ').map(function (w) { return w[0]; }).join('') + '</span><div class="p1"><b>' + esc(c.name) + '</b><em>' + esc(c.title) + '</em><p>' + c.tags.map(function (t) { return '<i>' + esc(t) + '</i>'; }).join('') + '</p></div>' +
      '<dl><div><dt>Ownership</dt><dd>' + (c.own ? c.own + '%' : 'None') + '</dd></div><div><dt>Credit score</dt><dd>' + (c.score || '—') + '</dd><em>' + esc(c.note) + '</em></div><div><dt>Contact</dt><dd class="sm">' + esc(c.phone) + '<br>' + esc(c.email) + '</dd></div></dl></li>';
  }).join('') + '</ul><p class="fine">Ownership from the certificate of formation and the application. It adds up to ' + CONTACTS.reduce(function (a, c) { return a + c.own; }, 0) + '%.</p>';
}
function tile(m) {
  const mx = Math.max.apply(null, m.series);
  return '<div class="ftile"><p>' + esc(m.name) + '</p><b>' + usd(m.value) + '</b><em class="up">▲ ' + m.change + '% on the year before' + (m.note ? ' · ' + esc(m.note) : '') + '</em>' +
    '<ul class="spark" aria-label="By quarter, oldest first">' + m.series.map(function (v, i) { return '<li title="Quarter to ' + FIN.labels[i] + ': $' + v.toFixed(2) + 'M"' + (i >= 4 ? ' class="on"' : '') + '><i style="height:' + v / mx * 100 + '%"></i></li>'; }).join('') + '</ul>' +
    '<span class="sax"><i>' + FIN.labels[0] + '</i><i>' + FIN.labels[7] + '</i></span><em>' + esc(m.source) + '</em></div>';
}
function financials() {
  const open = FIN.loans.filter(function (l) { return l.status === 'Open'; }), owed = open.reduce(function (a, l) { return a + l.balance; }, 0);
  return '<section><h2>Revenue, profit and cash</h2><div class="ftiles">' + tile(FIN.revenue) + tile(FIN.profit) +
      '<div class="ftile"><p>Cash in the bank today</p><b>' + usd(cash()) + '</b><em>Across ' + FIN.accounts.length + ' connected accounts</em><em>Average daily balance, 90 days: $412,000</em><em>Bank connection · updated 9:40 am today</em></div></div>' +
      '<p class="fine">Bars are quarters, oldest first; the darker four are the last 12 months.</p></section>' +
    '<section><h2>Bank accounts</h2><ul class="accts">' + FIN.accounts.map(function (a) {
      return '<li><button data-act="acct" data-acct="' + a.id + '"><span class="a-n"><b>' + esc(a.name) + ' ••' + a.last4 + '</b><em>' + esc(a.bank) + ' · ' + esc(a.kind) + '</em></span><span class="a-b">' + usd(a.balance) + '</span><span class="tgo">Transactions ›</span></button></li>';
    }).join('') + '</ul></section>' +
    '<section><h2>Loans</h2><p class="fine">' + open.length + ' open, ' + usd(owed) + ' still owed. ' + (FIN.loans.length - open.length) + ' paid off.</p><div class="scroll"><table class="tbl"><thead><tr><th>Lender</th><th>For</th><th class="r">Borrowed</th><th class="r">Owed now</th><th class="r">Monthly</th><th>Status</th><th>Record</th></tr></thead><tbody>' +
      FIN.loans.map(function (l) { return '<tr><td><b>' + esc(l.lender) + '</b><em>Opened ' + l.opened + '</em></td><td>' + esc(l.what) + '</td><td class="r">' + usd(l.original) + '</td><td class="r">' + (l.balance ? usd(l.balance) : '—') + '</td><td class="r">' + (l.pay ? usd(l.pay) : '—') + '</td><td><i class="pill' + (l.status === 'Open' ? ' open' : '') + '">' + l.status + '</i></td><td>' + esc(l.record) + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="fine">' + esc(FIN.loanSource) + '</p></section>';
}
function documents(docs) {
  return '<section><div class="h2row"><h2>' + docs.length + ' documents</h2><button class="btn sm" data-act="docadd">Add a document</button></div><input type="file" id="docFile" hidden>' +
    (docs.length ? '<ul class="docs">' + docs.map(function (d) {
      return '<li><span class="dico" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M5 2.500h6.500L15 6v11.500H5z M11.500 2.500V6H15"/></svg></span><div class="d-n"><b>' + esc(d.name) + '</b><em>' + esc(d.type) + ' · ' + esc(d.from) + ' · ' + esc(d.date) + ' · ' + esc(d.size) + '</em></div>' +
        '<span class="d-a"><button data-act="docview" data-doc="' + d.id + '">View</button><button data-act="docedit" data-doc="' + d.id + '">Edit</button><button class="del" data-act="docdel" data-doc="' + d.id + '">Delete</button></span></li>';
    }).join('') + '</ul>' : '<p class="fine">No documents on file.</p>') + '</section>';
}
export function tabHtml(tab, docs) { return tab === 'details' ? details() : tab === 'contacts' ? contacts() : tab === 'financials' ? financials() : documents(docs); }

/* One account's transactions, newest first, each with the balance it left. */
export function txRows(acc, filter, q) {
  let bal = acc.balance; const all = acc.tx.map(function (t) { const row = { date: t[0], desc: t[1], amt: t[2], bal: bal }; bal -= t[2]; return row; });
  const want = String(q || '').toLowerCase(), list = all.filter(function (r) { return (filter === 'in' ? r.amt > 0 : filter === 'out' ? r.amt < 0 : true) && (!want || r.desc.toLowerCase().indexOf(want) >= 0); });
  return list.length ? list.map(function (r) { return '<tr><td>' + r.date + '</td><td>' + esc(r.desc) + '</td><td class="r ' + (r.amt > 0 ? 'in' : '') + '">' + (r.amt > 0 ? '+' : '') + usd(r.amt) + '</td><td class="r">' + usd(r.bal) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="none">No transactions match.</td></tr>';
}
export function acctHtml(acc, filter, q) {
  const chip = function (id, label) { return '<button class="chip" data-act="txf" data-f="' + id + '" aria-pressed="' + (filter === id) + '">' + label + '</button>'; };
  return '<p class="fine">' + esc(acc.bank) + ' · ' + esc(acc.kind) + '</p><h2 id="doneTitle">' + esc(acc.name) + ' ••' + acc.last4 + '</h2><div class="abal"><span>Current balance</span><b>' + usd(acc.balance) + '</b><em>' + esc(acc.sync) + '</em></div>' +
    '<div class="txbar"><div class="chips" role="group" aria-label="Filter">' + chip('all', 'All') + chip('in', 'Money in') + chip('out', 'Money out') + '</div><input id="txq" type="search" placeholder="Search transactions" aria-label="Search transactions" value="' + esc(q || '') + '"></div>' +
    '<div class="scroll txs"><table class="tbl"><thead><tr><th>Date</th><th>Description</th><th class="r">Amount</th><th class="r">Balance</th></tr></thead><tbody id="txBody">' + txRows(acc, filter, q) + '</tbody></table></div>';
}
