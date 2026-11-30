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
  $('#avb').textContent = role === 'mgt' ? 'AD' : 'ME';

  // The floating "Manage" button exists only in the management view
  $('#fab').innerHTML = role === 'mgt'
    ? `<button class="btn fab" onclick="openManageMenu()">＋ ${t('manage')}</button>`
    : '';

  $('#main').innerHTML = VIEWS[view]();
  document.documentElement.lang = lang;
  saveData();
}

// ---------- Navigation & language ----------
function go(v) {
  view = v;
  render();
  scrollTo(0, 0);
}

function setLang() {
  lang = lang === 'en' ? 'rw' : 'en';
  render();
}

// Used by the settings menu. (Inline handlers can't assign `lang` / `role` directly:
// buttons have their own built-in properties with those names.)
function chooseLanguage(code) {
  lang = code;
  render();
  menu();
}

function chooseRole(newRole) {
  role = newRole;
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

// Small form helpers
const field = (label, input) => `<label>${label}${input}</label>`;
const val = id => $('#' + id).value.trim();
const num = id => +$('#' + id).value || 0;

const formButtons = saveAction => `
  <div class="seg" style="margin-top:16px">
    <button onclick="closeSh()">${t('cancel')}</button>
    <button class="on" onclick="${saveAction}">${t('save')}</button>
  </div>`;

const propertyOptions = (withGeneral) =>
  (withGeneral ? `<option value="">${t('general')}</option>` : '') +
  properties.map(p => `<option value="${p.name.replace(/"/g, '&quot;')}">${p.name}</option>`).join('');

// ---------- Settings menu (language + view) ----------
function menu() {
  openSheet(`
    <h3>${t('lang')}</h3>
    <div class="seg">
      <button class="${lang === 'en' ? 'on' : ''}" onclick="chooseLanguage('en')">English</button>
      <button class="${lang === 'rw' ? 'on' : ''}" onclick="chooseLanguage('rw')">Kinyarwanda</button>
    </div>

    <h3 style="margin-top:20px">${t('role')}</h3>
    <div class="seg">
      <button class="${role === 'ben' ? 'on' : ''}" onclick="chooseRole('ben')">${t('ben')}</button>
      <button class="${role === 'mgt' ? 'on' : ''}" onclick="chooseRole('mgt')">${t('mgt')}</button>
    </div>

    <button class="btn" style="width:100%;margin-top:20px" onclick="closeSh()">OK</button>`);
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
    <button class="opt danger" onclick="resetEverything()">${t('resetAll')}</button>`);
}

// Close the sheet, redraw, show a message
function done(message) {
  closeSh();
  render();
  toast(message);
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

  rents.push({
    id: uid(),
    date: val('f-date') || todayISO(),
    property: $('#f-prop').value,
    amount,
    note: val('f-note')
  });
  done(t('saved'));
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

  expenses.push({
    id: uid(),
    date: val('f-date') || todayISO(),
    property: $('#f-prop').value,
    amount,
    category: val('f-cat') || (isTax ? 'Tax' : 'Other'),
    desc: val('f-desc'),
    isTax
  });
  done(t('saved'));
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

  reserveHistory.push({ id: uid(), date: val('f-date') || todayISO(), total, note: val('f-note') });
  done(t('saved'));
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
  taxTarget = total;
  done(t('saved'));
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

  distributions.push(makeDistribution(
    $('#dd').value || todayISO(),
    amount,
    $('#dx').value.trim() || t('new_dist')
  ));

  view = 'money';
  done(t('made'));
}

// ---------- Payment actions ----------
function toggleSent(di, i) {
  distributions[di].sent[i] = !distributions[di].sent[i];
  render();
}

function confirmReceipt(di) {
  distributions[di].conf[ME_INDEX] = true;
  render();
  toast(t('okc'));
}

// ---------- Deleting records ----------
const RECORD_LISTS = {
  rent: rents,
  expense: expenses,
  reserve: reserveHistory,
  dist: distributions
};

function deleteRecord(type, id) {
  const list = RECORD_LISTS[type];
  const index = list.findIndex(r => r.id === id);
  if (index < 0 || !confirm(t('confirmDel'))) return;

  list.splice(index, 1);
  render();
  toast(t('deleted'));
}

function resetEverything() {
  if (!confirm(t('resetConfirm'))) return;
  eraseAllData();
  view = 'overview';
  done(t('resetDone'));
}

// ---------- Start ----------
render();
