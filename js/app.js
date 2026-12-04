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

const propertyOptions = withGeneral =>
  (withGeneral ? `<option value="">${t('general')}</option>` : '') +
  properties.map(p => `<option value="${p.name}">${p.name}</option>`).join('');

// ---------- Account menu (who is logged in, language, log out) ----------
function menu() {
  openSheet(`
    <h3>${profile.name}</h3>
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
  openSheet(`
    <h3>${t('manage')}</h3>
    <button class="opt" onclick="openRecordRent()">${t('rec_rent')}</button>
    <button class="opt" onclick="openRecordExpense()">${t('rec_exp')}</button>
    <button class="opt" onclick="openSetReserve()">${t('man_res')}</button>
    <button class="opt" onclick="openSetTax()">${t('taxSet')}</button>
    <button class="opt" style="background:var(--btn);color:#fff" onclick="openNewDistribution()">${t('new_dist')}</button>
    <button class="opt" onclick="openReport()">${t('report')}</button>
    <button class="opt" onclick="openResetPassword()">${t('resetPw')}</button>
    <button class="opt danger" onclick="resetEverything()">${t('resetAll')}</button>`);
}

// ---------- Record rent ----------
function openRecordRent() {
  openSheet(`
    <h3>${t('rec_rent')}</h3>
    ${field(t('property'), `<select id="f-prop">${propertyOptions(false)}</select>`)}
    ${field(t('amount'), '<input id="f-amt" type="number" inputmode="numeric">')}
    ${field(t('date'), `<input id="f-date" type="date" value="${todayISO()}">`)}
    ${field(t('note'), '<input id="f-note">')}
    ${formButtons('saveRent()')}`);
}

function saveRent() {
  const amount = num('f-amt');
  if (amount <= 0) return toast(t('needAmount'));

  run(() => api.addRent({
    date: val('f-date') || todayISO(),
    property: $('#f-prop').value,
    amount,
    note: val('f-note')
  }), t('saved'));
}

// ---------- Record expense ----------
function openRecordExpense() {
  openSheet(`
    <h3>${t('rec_exp')}</h3>
    ${field(t('property'), `<select id="f-prop">${propertyOptions(true)}</select>`)}
    ${field(t('amount'), '<input id="f-amt" type="number" inputmode="numeric">')}
    ${field(t('date'), `<input id="f-date" type="date" value="${todayISO()}">`)}
    ${field(t('category'), `<input id="f-cat" list="cats" placeholder="Repairs">
      <datalist id="cats">
        <option value="Repairs"><option value="Maintenance"><option value="Property tax">
        <option value="Legal"><option value="Renovation"><option value="Other">
      </datalist>`)}
    ${field(t('desc'), '<input id="f-desc">')}
    <label style="display:flex;gap:10px;align-items:center">
      <input id="f-tax" type="checkbox" style="width:auto;margin:0"> ${t('taxCheck')}
    </label>
    ${formButtons('saveExpense()')}`);
}

function saveExpense() {
  const amount = num('f-amt');
  if (amount <= 0) return toast(t('needAmount'));
  const isTax = $('#f-tax').checked;

  run(() => api.addExpense({
    date: val('f-date') || todayISO(),
    property: $('#f-prop').value,
    amount,
    category: val('f-cat') || (isTax ? 'Tax' : 'Other'),
    desc: val('f-desc'),
    isTax
  }), t('saved'));
}

// ---------- Set reserve ----------
function openSetReserve() {
  openSheet(`
    <h3>${t('man_res')}</h3>
    <div class="mute" style="font-size:14px">${t('reserveNow')}: ${formatMoney(currentReserve())}</div>
    ${field(t('reserveNew'), `<input id="f-amt" type="number" inputmode="numeric" value="${currentReserve() || ''}">`)}
    ${field(t('date'), `<input id="f-date" type="date" value="${todayISO()}">`)}
    ${field(t('note'), '<input id="f-note">')}
    ${formButtons('saveReserve()')}`);
}

function saveReserve() {
  const total = num('f-amt');
  if (total < 0) return toast(t('needAmount'));
  // The reserve can't be more than the money that isn't already promised to beneficiaries
  if (total > bankBalance() - totalPending()) return toast(t('reserveWarn'));

  run(() => api.addReserve({ date: val('f-date') || todayISO(), total, note: val('f-note') }), t('saved'));
}

// ---------- Set tax backlog ----------
function openSetTax() {
  openSheet(`
    <h3>${t('taxSet')}</h3>
    <div class="mute" style="font-size:14px">${t('taxPaid')}: ${formatMoney(taxPaid())}</div>
    ${field(t('taxTotal'), `<input id="f-amt" type="number" inputmode="numeric" value="${taxTarget || ''}">`)}
    ${formButtons('saveTax()')}`);
}

function saveTax() {
  const total = num('f-amt');
  if (total < 0) return toast(t('needAmount'));
  run(() => api.setTaxTarget(total), t('saved'));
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
      ? `<div style="margin-top:6px"><b>${t('each')}: ${formatMoney(amount / BENEFICIARY_COUNT)}</b></div>` +
        (amount > available ? `<div style="margin-top:6px">${chip('red', t('warn'))}</div>` : '')
      : '');
}

function createDistribution() {
  const amount = +$('#da').value;
  if (!amount || amount <= 0) return toast(t('needAmount'));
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

// ---------- Deleting records ----------
function deleteRecord(type, id) {
  if (!confirm(t('confirmDel'))) return;
  run(() => api.remove(type, id), t('deleted'));
}

function resetEverything() {
  if (prompt(t('resetConfirm')) !== 'ERASE') return;
  view = 'overview';
  run(() => api.eraseAll(), t('resetDone'));
}

// ---------- Start ----------
startApp();
