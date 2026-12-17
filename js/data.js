/* App data and state.
   Records live in the Supabase database. The arrays below are the in-memory copy
   that db.js fills after login, and that the views read from. */

// The 17 beneficiaries who share each distribution.
// The beneficiary number in the database is the position here + 1 (Saadi = 1 … Ali = 17).
// Keep exactly 17 names and don't reorder them once people have signed up.
const NAMES = [
  'Saadi', 'Amuran', 'Farida', 'Ndemeye', 'Abdul', 'Anura', 'Muhammad',
  'Azah', 'Dadine', 'Dani', 'Papina', 'Afuwa', 'Seleman', 'John',
  'Sharmillah', 'Sulaiman', 'Ali'
];
const BENEFICIARY_COUNT = NAMES.length; // 17

// The three properties are fixed (managers cannot add or remove them).
// To change a tenant, rent amount or payment months, edit it here.
//   freq:      label on the card: 'fMonthly' | 'fTrim' | 'fYear'
//   dueMonths: months (1 = January … 12 = December) in which a payment is expected. Rent usually comes late in
//              that month. A property shows "Late" only after one more month has passed with no payment.
//   months:    for a property without fixed months: how many months between payments (same one-month grace)
const properties = [
  { id: 'kimironko', name: 'Kimironko', tenant: 'St. Gabriel School', amount: 6000000, freq: 'fTrim', dueMonths: [1, 4, 9] },
  { id: 'downtown',  name: 'Downtown',  tenant: 'Kigali Leading',     amount: 4500000, freq: 'fTrim', dueMonths: [1, 4, 9] },
  { id: 'mtn-tower', name: 'MTN Tower', tenant: 'MTN',                amount: 7000000, freq: 'fYear', months: 12 }
];

/* Records (loaded from the database)
   rent:         { id, date, property, amount, note, ...flags }
   expense:      { id, date, property, amount, category, desc, ...flags }   property '' = general
   distribution: { id, date, total, desc, per, amounts[], sent[], conf[], ...flags }   one entry per beneficiary
   flags: createdAt, createdBy, corrected, voided, voidReason
   Voided records stay in the lists (greyed) but are left out of every total. */
const rents = [];
const expenses = [];
const distributions = [];

// Total tax debt to clear (edited by hand in Supabase, table app_settings). Paid = expenses in the "Debt tax" category.
let taxTarget = 0;

// App state
let lang = loadLang();  // 'en' | 'rw'  (remembered in this browser)
let role = 'ben';       // 'ben' | 'mgt'  (comes from the person's profile in the database)
let myIndex = null;     // the logged-in person's position in NAMES (0..16), set at login
let view = 'overview';  // 'overview' | 'money' | 'expenses' | 'history'

function loadLang() {
  try { return localStorage.getItem('maboyi-lang') || 'en'; } catch (e) { return 'en'; }
}

function rememberLang() {
  try { localStorage.setItem('maboyi-lang', lang); } catch (e) { /* ignore */ }
}

// Names of the people, by account id (for "who changed this")
const people = {};
