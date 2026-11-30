/* App data and state. Everything starts empty (balance 0).
   Records are added by Management and saved in this browser (localStorage). */

// The 17 beneficiaries who share each distribution
const NAMES = [
  'Saadi', 'Amuran', 'Farida', 'Ndemeye', 'Abdul', 'Anura', 'Muhammad',
  'Azah', 'Dadine', 'Dani', 'Papina', 'Afuwa', 'Seleman', 'John',
  'Sharmillah', 'Sulaiman', 'Ali'
];
const BENEFICIARY_COUNT = NAMES.length; // 17
const ME_INDEX = 4; // which beneficiary the "Beneficiary" view shows ("Abdul")

/* Records (empty at the start, except the fixed properties below)
   rent:         { id, date, property, amount, note }
   expense:      { id, date, property, amount, category, desc, isTax }   property '' = general; isTax = counts toward the tax backlog
   reserve:      { id, date, total, note }                        total = reserve after the change
   distribution: { id, date, total, desc, per, sent[], conf[] }   one entry per beneficiary */

// The three properties are fixed (managers cannot add or remove them).
// To change a tenant, rent amount or frequency, edit it here. months: 1 = monthly, 4 = every trimester, 12 = yearly
const properties = [
  { id: 'kimironko', name: 'Kimironko', tenant: 'St. Gabriel School', amount: 6500000, months: 4 },
  { id: 'downtown',  name: 'Downtown',  tenant: 'Kigali Leading',     amount: 4500000, months: 4 },
  { id: 'mtn-tower', name: 'MTN Tower', tenant: 'MTN',                amount: 7000000, months: 12 }
];

const rents = [];
const expenses = [];
const reserveHistory = [];
const distributions = [];

// Total tax backlog to clear (set by Management). Tax paid = expenses marked as tax payments.
let taxTarget = 0;

// App state
let lang = 'en';       // 'en' | 'rw'
let role = 'ben';      // 'ben' (beneficiary) | 'mgt' (management)
let view = 'overview'; // 'overview' | 'money' | 'expenses' | 'history'

// ---------- Saving & loading (browser storage) ----------
const STORAGE_KEY = 'maboyi-data-v1';

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      rents, expenses, reserveHistory, distributions, taxTarget, lang, role
    }));
  } catch (e) { /* storage unavailable: app still works, just won't persist */ }
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved) return;
    const lists = { rents, expenses, reserveHistory, distributions };
    Object.keys(lists).forEach(key => lists[key].push(...(saved[key] || [])));
    taxTarget = saved.taxTarget || 0;
    lang = saved.lang || lang;
    role = saved.role || role;
  } catch (e) { /* ignore corrupted data */ }
}

function eraseAllData() {
  [rents, expenses, reserveHistory, distributions].forEach(list => { list.length = 0; });
  taxTarget = 0;
}

// Create a distribution record: nobody is marked sent or confirmed yet
function makeDistribution(date, total, desc) {
  return {
    id: uid(),
    date,
    total,
    desc,
    per: total / BENEFICIARY_COUNT,
    sent: NAMES.map(() => false),
    conf: NAMES.map(() => false)
  };
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

loadData();
