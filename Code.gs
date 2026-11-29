/**
 * Portfolio contact form -> Google Sheet
 * Open your Google Sheet > Extensions > Apps Script, paste this file, then deploy as a Web app.
 */
const SHEET_NAME = "Messages";
// Email address that gets a notice for each new message. Use "" to turn it off.
const NOTIFY_EMAIL = "jisan.ahmed.official.2002@gmail.com";

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const p = (e && e.parameter) || {};

    // Honeypot filled = bot. Pretend it worked and save nothing.
    if (p.website) return reply("success");

    const clean = (v, max) => String(v || "").trim().slice(0, max);
    const name = clean(p.name, 100);
    const phone = clean(p.phone, 20);
    const email = clean(p.email, 150);
    const subject = clean(p.subject, 150);
    const message = clean(p.message, 2000);

    const digits = phone.replace(/\D/g, "").length;
    if (!name || !subject || !message || digits < 7 || digits > 15) {
      return reply("error", "Missing or invalid fields");
    }

    lock.waitLock(10000);
    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = book.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Date", "Name", "Phone", "Email", "Subject", "Message"]);
      sheet.setFrozenRows(1);
    }
    // The leading apostrophe stores the value as plain text:
    // keeps the 0 in phone numbers and blocks formulas.
    const asText = (v) => (v ? "'" + v : "");
    sheet.appendRow([new Date()].concat([name, phone, email, subject, message].map(asText)));
    SpreadsheetApp.flush();
    lock.releaseLock();

    notify(name, phone, email, subject, message);
    return reply("success");
  } catch (error) {
    console.error(error);
    return reply("error", "Server error");
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

// A failed email must not fail the form: the row is already saved.
function notify(name, phone, email, subject, message) {
  if (!NOTIFY_EMAIL) return;
  try {
    MailApp.sendEmail(
      NOTIFY_EMAIL,
      "Portfolio message: " + subject.replace(/[\r\n]+/g, " "),
      "Name: " + name + "\nPhone: " + phone + "\nEmail: " + (email || "-") + "\n\n" + message
    );
  } catch (error) {
    console.error(error);
  }
}

function reply(result, message) {
  return ContentService.createTextOutput(JSON.stringify({ result: result, message: message || "" }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor to grant permissions (adds a test row).
function testForm() {
  const out = doPost({ parameter: { name: "Test", phone: "01700000000", subject: "Test", message: "Test message" } });
  console.log(out.getContent());
}
