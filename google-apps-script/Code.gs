/**
 * AURORA Spacelines – booking service (Google Apps Script)
 * Receives bookings from the website, saves them to this Google Sheet,
 * e-mails you about every new booking and serves the admin page.
 */
const ADMIN_KEY = 'CHANGE-THIS-KEY';          // your secret admin key (use something long)
const NOTIFY_EMAIL = 'your.name@example.com';  // where new bookings are e-mailed
const SHEET_NAME = 'Bookings';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Received', 'Code', 'Name', 'E-mail', 'Flight', 'Flight code', 'Launch', 'Seats', 'Total (EUR)']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Text from the website is stored as plain text, never as a formula.
function clean_(v) {
  let s = String(v == null ? '' : v).slice(0, 200);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.name || !d.email || !d.flight) return out_({ ok: false });
    const row = [new Date(), clean_(d.code), clean_(d.name), clean_(d.email), clean_(d.flight),
                 clean_(d.flightCode), "'" + clean_(d.date), Number(d.seats) || 0, Number(d.total) || 0];
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try { sheet_().appendRow(row); } finally { lock.releaseLock(); }

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: 'New AURORA booking ' + row[1] + ': ' + row[4] + ', ' + clean_(d.date),
      body: [
        'A new booking has arrived on aurora-spacelines.company.',
        '',
        'Booking code: ' + row[1],
        'Name: ' + row[2],
        'E-mail: ' + row[3],
        'Flight: ' + row[4] + ' (' + row[5] + ')',
        'Launch: ' + clean_(d.date),
        'Seats: ' + row[7],
        'Total: EUR ' + row[8].toLocaleString('en-GB'),
        '',
        'All bookings: https://aurora-spacelines.company/#admin'
      ].join('\n')
    });
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false });
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.key !== ADMIN_KEY) return out_({ ok: false });
  const sh = sheet_();
  if (p.delete) {
    const r = Number(p.delete);
    if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r);
    return out_({ ok: true });
  }
  const values = sh.getDataRange().getValues().slice(1);
  const rows = values.map((r, i) => ({
    row: i + 2, received: r[0], code: r[1], name: r[2], email: r[3],
    flight: r[4], flightCode: r[5], date: r[6], seats: r[7], total: r[8]
  }));
  return out_({ ok: true, rows: rows });
}
