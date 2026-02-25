// ============================================================
//  Floor Management System — Google Apps Script Backend
//  File: Code.gs
//
//  HOW THIS WORKS:
//  - Your Security.xlsx data lives in a Google Sheet called "SeatData"
//  - The web app serves Index.html as the UI
//  - All seat read/write/export operations go through this file
// ============================================================

var SHEET_NAME = "SeatData";

// ── Web App Entry Point ──────────────────────────────────────
// This replaces your local index.html served from a file system.
// Deploy this script as a Web App to get a shareable URL.
function doGet(e) {
  return HtmlService.createTemplateFromFile("Index")
    .evaluate()
    .setTitle("Floor Management System")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

// ── Sheet Bootstrap ──────────────────────────────────────────
// Run this ONCE manually from Apps Script editor (Run → setupSheet)
// to create the SeatData sheet with the correct headers.
function setupSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  // Match your Security.xlsx column structure exactly
  var headers = ["Desk", "Employee", "Emp ID", "Alliance", "Desk Type", "Segment", "Shift", "Platform"];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Style the header row
  sheet.getRange(1, 1, 1, headers.length)
    .setBackground("#1e40af")
    .setFontColor("#ffffff")
    .setFontWeight("bold");
  sheet.setFrozenRows(1);

  return "Sheet setup complete!";
}

// ── READ: Get all seat data ──────────────────────────────────
// Called by the frontend on page load to populate the floor plan
// and the employee table. Replaces: loadDefaultExcelFromServer()
function getAllSeatData() {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getLastRow() < 2) return [];

    var data    = sheet.getDataRange().getValues();
    var headers = data[0];
    var rows    = data.slice(1);

    return rows
      .filter(function(row) { return row[0]; }) // skip empty rows
      .map(function(row) {
        var obj = {};
        headers.forEach(function(h, i) { obj[h] = row[i] || ""; });
        return obj;
      });
  } catch (e) {
    return { error: e.message };
  }
}

// ── WRITE: Save / update a single seat assignment ────────────
// Called when user clicks a seat and fills in employee info.
// Replaces: the onclick prompt() + seatData[empId] = {...}
function saveSeatAssignment(seatData) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    var data  = sheet.getDataRange().getValues();

    // Look for existing row with same Emp ID
    var empIdColIdx = data[0].indexOf("Emp ID");
    var existingRow = -1;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][empIdColIdx]) === String(seatData["Emp ID"])) {
        existingRow = i + 1; // 1-indexed sheet row
        break;
      }
    }

    var rowData = [
      seatData["Desk"]      || "",
      seatData["Employee"]  || "",
      seatData["Emp ID"]    || "",
      seatData["Alliance"]  || "",
      seatData["Desk Type"] || "",
      seatData["Segment"]   || "",
      seatData["Shift"]     || "",
      seatData["Platform"]  || ""
    ];

    if (existingRow > 0) {
      // Update existing employee row
      sheet.getRange(existingRow, 1, 1, rowData.length).setValues([rowData]);
    } else {
      // Append new row
      sheet.appendRow(rowData);
    }

    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// ── DELETE: Remove a seat assignment by Emp ID ───────────────
function deleteSeatAssignment(empId) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    var data  = sheet.getDataRange().getValues();
    var empIdColIdx = data[0].indexOf("Emp ID");

    for (var i = data.length - 1; i >= 1; i--) {
      if (String(data[i][empIdColIdx]) === String(empId)) {
        sheet.deleteRow(i + 1);
        return { success: true };
      }
    }
    return { success: false, error: "Employee not found" };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// ── IMPORT: Bulk import rows (replaces uploadExcelToJson) ────
// The frontend reads the Excel client-side using SheetJS (same as before),
// converts it to JSON, then sends the array here to write to the Sheet.
function importBulkSeatData(jsonRows) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);

    // Clear existing data (keep header)
    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clearContent();
    }

    if (!jsonRows || jsonRows.length === 0) return { success: true, count: 0 };

    var rows = jsonRows.map(function(row) {
      return [
        row["Desk"]      || "",
        row["Employee"]  || "",
        row["Emp ID"]    || "",
        row["Alliance"]  || "",
        row["Desk Type"] || "",
        row["Segment"]   || "",
        row["Shift"]     || "",
        row["Platform"]  || ""
      ];
    });

    sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
    return { success: true, count: rows.length };
  } catch (e) {
    return { success: false, error: e.message };
  }
}
