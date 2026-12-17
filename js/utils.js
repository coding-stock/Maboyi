/* Helpers: formatting, translation, calculations, shared markup */

// ---------- DOM, formatting, translation ----------
const $ = selector => document.querySelector(selector);

const formatMoney = n => Math.round(n).toLocaleString('en-US') + ' RWF';

const formatDate = d =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Translate a key (falls back to English, then to the key itself)
const t = key => TRANSLATIONS[lang][key] || TRANSLATIONS.en[key] || key;

// Make text safe to put inside HTML. Use it on everything a person typed (notes, descriptions, names).
const esc = text => String(text ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Expense categories ----------
// These exact names are what the database accepts. The names people see come from i18n.js (cats).
const TAX_CATEGORIES   = ['Income tax', 'Property tax', 'Trading tax', 'Patante', 'Debt tax'];
const OTHER_CATEGORIES = ['Legal fees', 'EBM', 'Bank charges', 'Repairs'];
const categoryName = c => (TRANSLATIONS[lang].cats || {})[c] || TRANSLATIONS.en.cats[c] || c;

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
// Voided records stay visible in the lists but are left out of every total.
const live = list => list.filter(r => !r.voided);

// Bank balance = rent received − expenses − money actually paid out to beneficiaries
// Reserve      = what is left: bank balance − distributions promised but not yet sent
// Available to distribute is the same amount (there is no separate reserve setting)
const sentCount      = d => d.sent.filter(Boolean).length;
const confirmedCount = d => d.conf.filter(Boolean).length;

const sumAmounts = rows => rows.reduce((total, r) => total + r.amount, 0);

// Add up the stored share of everyone whose payment is (wanted = true) / is not (false) marked as sent
const sharesWhere = (d, wanted) =>
  d.amounts.reduce((total, a, i) => total + (d.sent[i] === wanted ? a : 0), 0);

const totalSent    = () => live(distributions).reduce((total, d) => total + sharesWhere(d, true), 0);
const totalPending = () => live(distributions).reduce((total, d) => total + sharesWhere(d, false), 0);

const bankBalance = () => sumAmounts(live(rents)) - sumAmounts(live(expenses)) - totalSent();

const currentReserve = () => bankBalance() - totalPending();

const availableToDistribute = () => currentReserve();

// Can the logged-in person still fix or delete this record freely? (They recorded it, within the window.)
function isFresh(rec) {
  return !!profile && rec.createdBy === profile.id &&
    Date.now() - new Date(rec.createdAt).getTime() <= CORRECTION_WINDOW_MINUTES * 60000;
}

// ---------- Rent status per property ----------
const lastDayOf  = (y, month) => toISO(new Date(y, month, 0));   // month 1..12
const firstDayOf = (y, month) => toISO(new Date(y, month - 1, 1));

// For properties with fixed payment months: one window per expected payment.
//   start = first day of the month before (an early payment still counts)
//   due   = last day of the due month      end = last day of the next month (one month of grace)
//   until = where the next window starts. Any payment from `start` up to `until` counts for this window,
//           so a payment that arrives later than the grace month still clears it (it just isn't on time).
function paymentWindows(p) {
  const year = new Date().getFullYear();
  const list = [];
  for (let y = year - 1; y <= year + 1; y++) {
    p.dueMonths.forEach(m => list.push({
      start: firstDayOf(y, m - 1), due: lastDayOf(y, m), end: lastDayOf(y, m + 1)
    }));
  }
  list.sort((a, b) => a.due.localeCompare(b.due));
  list.forEach((w, i) => { w.until = i + 1 < list.length ? list[i + 1].start : '9999-12-31'; });
  return list;
}

// Last payment / next expected date / status ('ok' | 'late' | 'none') for a property, from its rent records
function propertyStatus(p) {
  const payments = live(rents)
    .filter(r => r.property === p.name)
    .sort((a, b) => b.date.localeCompare(a.date));
  const last = payments.length ? payments[0].date : null;
  const today = todayISO();

  // Simple repeating interval, with one month of grace
  if (!p.dueMonths) {
    if (!last) return { last: null, next: null, state: 'none' };
    const next = addMonths(last, p.months);
    return { last, next, state: addMonths(next, 1) < today ? 'late' : 'ok' };
  }

  const windows = paymentWindows(p);
  const covered = w => payments.some(r => r.date >= w.start && r.date < w.until);

  const nextWindow = windows.find(w => (!last || w.due > last) && !covered(w));
  const next = nextWindow ? nextWindow.due : null;
  if (!last) return { last: null, next, state: 'none' };

  // The latest window whose due date has passed: was it paid? Not yet late while inside its grace month.
  const current = windows.filter(w => w.due <= today).pop();
  const state = !current || covered(current) ? 'ok' : today > current.end ? 'late' : 'none';
  return { last, next, state };
}

// Tax debt: paid = expenses in the "Debt tax" category, left = target − paid
const taxPaid = () => sumAmounts(live(expenses).filter(x => x.category === 'Debt tax'));
const taxLeft = () => Math.max(0, taxTarget - taxPaid());
const taxPercent = () => taxTarget > 0 ? Math.min(100, taxPaid() / taxTarget * 100) : 0;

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
// Event: [date, title, subtitle, amount, kind, { type, id }, createdAt, record]
//   kind: in | out | dist     (title and subtitle are already safe to put in HTML)
const rentEvent = (r, titleOnly) =>
  [r.date, titleOnly ? esc(r.property) : `${t('rent')} · ${esc(r.property)}`, esc(r.note), r.amount, 'in',
   { type: 'rent', id: r.id }, r.createdAt, r];

function getEvents() {
  const events = [];

  rents.forEach(r => events.push(rentEvent(r)));

  expenses.forEach(x => events.push([
    x.date,
    `${t('spent')} · ${esc(x.property) || t('general')}`,
    esc(x.desc) || esc(categoryName(x.category)),
    -x.amount,
    'out',
    { type: 'expense', id: x.id },
    x.createdAt,
    x
  ]));

  distributions.forEach(d => events.push([
    d.date,
    `${t('dists')} · ${esc(d.desc)}`,
    `17 × ${formatMoney(d.per)}`,
    -d.total,
    'dist',
    { type: 'dist', id: d.id },
    d.createdAt,
    d
  ]));

  // newest first; same date: the one added last first
  return events.sort((a, b) => b[0].localeCompare(a[0]) || (b[6] || '').localeCompare(a[6] || ''));
}

// "Corrected" tag (tap for the old values) or "Voided" with its reason
function recordTags(type, rec) {
  if (rec.voided) {
    return `<div class="s">${chip('mut', t('voided'))} ${esc(rec.voidReason)}</div>`;
  }
  if (rec.corrected) {
    return `<div class="s"><button class="chip mut tagbtn" onclick="showHistory('${type}','${rec.id}')">${t('corrected')} ⓘ</button></div>`;
  }
  return '';
}

// Management buttons for one record: Edit, and Delete (free window) or Void (needs a reason).
// A distribution is never edited, and can only be removed while no payment is marked as sent.
function recordButtons(type, rec) {
  if (role !== 'mgt' || rec.voided) return '';
  const buttons = [];

  if (type !== 'dist') {
    buttons.push(`<button class="btn ghost sm" onclick="openEdit('${type}','${rec.id}')">${t('edit')}</button>`);
  }
  if (type !== 'dist' || sentCount(rec) === 0) {
    buttons.push(isFresh(rec)
      ? `<button class="btn ghost sm" onclick="deleteRecord('${type}','${rec.id}')">${t('del')}</button>`
      : `<button class="btn ghost sm" onclick="openVoid('${type}','${rec.id}')">${t('void')}</button>`);
  }
  return buttons.length ? `<div class="btns">${buttons.join('')}</div>` : '';
}

// One row in an activity list
function eventRow(e) {
  const kind = e[4];
  const sign = kind === 'in' ? '+' : '−';
  const color = kind === 'in' ? 'var(--acc)' : 'inherit';
  const { type } = e[5];
  const rec = e[7];

  return `
    <div class="row${rec.voided ? ' void' : ''}">
      <div>
        <div class="t">${e[1]}</div>
        <div class="s">${formatDate(e[0])}${e[2] ? ' · ' + e[2] : ''}</div>
        ${recordTags(type, rec)}
      </div>
      <div class="act">
        <div class="amt" style="color:${color}">${sign}${formatMoney(Math.abs(e[3]))}</div>
        ${recordButtons(type, rec)}
      </div>
    </div>`;
}

// Per-person payment checklist inside a distribution card
function checklist(di) {
  const d = distributions[di];
  const isManager = role === 'mgt' && !d.voided;

  const summary = `
    <div class="mute" style="font-size:14px;margin:8px 0">
      ${sentCount(d)} ${t('of')} 17 ${t('sentN')} · ${confirmedCount(d)} ${t('confN')}
      · ${t('toPay')}: ${formatMoney(sharesWhere(d, false))}
    </div>`;

  const rows = NAMES.map((name, i) => {
    // Management marks a payment as sent (or undoes it until it is confirmed)
    const managerButton = isManager && !d.conf[i]
      ? `<button class="btn ghost sm" onclick="toggleSent(${di},${i})">${d.sent[i] ? t('undo') : t('markSent')}</button>`
      : '';

    // Each beneficiary confirms their own receipt
    const confirmButton = !d.voided && i === myIndex && d.sent[i] && !d.conf[i]
      ? `<button class="btn sm" onclick="confirmReceipt(${di})">${t('confirm')}</button>`
      : '';

    return `
      <div class="row">
        <div>
          <div class="t">${name}</div>
          <div class="s">${formatMoney(d.amounts[i])}</div>
        </div>
        <div style="text-align:right;display:grid;gap:6px;justify-items:end">
          ${paymentStatus(d, i)}${managerButton}${confirmButton}
        </div>
      </div>`;
  }).join('');

  return summary + rows;
}
