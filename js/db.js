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
    sb.from('distributions').select('*').order('date').order('created_at'),
    sb.from('distribution_payments').select('*'),
    sb.from('app_settings').select('tax_target').eq('id', 1).single(),
    sb.from('profiles').select('id, name')
  ]);

  const failed = results.find(r => r.error);
  if (failed) throw failed.error;

  const [rentRows, expenseRows, distRows, paymentRows, settings, profileRows] = results.map(r => r.data);

  profileRows.forEach(p => { people[p.id] = p.name; });

  // fields every correctable record has
  const flags = r => ({
    createdAt: r.created_at, createdBy: r.created_by,
    corrected: r.corrected, voided: r.voided, voidReason: r.void_reason
  });

  fill(rents, rentRows.map(r => ({
    id: r.id, date: r.date, property: r.property, amount: Number(r.amount), note: r.note,
    ...flags(r)
  })));

  fill(expenses, expenseRows.map(x => ({
    id: x.id, date: x.date, property: x.property, amount: Number(x.amount),
    category: x.category, desc: x.descr, ...flags(x)
  })));

  fill(distributions, distRows.map(d => {
    const sent = NAMES.map(() => false);
    const conf = NAMES.map(() => false);
    const amounts = NAMES.map(() => 0);
    paymentRows
      .filter(p => p.distribution_id === d.id)
      .forEach(p => {
        sent[p.beneficiary_no - 1] = p.sent;
        conf[p.beneficiary_no - 1] = p.confirmed;
        amounts[p.beneficiary_no - 1] = Number(p.amount);   // each person's exact share, stored by the database
      });

    return {
      id: d.id, date: d.date, total: Number(d.total), desc: d.descr, ...flags(d),
      per: Math.floor(Number(d.total) / BENEFICIARY_COUNT), amounts, sent, conf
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

const RECORD_TABLES = { rent: 'rents', expense: 'expenses', dist: 'distributions' };

const api = {
  async addRent(r) {
    check(await sb.from('rents').insert(r));
  },

  // x = { date, property, amount, category, descr }
  async addExpense(x) {
    check(await sb.from('expenses').insert(x));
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

  // Delete: the database only allows it for the person who recorded it, within the first 30 minutes
  async remove(type, id) {
    await changed(sb.from(RECORD_TABLES[type]).delete().eq('id', id));
  },

  // Correct a record. Inside the 30-minute window no reason is needed; after that the database requires one.
  async updateRecord(type, id, fields, reason) {
    const row = reason ? { ...fields, change_reason: reason } : fields;
    await changed(sb.from(RECORD_TABLES[type]).update(row).eq('id', id));
  },

  // "Void" keeps the record visible but leaves it out of the totals. A reason is always required.
  async voidRecord(type, id, reason) {
    await changed(sb.from(RECORD_TABLES[type]).update({ voided: true, change_reason: reason }).eq('id', id));
  },

  // What was corrected or voided on one record (from the audit log), oldest first
  async history(type, id) {
    const { data, error } = await sb.from('audit_log').select('*')
      .eq('table_name', RECORD_TABLES[type]).eq('record_id', id)
      .in('action', ['correct', 'void']).order('at');
    if (error) throw error;
    return data;
  }
};
