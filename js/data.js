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
// To change a tenant, rent amount or frequency, edit it here. months: 1 = monthly, 4 = every trimester, 12 = yearly
const properties = [
  { id: 'kimironko', name: 'Kimironko', tenant: 'St. Gabriel School', amount: 6000000, months: 3 },
  { id: 'downtown',  name: 'Downtown',  tenant: 'Kigali Leading',     amount: 4500000, months: 3 },
  { id: 'mtn-tower', name: 'MTN Tower', tenant: 'MTN',                amount: 7000000, months: 12 }
];

/* Records (loaded from the database)
   rent:         { id, date, property, amount, note }
   expense:      { id, date, property, amount, category, desc, isTax }   property '' = general
   reserve:      { id, date, total, note }                               total = reserve after the change
   distribution: { id, date, total, desc, per, sent[], conf[] }          one entry per beneficiary */
const rents = [];
const expenses = [];
const reserveHistory = [];
const distributions = [];

// Total tax backlog to clear (set by Management). Tax paid = expenses marked as tax payments.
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
