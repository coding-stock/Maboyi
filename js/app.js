/* App shell: rendering, navigation, bottom sheets and all management actions */

// ---------- Rendering ----------
function render() {
  const navItems = ['overview', 'money', 'expenses', 'history'];

  $('#nav').innerHTML = navItems.map(v => `
    <button class="${v === view ? 'on' : ''}" onclick="go('${v}')">
      <svg viewBox="0 0 24 24"><path d="${NAV_ICONS[v]}"/></svg>
      <span>${t(v)}</span>
    </button>`).join('');

  $('#sub').textContent = t('sub');
  $('#lg').textContent = lang === 'en' ? 'EN · RW' : 'RW · EN';
  $('#avb').textContent = profile ? profile.name : '';

  // The floating "Manage" button exists only for management
  $('#fab').innerHTML = role === 'mgt'
    ? `<button class="btn fab" onclick="openManageMenu()">＋ ${t('manage')}</button>`
    : '';

  $('#main').innerHTML = VIEWS[view]();
  document.documentElement.lang = lang;
}

// ---------- Navigation & language ----------
function go(v) {
  view = v;
  render();
  scrollTo(0, 0);
}

// Redraw whichever screen is showing (login screen or the app)
function refreshUI() {
  if (profile) render(); else paintLogin();
}

function setLang() {
  lang = lang === 'en' ? 'rw' : 'en';
  rememberLang();
  refreshUI();
}

// Used by the settings menu. (Inline handlers can't assign `lang` directly:
// buttons have their own built-in property with that name.)
function chooseLanguage(code) {
  lang = code;
  rememberLang();
  render();
  menu();
}

// ---------- Bottom sheet & toast ----------
function openSheet(html) {
  $('#sh').innerHTML = html;
  $('#ov').classList.add('on');
}

function closeSh() {
  $('#ov').classList.remove('on');
}

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.style.display = 'block';
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2600);
}

// Run a database change, reload everything from the database, redraw.
// The `busy` flag ignores double taps while a save is in progress.
let busy = false;

async function run(action, message) {
  if (busy) return;
  busy = true;
  try {
    await action();
    await loadAll();
    closeSh();
    render();
    if (message) toast(message);
  } catch (e) {
    toast(t('saveError') + (e.message || ''));
  } finally {
    busy = false;
  }
}

// Small form helpers
const field = (label, input) => `<label>${label}${input}</label>`;
const val = id => $('#' + id).value.trim();
const num = id => +$('#' + id).value || 0;

const formButtons = saveAction => `
  <div class="seg" style="margin-top:16px">
    <button onclick="closeSh()">${t('cancel')}</button>
    <button class="on" onclick="${saveAction}">${t('save')}</button>
  </div>`;

const propertyOptions = (withGeneral, selected = '') =>
  (withGeneral ? `<option value="" ${selected === '' ? 'selected' : ''}>${t('general')}</option>` : '') +
  properties.map(p => `<option value="${p.name}" ${p.name === selected ? 'selected' : ''}>${p.name}</option>`).join('');

// Category dropdown, grouped: Taxes / Other costs
function categoryOptions(selected) {
  const group = (label, list) => `<optgroup label="${label}">${list.map(c =>
    `<option value="${c}" ${c === selected ? 'selected' : ''}>${esc(categoryName(c))}</option>`).join('')}</optgroup>`;
  const known = TAX_CATEGORIES.concat(OTHER_CATEGORIES).includes(selected);

  return `<option value="" disabled ${known ? '' : 'selected'}>${t('chooseCategory')}</option>` +
    group(t('taxes'), TAX_CATEGORIES) + group(t('otherCosts'), OTHER_CATEGORIES);
}

// ---------- Account menu (who is logged in, language, log out) ----------
function menu() {
  openSheet(`
    <h3>${esc(profile.name)}</h3>
    <div class="mute" style="margin-bottom:6px">${role === 'mgt' ? t('mgt') : t('ben')}</div>

    <h3 style="margin-top:18px">${t('lang')}</h3>
    <div class="seg">
      <button class="${lang === 'en' ? 'on' : ''}" onclick="chooseLanguage('en')">English</button>
      <button class="${lang === 'rw' ? 'on' : ''}" onclick="chooseLanguage('rw')">Kinyarwanda</button>
    </div>

    <button class="btn" style="width:100%;margin-top:20px" onclick="signOut()">${t('logout')}</button>
    <button class="btn ghost" style="width:100%;margin-top:8px" onclick="closeSh()">OK</button>`);
}

// ---------- Management menu ----------
function openManageMenu() {
  // "Reset a password" is only for the one admin (see PASSWORD_ADMIN_NO in config.js)
  const canReset = profile && profile.beneficiary_no === PASSWORD_ADMIN_NO;

  openSheet(`
    <h3>${t('manage')}</h3>
    <button class="opt" onclick="openRecordRent()">${t('rec_rent')}</button>
    <button class="opt" onclick="openRecordExpense()">${t('rec_exp')}</button>
    <button class="opt" style="background:var(--btn);color:#fff" onclick="openNewDistribution()">${t('new_dist')}</button>
    <button class="opt" onclick="openReport()">${t('report')}</button>
    ${canReset ? `<button class="opt" onclick="openResetPassword()">${t('resetPw')}</button>` : ''}`);
}

// ---------- Record income / expense (the same form is used to edit) ----------
// rec = the existing record when editing, otherwise null
function recordSheet(type, rec) {
  const isRent = type === 'rent';
  const needsReason = rec && !isFresh(rec);   // after the free 30-minute window a reason is required

  openSheet(`
    <h3>${isRent ? t('rec_rent') : t('rec_exp')}${rec ? ' · ' + t('edit') : ''}</h3>
    ${field(t('property'), `<select id="f-prop">${propertyOptions(!isRent, rec ? rec.property : '')}</select>`)}
    ${field(t('amount'), `<input id="f-amt" type="number" inputmode="numeric" value="${rec ? rec.amount : ''}">`)}
    ${field(t('date'), `<input id="f-date" type="date" value="${rec ? rec.date : todayISO()}">`)}
    ${isRent
      ? field(t('note'), `<input id="f-note" value="${rec ? esc(rec.note) : ''}">`)
      : field(t('category'), `<select id="f-cat">${categoryOptions(rec ? rec.category : '')}</select>`) +
        field(t('desc'), `<input id="f-desc" value="${rec ? esc(rec.desc) : ''}">`)}
    ${needsReason ? field(t('reasonLabel'), '<input id="f-reason" autocomplete="off">') : ''}
    ${formButtons(`saveRecord('${type}'${rec ? `,'${rec.id}'` : ''})`)}`);
}

const openRecordRent = () => recordSheet('rent', null);
const openRecordExpense = () => recordSheet('expense', null);

function openEdit(type, id) {
  recordSheet(type, (type === 'rent' ? rents : expenses).find(r => r.id === id));
}

function saveRecord(type, id) {
  const isRent = type === 'rent';
  const amount = num('f-amt');
  if (amount <= 0) return toast(t('needAmount'));

  const fields = {
    date: val('f-date') || todayISO(),
    property: $('#f-prop').value,
    amount
  };
  if (isRent) {
    fields.note = val('f-note');
  } else {
    fields.category = $('#f-cat').value;
    fields.descr = val('f-desc');
    if (!fields.category) return toast(t('chooseCategory'));
  }

  // Editing an existing record
  if (id) {
    const rec = (isRent ? rents : expenses).find(r => r.id === id);
    const reason = isFresh(rec) ? '' : val('f-reason');
    if (!isFresh(rec) && !reason) return toast(t('needReason'));
    return run(() => api.updateRecord(type, id, fields, reason), t('saved'));
  }

  // New record: one confirmation first, so typos are caught before saving
  const where = fields.property || t('general');
  if (!confirm(`${t('saveAsk')}\n${formatMoney(amount)} · ${where} · ${formatDate(fields.date)}`)) return;

  run(() => isRent ? api.addRent(fields) : api.addExpense(fields), t('saved'));
}

// ---------- New distribution ----------
function openNewDistribution() {
  openSheet(`
    <h3>${t('new_dist')}</h3>
    ${field(t('total'), '<input id="da" type="number" inputmode="numeric" oninput="previewDistribution()">')}
    ${field(t('date'), `<input id="dd" type="date" value="${todayISO()}">`)}
    ${field(t('desc'), '<input id="dx">')}
    <div class="card" id="pv" style="margin-bottom:14px"></div>
    <div class="seg">
      <button onclick="closeSh()">${t('cancel')}</button>
      <button class="on" onclick="createDistribution()">${t('create')}</button>
    </div>`);
  previewDistribution();
}

// Live preview: money available, amount per person, and a warning if it is too much
function previewDistribution() {
  const amount = +$('#da').value || 0;
  const available = availableToDistribute();

  $('#pv').innerHTML =
    `<div class="mute" style="font-size:14px">${t('avail')}: ${formatMoney(available)}</div>` +
    (amount
      ? `<div style="margin-top:6px"><b>${t('each')}: ${formatMoney(Math.floor(amount / BENEFICIARY_COUNT))}</b></div>` +
        (amount > available ? `<div style="margin-top:6px">${chip('red', t('warn'))}</div>` : '')
      : '');
}

function createDistribution() {
  const amount = +$('#da').value;
  if (!amount || amount <= 0) return toast(t('needAmount'));
  if (!Number.isInteger(amount)) return toast(t('needWhole'));
  if (amount > availableToDistribute()) return toast(t('warn'));

  view = 'money';
  run(() => api.createDistribution({
    date: $('#dd').value || todayISO(),
    total: amount,
    desc: $('#dx').value.trim() || t('new_dist')
  }), t('made'));
}

// ---------- Reset a password ----------
// Passwords are stored scrambled, so nobody can read them back. A manager sets a new one
// and tells the person.
function openResetPassword() {
  const options = NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join('');

  openSheet(`
    <h3>${t('resetPw')}</h3>
    ${field(t('pwFor'), `<select id="f-who">${options}</select>`)}
    ${field(t('pwNew'), `<input id="f-pw" value="${randomPassword()}" autocomplete="off">`)}
    ${formButtons('savePassword()')}`);
}

function savePassword() {
  const password = $('#f-pw').value.trim();
  if (password.length < 6) return toast(t('pwShort'));

  run(() => api.resetPassword(+$('#f-who').value, password), t('pwReset'));
}

// ---------- Payment actions ----------
function toggleSent(di, i) {
  const d = distributions[di];
  run(() => api.setSent(d.id, i, !d.sent[i]));
}

function confirmReceipt(di) {
  run(() => api.confirmPayment(distributions[di].id), t('okc'));
}

// ---------- Delete (free window), void, and history ----------
// Inside the 30-minute window the person who recorded it can delete it: it is simply gone.
function deleteRecord(type, id) {
  if (!confirm(t('confirmDel'))) return;
  run(() => api.remove(type, id), t('deleted'));
}

// After the window a record is never deleted. It is voided with a reason: it stays visible, greyed out,
// and is left out of the totals.
function openVoid(type, id) {
  openSheet(`
    <h3>${t('voidTitle')}</h3>
    <p class="mute">${t('voidHelp')}</p>
    ${field(t('reasonLabel'), '<input id="f-reason" autocomplete="off">')}
    <div class="seg" style="margin-top:16px">
      <button onclick="closeSh()">${t('cancel')}</button>
      <button class="on" onclick="saveVoid('${type}','${id}')">${t('void')}</button>
    </div>`);
}

function saveVoid(type, id) {
  const reason = val('f-reason');
  if (!reason) return toast(t('needReason'));
  run(() => api.voidRecord(type, id, reason), t('voidedDone'));
}

// "Before → after" lines for the fields that changed in one correction
function changedFields(before, after) {
  const fields = [['date', 'date'], ['property', 'property'], ['amount', 'amount'],
                  ['note', 'note'], ['descr', 'desc'], ['category', 'category']];
  const show = (key, v) => key === 'amount' ? formatMoney(Number(v))
                         : key === 'date' ? formatDate(v)
                         : key === 'category' ? esc(categoryName(v)) : esc(v) || '—';

  return fields
    .filter(([key]) => (before[key] ?? '') !== (after[key] ?? ''))
    .map(([key, label]) => `${t(label)}: ${show(key, before[key] ?? '')} → ${show(key, after[key] ?? '')}`)
    .join('<br>');
}

// Tap "Corrected" on a record to see what it said before, who changed it and why
async function showHistory(type, id) {
  try {
    const rows = await api.history(type, id);
    const lines = rows.map(a => `
      <div class="row">
        <div>
          <div class="t">${a.action === 'void' ? t('voided') : t('corrected')} · ${formatDate(a.at.slice(0, 10))}${people[a.actor] ? ' · ' + esc(people[a.actor]) : ''}</div>
          ${a.action === 'void' ? '' : `<div class="s">${changedFields(a.old_data, a.new_data)}</div>`}
          <div class="s">${t('reasonLabel')}: ${esc(a.reason)}</div>
        </div>
      </div>`).join('');

    openSheet(`
      <h3>${t('historyTitle')}</h3>
      ${lines || emptyNote()}
      <button class="btn ghost" style="width:100%;margin-top:12px" onclick="closeSh()">OK</button>`);
  } catch (e) {
    toast(t('saveError') + (e.message || ''));
  }
}

// ---------- Start ----------
startApp();
