/**
 * "Talk To Us" receiver for the DDU – House of the Living God website.
 * Saves one row per message in the Google Sheet this script is attached to.
 * Setup: see CONTACT-SETUP.md
 */
const SHEET_NAME = 'Messages';
const HEADERS = ['Received', 'Name', 'Mobile / Email', 'About', 'Message', 'Replied'];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.website) return json_({ ok: true });            // honeypot: bots fill it, people never see it
    const name = clean_(data.name, 80), contact = clean_(data.contact, 80), message = clean_(data.message, 800);
    if (!name || !contact || !message) return json_({ ok: false, error: 'missing fields' });

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
        sheet.setFrozenRows(1);
      }
      const row = [new Date(), name, contact, clean_(data.topic, 40), message, ''];
      const r = sheet.getLastRow() + 1;
      sheet.getRange(r, 1, 1, row.length).setValues([row]);
      sheet.getRange(r, 2, 1, 3).setNumberFormat('@');       // keep phone numbers as text
      sheet.getRange(r, HEADERS.length).insertCheckboxes();  // tick "Replied" when you have answered
    } finally { lock.releaseLock(); }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}
function doGet() { return json_({ ok: true, service: 'contact' }); }

// Trim, cap the length, and neutralise spreadsheet formulas (=, +, -, @).
function clean_(value, max) {
  const v = String(value == null ? '' : value).trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
