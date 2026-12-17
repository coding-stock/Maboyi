/* Page views. Each function returns an HTML string for the main area. */

const emptyNote = () => `<div class="empty">${t('nothing')}</div>`;

// ---------- Overview helpers ----------
function propertyCard(p) {
  const s = propertyStatus(p);
  const statusChip = s.state === 'ok' ? chip('ok', t('paid'))
                   : s.state === 'late' ? chip('red', t('late'))
                   : chip('mut', t('noPay'));

  const dates = [
    s.last ? `${t('last')}: ${formatDate(s.last)}` : '',
    s.next ? `${t('next')}: ${formatDate(s.next)}` : ''
  ].filter(Boolean).join('<br>');

  return `
    <div class="card prop">
      <div class="ph">
        <span>Image placeholder</span>
        <div class="glass" style="position:absolute;left:10px;bottom:10px">${p.name}</div>
      </div>
      <div class="in">
        <div class="t">${esc(p.tenant) || '—'}</div>
        <div class="s mute">${formatMoney(p.amount)} · ${t(p.freq)}</div>
        <div style="margin:8px 0">${statusChip}</div>
        <div class="s mute" style="font-size:14px">${dates}</div>
      </div>
    </div>`;
}

function summaryTile([labelKey, targetView, amount]) {
  return `
    <button class="card tile" onclick="go('${targetView}')">
      <small>${t(labelKey)}</small>
      <span class="num">${formatMoney(amount)}</span>
    </button>`;
}

// Tax backlog diagram: one bar, green = paid, grey = left
function taxCard() {
  if (taxTarget <= 0) {
    return `
      <div class="card">
        <div class="t">${t('taxTitle')}</div>
        <div class="empty" style="padding:6px 0 0">${t('taxNotSet')}</div>
      </div>`;
  }

  const pct = taxPercent();
  return `
    <div class="card">
      <div class="row" style="padding:0;border:0">
        <div class="t">${t('taxTitle')}</div>
        <div class="amt">${Math.round(pct)}%</div>
      </div>
      <div class="taxbar" role="img" aria-label="${Math.round(pct)}%">
        <i style="width:${pct}%"></i>
      </div>
      <div class="taxkey">
        <span><b class="dot paid"></b>${t('taxPaid')}<br><strong>${formatMoney(taxPaid())}</strong></span>
        <span style="text-align:right"><b class="dot left"></b>${t('taxLeft')}<br><strong>${formatMoney(taxLeft())}</strong></span>
      </div>
    </div>`;
}

// ---------- Money helpers ----------
function distributionCard(d, isOpen) {
  const di = distributions.indexOf(d);
  const progressChip = d.voided ? chip('mut', t('voided'))
                     : confirmedCount(d) === BENEFICIARY_COUNT ? chip('ok', '17/17')
                     : chip('amb', sentCount(d) + '/17');

  return `
    <details class="d card${d.voided ? ' void' : ''}" ${isOpen && !d.voided ? 'open' : ''}>
      <summary>
        <div class="row" style="border:0;padding:0">
          <div>
            <div class="t">${esc(d.desc)}</div>
            <div class="s">${formatDate(d.date)} · ${formatMoney(d.total)} · ${formatMoney(d.per)} ${lang === 'en' ? 'each' : ''}</div>
            ${d.voided ? `<div class="s">${esc(d.voidReason)}</div>` : ''}
          </div>
          <div>${progressChip}</div>
        </div>
      </summary>
      ${checklist(di)}
      <div style="margin-top:10px">${recordButtons('dist', d)}</div>
    </details>`;
}

// One row per category on the Expenses page; "Taxes" opens into the five tax types
function categorySummary() {
  const rows = live(expenses);
  const total = sumAmounts(rows);
  const byCategory = c => sumAmounts(rows.filter(x => x.category === c));
  const line = (label, amount) =>
    `<div class="row"><span>${label}</span><span class="amt">${formatMoney(amount)}</span></div>`;

  const taxTotal = TAX_CATEGORIES.reduce((sum, c) => sum + byCategory(c), 0);
  const otherTotal = OTHER_CATEGORIES.reduce((sum, c) => sum + byCategory(c), 0);
  const unsorted = total - taxTotal - otherTotal;   // old records that don't have one of the current categories

  return `
    <div class="card" style="margin-top:12px">
      <details class="d" style="margin:0">
        <summary>
          <div class="row" style="padding-top:0">
            <span class="t">▸ ${t('taxes')}</span><span class="amt">${formatMoney(taxTotal)}</span>
          </div>
        </summary>
        <div style="padding-left:14px">${TAX_CATEGORIES.map(c => line(esc(categoryName(c)), byCategory(c))).join('')}</div>
      </details>
      ${OTHER_CATEGORIES.map(c => line(esc(categoryName(c)), byCategory(c))).join('')}
      ${unsorted > 0 ? line(t('unsorted'), unsorted) : ''}
    </div>`;
}

// ---------- Views ----------
const VIEWS = {

  overview() {
    // What I have received / what waits for my confirmation (everyone is a beneficiary)
    const mine = live(distributions);
    const myReceived = mine.reduce((a, d) => a + (d.sent[myIndex] ? d.amounts[myIndex] : 0), 0);
    const myWaiting = mine.reduce(
      (a, d) => a + (d.sent[myIndex] && !d.conf[myIndex] ? d.amounts[myIndex] : 0), 0);

    const bank = bankBalance();

    const tiles = [
      ['rent',  'money',    sumAmounts(live(rents))],
      ['spent', 'expenses', sumAmounts(live(expenses))],
      ['dist',  'money',    totalSent()]
    ];

    const recent = getEvents().slice(0, 5);

    return `
      <div class="hero">
        <small>${t('share')}</small>
        <div class="big">${formatMoney(myReceived)}</div>
        <small>${t('received')}${myWaiting ? ` · ${formatMoney(myWaiting)} ${t('waiting').toLowerCase()}` : ''}</small>
      </div>

      <div class="card bankcard" style="margin-top:12px">
        <small class="mute">${t('bank')}</small>
        <div class="big">${formatMoney(bank)}</div>
        <small aria-hidden="true">&nbsp;</small>
      </div>

      <div class="grid g2 g3 tiles3" style="margin-top:12px">
        ${tiles.map(summaryTile).join('')}
      </div>

      <h2>${t('taxTitle')}</h2>
      ${taxCard()}

      <h2>${t('recent')}</h2>
      <div class="card">
        ${recent.length ? recent.map(eventRow).join('') : emptyNote()}
        ${recent.length ? `<button class="btn ghost sm" style="margin-top:10px" onclick="go('history')">${t('all')}</button>` : ''}
      </div>

      <h2>${t('props')}</h2>
      <div class="grid g3">${properties.map(propertyCard).join('')}</div>`;
  },

  money() {
    const last = distributions.length - 1;
    const distributionCards = distributions
      .map((d, i) => distributionCard(d, i === last))
      .reverse()
      .join('');

    const rentRows = newestFirst(rents)
      .map(r => eventRow(rentEvent(r, true)))
      .join('');

    return `
      <h2 style="margin-top:6px">${t('dists')}</h2>
      <div class="card" style="margin-bottom:12px">
        <div class="row">
          <span>${t('pendingPay')}</span>
          <span class="amt">${formatMoney(totalPending())}</span>
        </div>
      </div>
      ${distributionCards || `<div class="card">${emptyNote()}</div>`}

      <h2>${t('rents')}</h2>
      <div class="card">${rentRows || emptyNote()}</div>`;
  },

  expenses() {
    const expenseRows = newestFirst(expenses).map(x => `
      <div class="row${x.voided ? ' void' : ''}">
        <div>
          <div class="t">${esc(x.desc) || esc(categoryName(x.category))}</div>
          <div class="s">${formatDate(x.date)} · ${esc(x.property) || t('general')} · ${esc(categoryName(x.category))}</div>
          ${recordTags('expense', x)}
        </div>
        <div class="act">
          <div class="amt">${formatMoney(x.amount)}</div>
          ${recordButtons('expense', x)}
        </div>
      </div>`).join('');

    return `
      ${taxCard()}
      <div class="card" style="margin-top:12px">
        <small class="mute">${t('spent')}</small>
        <div class="big">${formatMoney(sumAmounts(live(expenses)))}</div>
      </div>
      ${categorySummary()}
      <div class="card" style="margin-top:12px">${expenseRows || emptyNote()}</div>`;
  },

  history() {
    const events = getEvents();
    return `
      <div class="card" style="margin-top:6px">
        ${events.length ? events.map(eventRow).join('') : emptyNote()}
      </div>`;
  }
};
