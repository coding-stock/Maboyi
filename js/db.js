/* Database layer (Supabase): loading everything into the in-memory arrays
   from data.js, and every write the app can make. */

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let profile = null;   // the logged-in person: { id, name, role, beneficiary_no }

// ---------- Loading ----------
// Replace the contents of an array without changing the array itself
const fill = (list, items) => { list.length = 0; list.push(...items); };

async function loadAll() {
  const results = await Promise.all([
    sb.from('rents').select('*').order('created_at'),
    sb.from('expenses').select('*').order('created_at'),
    sb.from('reserves').select('*').order('created_at'),
    sb.from('distributions').select('*').order('date').order('created_at'),
    sb.from('distribution_payments').select('*'),
    sb.from('app_settings').select('tax_target').eq('id', 1).single()
  ]);

  const failed = results.find(r => r.error);
  if (failed) throw failed.error;

  const [rentRows, expenseRows, reserveRows, distRows, paymentRows, settings] = results.map(r => r.data);

  fill(rents, rentRows.map(r => ({
    id: r.id, date: r.date, property: r.property, amount: Number(r.amount), note: r.note,
    createdAt: r.created_at
  })));

  fill(expenses, expenseRows.map(x => ({
    id: x.id, date: x.date, property: x.property, amount: Number(x.amount),
    category: x.category, desc: x.descr, isTax: x.is_tax, createdAt: x.created_at
  })));

  fill(reserveHistory, reserveRows.map(r => ({
    id: r.id, date: r.date, total: Number(r.total), note: r.note, createdAt: r.created_at
  })));

  fill(distributions, distRows.map(d => {
    const sent = NAMES.map(() => false);
    const conf = NAMES.map(() => false);
    paymentRows
      .filter(p => p.distribution_id === d.id)
      .forEach(p => { sent[p.beneficiary_no - 1] = p.sent; conf[p.beneficiary_no - 1] = p.confirmed; });

    return {
      id: d.id, date: d.date, total: Number(d.total), desc: d.descr, createdAt: d.created_at,
      per: Number(d.total) / BENEFICIARY_COUNT, sent, conf
    };
  }));

  taxTarget = Number(settings.tax_target) || 0;
}

// ---------- Writing ----------
const check = ({ error }) => { if (error) throw error; };

// Updates and deletes that row-level security blocks don't raise an error, they just
// change 0 rows. Ask for the changed rows back so we can tell the person.
async function changed(query) {
  const { data, error } = await query.select();
  if (error) throw error;
  if (!data.length) throw new Error(t('notAllowed'));
}

const RECORD_TABLES = { rent: 'rents', expense: 'expenses', reserve: 'reserves', dist: 'distributions' };

const api = {
  async addRent(r) {
    check(await sb.from('rents').insert(r));
  },

  async addExpense(x) {
    check(await sb.from('expenses').insert({
      date: x.date, property: x.property, amount: x.amount,
      category: x.category, descr: x.desc, is_tax: x.isTax
    }));
  },

  async addReserve(r) {
    check(await sb.from('reserves').insert(r));
  },

  async setTaxTarget(total) {
    await changed(sb.from('app_settings').update({ tax_target: total }).eq('id', 1));
  },

  // The database adds the 17 payment rows by itself
  async createDistribution(d) {
    check(await sb.from('distributions').insert({ date: d.date, total: d.total, descr: d.desc }));
  },

  // `index` is the person's position in NAMES (0..16); the database number is index + 1
  async setSent(distributionId, index, sent) {
    await changed(
      sb.from('distribution_payments').update({ sent })
        .eq('distribution_id', distributionId)
        .eq('beneficiary_no', index + 1)
    );
  },

  async confirmPayment(distributionId) {
    check(await sb.rpc('confirm_payment', { p_distribution: distributionId }));
  },

  async resetPassword(index, password) {
    check(await sb.rpc('reset_password', { p_no: index + 1, p_password: password }));
  },

  async remove(type, id) {
    await changed(sb.from(RECORD_TABLES[type]).delete().eq('id', id));
  },

  async eraseAll() {
    for (const table of Object.values(RECORD_TABLES)) {
      check(await sb.from(table).delete().not('id', 'is', null));
    }
    await changed(sb.from('app_settings').update({ tax_target: 0 }).eq('id', 1));
  }
};
