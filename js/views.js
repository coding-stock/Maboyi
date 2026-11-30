/* Page views. Each function returns an HTML string for the main area. */

const emptyNote = () => `<div class="empty">${t('nothing')}</div>`;

// ---------- Overview helpers ----------
function propertyCard(p) {
  const s = propertyStatus(p);
  const statusChip = s.state === 'ok' ? chip('ok', t('paid'))
                   : s.state === 'late' ? chip('red', t('late'))
                   : chip('mut', t('noPay'));

  const dates = s.last
    ? `${t('last')}: ${formatDate(s.last)}<br>${t('next')}: ${formatDate(s.next)}`
    : '';

  return `
    <div class="card prop">
      <div class="ph">
        <span>Image placeholder</span>
        <div class="glass" style="position:absolute;left:10px;bottom:10px">${p.name}</div>
      </div>
      <div class="in">
        <div class="t">${p.tenant || '—'}</div>
        <div class="s mute">${formatMoney(p.amount)} · ${t(FREQUENCY_KEYS[p.months])}</div>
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

// One line of the "how the balance works" card
const calcRow = (label, value, sign, strong) => `
  <div class="row ${strong ? 'total' : ''}">
    <span>${label}</span>
    <span class="amt">${sign}${formatMoney(value)}</span>
  </div>`;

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
  const progressChip = confirmedCount(d) === BENEFICIARY_COUNT
    ? chip('ok', '17/17')
    : chip('amb', sentCount(d) + '/17');

  const deleteButton = role === 'mgt' && sentCount(d) === 0
    ? `<button class="btn ghost sm" style="margin-top:10px" onclick="deleteRecord('dist','${d.id}')">${t('del')}</button>`
    : '';

  return `
    <details class="d card" ${isOpen ? 'open' : ''}>
      <summary>
        <div class="row" style="border:0;padding:0">
          <div>
            <div class="t">${d.desc}</div>
            <div class="s">${formatDate(d.date)} · ${formatMoney(d.total)} · ${formatMoney(d.per)} ${lang === 'en' ? 'each' : ''}</div>
          </div>
          <div>${progressChip}</div>
        </div>
      </summary>
      ${checklist(di)}
      ${deleteButton}
    </details>`;
}

// ---------- Views ----------
const VIEWS = {

  overview() {
    // What I have received / what waits for my confirmation (everyone is a beneficiary)
    const myReceived = distributions.reduce((a, d) => a + (d.sent[myIndex] ? d.per : 0), 0);
    const myWaiting = distributions.reduce(
      (a, d) => a + (d.sent[myIndex] && !d.conf[myIndex] ? d.per : 0), 0);

    const bank = bankBalance();
    const reserve = currentReserve();
    const barWidth = bank > 0 ? Math.min(100, reserve / bank * 100) : 0;

    const tiles = [
      ['rent',  'money',    sumAmounts(rents)],
      ['spent', 'expenses', sumAmounts(expenses)],
      ['dist',  'money',    totalSent()],
      ['res',   'money',    reserve]
    ];

    const recent = getEvents().slice(0, 5);

    return `
      <div class="hero">
        <small>${t('share')}</small>
        <div class="big">${formatMoney(myReceived)}</div>
        <small>${t('received')}${myWaiting ? ` · ${formatMoney(myWaiting)} ${t('waiting').toLowerCase()}` : ''}</small>
      </div>

      <div class="card" style="margin-top:12px">
        <small class="mute">${t('bank')}</small>
        <div class="big">${formatMoney(bank)}</div>
        <div class="bar"><i style="width:${barWidth}%"></i></div>
        <div class="mute" style="font-size:14px">
          ${t('reserved')}: ${formatMoney(reserve)} · ${t('free')}: ${formatMoney(bank - reserve)}
        </div>
      </div>

      <div class="grid g2 g4" style="margin-top:12px">
        ${tiles.map(summaryTile).join('')}
      </div>

      <h2>${t('taxTitle')}</h2>
      ${taxCard()}

      <h2>${t('howTitle')}</h2>
      <div class="card">
        ${calcRow(t('rent'), sumAmounts(rents), '+')}
        ${calcRow(t('spent'), sumAmounts(expenses), '−')}
        ${calcRow(t('paidOut'), totalSent(), '−')}
        ${calcRow(t('bank'), bank, '= ', true)}
        ${calcRow(t('reserved'), reserve, '−')}
        ${calcRow(t('promised'), totalPending(), '−')}
        ${calcRow(t('avail'), availableToDistribute(), '= ', true)}
      </div>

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

    const rentRows = rents.slice().reverse()
      .map(r => eventRow(rentEvent(r, true)))
      .join('');

    const reserveRows = reserveHistory.slice().reverse()
      .map(r => eventRow([
        r.date, t('res'), r.note, r.total, 'res',
        r === reserveHistory[reserveHistory.length - 1] ? { type: 'reserve', id: r.id } : null
      ]))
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
      <div class="card">${rentRows || emptyNote()}</div>

      <h2>${t('resh')}</h2>
      <div class="card">${reserveRows || emptyNote()}</div>`;
  },

  expenses() {
    const expenseRows = expenses.slice().reverse().map(x => `
      <div class="row">
        <div>
          <div class="t">${x.desc || x.category}</div>
          <div class="s">${formatDate(x.date)} · ${x.property || t('general')} · ${x.category}</div>
        </div>
        <div class="act">
          <div class="amt">${formatMoney(x.amount)}</div>
          ${role === 'mgt' ? `<button class="btn ghost sm del" onclick="deleteRecord('expense','${x.id}')">${t('del')}</button>` : ''}
        </div>
      </div>`).join('');

    return `
      ${taxCard()}
      <div class="card" style="margin-top:12px">
        <small class="mute">${t('spent')}</small>
        <div class="big">${formatMoney(sumAmounts(expenses))}</div>
      </div>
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
