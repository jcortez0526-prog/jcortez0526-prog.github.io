/**
 * Wavelearn — lead capture backend.
 *
 * Receives posts from the contact form on jcortez0526-prog.github.io,
 * appends each lead to the "Leads" sheet of THIS spreadsheet, and
 * emails a notification to j.cortez0526@gmail.com.
 *
 * Setup: LEAD_FORM_SETUP.md (deploy as a Web app: Execute as Me, Access Anyone).
 */

var NOTIFY_EMAIL = "j.cortez0526@gmail.com";
var SHEET_NAME = "Leads";
var HEADERS = ["Timestamp", "Name", "Email", "Question", "Page"];

function doPost(e) {
  // --- parse payload (JSON body from the site, form-encoded as fallback) ---
  var data = {};
  try {
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }
  } catch (err) {
    data = {};
  }
  if (!data || typeof data !== "object") data = {};
  if (e && e.parameter) {
    for (var k in e.parameter) {
      if (data[k] === undefined) data[k] = e.parameter[k];
    }
  }

  var name = trim_(data.name, 120);
  var email = trim_(data.email, 320);
  var question = trim_(data.question, 4000);
  var page = trim_(data.page, 300);

  if (!name || !email || !question) return fail_("Missing required fields.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail_("Invalid email address.");

  // --- append to the spreadsheet ---
  var sheet = getSheet_();
  sheet.appendRow([new Date(), name, email, question, page]);

  // --- email notification (arrives in j.cortez0526@gmail.com) ---
  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    replyTo: email,
    subject: "New lead: " + name + " — Wavelearn",
    body:
      "New lead from the Wavelearn website\n\n" +
      "Name: " + name + "\n" +
      "Email: " + email + "\n" +
      "Page: " + page + "\n" +
      "Received: " + new Date().toLocaleString() + "\n\n" +
      "Question:\n" + question,
    htmlBody:
      "<p><b>New lead from the Wavelearn website</b></p>" +
      "<table cellpadding='6'>" +
      "<tr><td><b>Name</b></td><td>" + esc_(name) + "</td></tr>" +
      "<tr><td><b>Email</b></td><td>" + esc_(email) + "</td></tr>" +
      "<tr><td><b>Page</b></td><td>" + esc_(page) + "</td></tr>" +
      "<tr><td><b>Received</b></td><td>" + new Date().toLocaleString() + "</td></tr>" +
      "</table>" +
      "<p><b>Question:</b></p><p>" + esc_(question).replace(/\n/g, "<br>") + "</p>"
  });

  return ok_();
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.getRange(1, 1, 1000, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");
    return sheet;
  }
  if (sheet.getLastRow() < 1) sheet.appendRow(HEADERS);
  return sheet;
}

function trim_(v, max) {
  return String(v === undefined || v === null ? "" : v)
    .replace(/^\s+|\s+$/g, "")
    .slice(0, max);
}

function esc_(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function ok_() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
    ContentService.MimeType.JSON
  );
}

function fail_(m) {
  return ContentService.createTextOutput(JSON.stringify({ ok: false, error: m })).setMimeType(
    ContentService.MimeType.JSON
  );
}
