/* Helpers: formatting, translation, calculations, shared markup */

// ---------- DOM, formatting, translation ----------
const $ = selector => document.querySelector(selector);

const formatMoney = n => Math.round(n).toLocaleString('en-US') + ' RWF';

const formatDate = d =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Translate a key (falls back to English, then to the key itself)
const t = key => TRANSLATIONS[lang][key] || TRANSLATIONS.en[key] || key;

// ---------- Passwords ----------
// Easy-to-read random password (no 0/O/1/l/I), for the "Reset a password" form
function randomPassword(length = 8) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => chars[b % chars.length]).join('');
}

// ---------- Dates ----------
const pad = n => String(n).padStart(2, '0');
const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => toISO(new Date());

function addMonths(iso, months) {
  const d = new Date(iso + 'T00:00:00');
  d.setMonth(d.getMonth() + months);
  return toISO(d);
}

// ---------- Calculations ----------
// Bank balance = rent received − expenses − money actually paid out to beneficiaries
// Available    = bank balance − reserve − distributions promised but not yet sent
const sentCount      = d => d.sent.filter(Boolean).length;
const confirmedCount = d => d.conf.filter(Boolean).length;

const sumAmounts = rows => rows.reduce((total, r) => total + r.amount, 0);

const totalSent = () =>
  distributions.reduce((total, d) => total + d.per * sentCount(d), 0);

const totalPending = () =>
  distributions.reduce((total, d) => total + d.per * (BENEFICIARY_COUNT - sentCount(d)), 0);

const currentReserve = () =>
  reserveHistory.length ? reserveHistory[reserveHistory.length - 1].total : 0;

const bankBalance = () => sumAmounts(rents) - sumAmounts(expenses) - totalSent();

const availableToDistribute = () => bankBalance() - currentReserve() - totalPending();

// Last payment / next expected date / status for a property, from its rent records
function propertyStatus(p) {
  const payments = rents
    .filter(r => r.property === p.name)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!payments.length) return { last: null, next: null, state: 'none' };

  const last = payments[0].date;
  const next = addMonths(last, p.months);
  return { last, next, state: next < todayISO() ? 'late' : 'ok' };
}

// Tax backlog: paid = expenses marked as tax payments, left = target − paid
const taxPaid = () => sumAmounts(expenses.filter(x => x.isTax));
const taxLeft = () => Math.max(0, taxTarget - taxPaid());
const taxPercent = () => taxTarget > 0 ? Math.min(100, taxPaid() / taxTarget * 100) : 0;

const FREQUENCY_KEYS = { 1: 'fMonthly', 4: 'fTrim', 12: 'fYear' };

// ---------- Shared markup ----------
const CHIP_ICONS = { ok: '✓', amb: '◔', mut: '○', red: '!' };

const chip = (type, text) =>
  `<span class="chip ${type}">${CHIP_ICONS[type]} ${text}</span>`;

// SVG path data for the nav icons
const NAV_ICONS = {
  overview: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  money: 'M3 7h18v12H3zM3 10h18M16 15h2',
  expenses: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  history: 'M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 4v4h4'
};

// Status chip for one beneficiary in one distribution
function paymentStatus(d, i) {
  if (!d.sent[i]) return chip('mut', t('pend'));
  if (!d.conf[i]) return chip('amb', t('sent'));
  return chip('ok', t('conf'));
}

// Newest first: by date, and for the same date the one added last comes first
const newestFirst = list => list.slice().sort((a, b) =>
  b.date.localeCompare(a.date) || (b.createdAt || '').localeCompare(a.createdAt || ''));

// ---------- Activity feed ----------
// Event: [date, title, subtitle, amount, kind, deleteTarget, createdAt]
//   kind: in | out | dist | res      deleteTarget: { type, id } or null
const rentEvent = (r, titleOnly) =>
  [r.date, titleOnly ? r.property : `${t('rent')} · ${r.property}`, r.note, r.amount, 'in', { type: 'rent', id: r.id }, r.createdAt];

function getEvents() {
  const events = [];

  rents.forEach(r => events.push(rentEvent(r)));

  expenses.forEach(x => events.push([
    x.date,
    `${t('spent')} · ${x.property || t('general')}`,
    x.desc || x.category,
    -x.amount,
    'out',
    { type: 'expense', id: x.id },
    x.createdAt
  ]));

  distributions.forEach(d => events.push([
    d.date,
    `${t('dists')} · ${d.desc}`,
    `17 × ${formatMoney(d.per)}`,
    -d.total,
    'dist',
    sentCount(d) === 0 ? { type: 'dist', id: d.id } : null,   // only unsent ones can be removed
    d.createdAt
  ]));

  reserveHistory.forEach((r, i) => events.push([
    r.date,
    t('res'),
    r.note,
    r.total,
    'res',
    i === reserveHistory.length - 1 ? { type: 'reserve', id: r.id } : null,   // only the latest
    r.createdAt
  ]));

  // newest first; same date: the one added last first
  return events.sort((a, b) => b[0].localeCompare(a[0]) || (b[6] || '').localeCompare(a[6] || ''));
}

// One row in an activity list
function eventRow(e) {
  const kind = e[4];
  const sign = kind === 'in' ? '+' : kind === 'res' ? '' : '−';
  const color = kind === 'in' ? 'var(--acc)' : 'inherit';
  const target = e[5];

  const deleteButton = role === 'mgt' && target
    ? `<button class="btn ghost sm del" onclick="deleteRecord('${target.type}','${target.id}')">${t('del')}</button>`
    : '';

  return `
    <div class="row">
      <div>
        <div class="t">${e[1]}</div>
        <div class="s">${formatDate(e[0])}${e[2] ? ' · ' + e[2] : ''}</div>
      </div>
      <div class="act">
        <div class="amt" style="color:${color}">${sign}${formatMoney(Math.abs(e[3]))}</div>
        ${deleteButton}
      </div>
    </div>`;
}

// Per-person payment checklist inside a distribution card
function checklist(di) {
  const d = distributions[di];
  const isManager = role === 'mgt';

  const summary = `
    <div class="mute" style="font-size:14px;margin:8px 0">
      ${sentCount(d)} ${t('of')} 17 ${t('sentN')} · ${confirmedCount(d)} ${t('confN')}
      · ${t('toPay')}: ${formatMoney(d.per * (BENEFICIARY_COUNT - sentCount(d)))}
    </div>`;

  const rows = NAMES.map((name, i) => {
    // Management marks a payment as sent (or undoes it until it is confirmed)
    const managerButton = isManager && !d.conf[i]
      ? `<button class="btn ghost sm" onclick="toggleSent(${di},${i})">${d.sent[i] ? t('undo') : t('markSent')}</button>`
      : '';

    // Each beneficiary confirms their own receipt
    const confirmButton = i === myIndex && d.sent[i] && !d.conf[i]
      ? `<button class="btn sm" onclick="confirmReceipt(${di})">${t('confirm')}</button>`
      : '';

    return `
      <div class="row">
        <div>
          <div class="t">${name}</div>
          <div class="s">${formatMoney(d.per)}</div>
        </div>
        <div style="text-align:right;display:grid;gap:6px;justify-items:end">
          ${paymentStatus(d, i)}${managerButton}${confirmButton}
        </div>
      </div>`;
  }).join('');

  return summary + rows;
}
