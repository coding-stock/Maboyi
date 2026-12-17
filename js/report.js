/* Money flow report: management picks a date range and downloads an Excel (.xlsx) file.
   Income = rent received. Expense = recorded expenses (tax payments included).
   Money paid out to beneficiaries (distributions) is not counted as an expense here. */

const EXCELJS_URL = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';

// ---------- Data ----------
// All income and expense lines between two dates (inclusive), oldest first
function reportRows(from, to) {
  const rows = [];

  live(rents).forEach(r => rows.push({
    date: r.date, createdAt: r.createdAt || '',
    type: t('rpRent'), property: r.property, desc: r.note || '',
    income: r.amount, expense: null
  }));

  live(expenses).forEach(x => rows.push({
    date: x.date, createdAt: x.createdAt || '',
    type: x.category || t('rpOther'), property: x.property || t('general'), desc: x.desc || '',
    income: null, expense: x.amount
  }));

  return rows
    .filter(r => r.date >= from && r.date <= to)
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));
}

function reportTotals(rows) {
  const income = rows.reduce((sum, r) => sum + (r.income || 0), 0);
  const expense = rows.reduce((sum, r) => sum + (r.expense || 0), 0);
  return { income, expense, remainder: income - expense };
}

// ---------- Form ----------
function openReport() {
  const today = todayISO();
  openSheet(`
    <h3>${t('report')}</h3>
    ${field(t('rpFrom'), `<input id="r-from" type="date" value="${today.slice(0, 8)}01">`)}
    ${field(t('rpTo'), `<input id="r-to" type="date" value="${today}">`)}
    <div class="seg" style="margin-top:16px">
      <button onclick="closeSh()">${t('cancel')}</button>
      <button class="on" onclick="createReport()">${t('rpMake')}</button>
    </div>`);
}

let reportBusy = false;

async function createReport() {
  if (reportBusy) return;
  const from = $('#r-from').value;
  const to = $('#r-to').value;
  if (!from || !to || from > to) return toast(t('badRange'));

  const rows = reportRows(from, to);
  if (!rows.length) return toast(t('noRecords'));

  reportBusy = true;
  try {
    await ensureExcelJS();
    const buffer = await buildWorkbook(from, to, rows);
    downloadFile(`maboyi-report-${from}_to_${to}.xlsx`, buffer,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    closeSh();
    toast(t('reportDone'));
  } catch (e) {
    console.error(e);
    toast(t('reportError') + (e.message || ''));
  } finally {
    reportBusy = false;
  }
}

// ---------- Excel file ----------
// The Excel library is only downloaded when a report is created
function ensureExcelJS() {
  if (window.ExcelJS) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = EXCELJS_URL;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load the Excel library. Check your connection.'));
    document.head.appendChild(script);
  });
}

const MONEY_FORMAT = '#,##0';
const REMAINDER_FORMAT = '#,##0;[Red]-#,##0';

// Midnight UTC, so the date doesn't shift by the time zone when Excel reads it
const excelDate = iso => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

async function buildWorkbook(from, to, rows) {
  const totals = reportTotals(rows);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'MABOYI FAMILY';
  const ws = wb.addWorksheet(t('rpSheet'), { views: [{ state: 'frozen', ySplit: 4 }] });
  ws.columns = [{ width: 14 }, { width: 22 }, { width: 16 }, { width: 36 }, { width: 20 }, { width: 20 }];

  // Title and period
  ws.mergeCells('A1:F1');
  ws.getCell('A1').value = `MABOYI FAMILY · ${t('rpTitle')}`;
  ws.getCell('A1').font = { bold: true, size: 14 };
  ws.mergeCells('A2:F2');
  ws.getCell('A2').value = `${t('rpPeriod')}: ${formatDate(from)} – ${formatDate(to)}`;

  // Column headings (row 4)
  const headings = [t('date'), t('rpType'), t('property'), t('rpDesc'),
                    `${t('rpIncome')} (RWF)`, `${t('rpExpense')} (RWF)`];
  headings.forEach((text, i) => {
    const cell = ws.getCell(4, i + 1);
    cell.value = text;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF333333' } };
    cell.alignment = { horizontal: i >= 4 ? 'right' : 'left' };
  });

  // One line per income / expense (from row 5)
  rows.forEach((r, i) => {
    const rowNo = 5 + i;
    const dateCell = ws.getCell(rowNo, 1);
    dateCell.value = excelDate(r.date);
    dateCell.numFmt = 'dd mmm yyyy';
    dateCell.alignment = { horizontal: 'left' };

    ws.getCell(rowNo, 2).value = r.type;
    ws.getCell(rowNo, 3).value = r.property;
    ws.getCell(rowNo, 4).value = r.desc;

    if (r.income !== null)  { ws.getCell(rowNo, 5).value = r.income;  ws.getCell(rowNo, 5).numFmt = MONEY_FORMAT; }
    if (r.expense !== null) { ws.getCell(rowNo, 6).value = r.expense; ws.getCell(rowNo, 6).numFmt = MONEY_FORMAT; }
  });

  // Totals at the very bottom (formulas, with the values filled in for viewers that don't recalculate)
  const last = 4 + rows.length;
  const incomeRow = last + 2;
  const expenseRow = last + 3;
  const remainderRow = last + 4;

  const totalLine = (rowNo, label, formula, result, format) => {
    const labelCell = ws.getCell(rowNo, 4);
    labelCell.value = label;
    labelCell.font = { bold: true };
    labelCell.alignment = { horizontal: 'right' };

    const valueCell = ws.getCell(rowNo, 5);
    valueCell.value = { formula, result };
    valueCell.numFmt = format;
    valueCell.font = { bold: true };
  };

  totalLine(incomeRow, t('rpTotalIncome'), `SUM(E5:E${last})`, totals.income, MONEY_FORMAT);
  totalLine(expenseRow, t('rpTotalExpense'), `SUM(F5:F${last})`, totals.expense, MONEY_FORMAT);
  totalLine(remainderRow, t('rpRemainder'), `E${incomeRow}-E${expenseRow}`, totals.remainder, REMAINDER_FORMAT);

  for (let col = 4; col <= 5; col++) {
    ws.getCell(remainderRow, col).border = { top: { style: 'thin' }, bottom: { style: 'double' } };
  }

  return wb.xlsx.writeBuffer();
}

function downloadFile(name, buffer, mime) {
  const url = URL.createObjectURL(new Blob([buffer], { type: mime }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
