# Floor Management System — Apps Script Setup Guide

## What Changed vs. Your GitHub Project

| Original (GitHub)         | Apps Script Version                        |
|---------------------------|--------------------------------------------|
| `Security.xlsx` (local)   | Google Sheet named **SeatData**            |
| `fetch("Security.xlsx")`  | `google.script.run.getAllSeatData()`       |
| `prompt()` dialogs        | Proper modal form                          |
| Local `script.js`         | Inline JS in `Index.html`                  |
| Local `styles.css`        | Inline `<style>` in `Index.html`           |
| `floorPlan1.png` (local)  | Public Google Drive image URL (see below)  |
| No persistence            | All changes saved to Google Sheet          |

---

## Step 1 — Create the Apps Script Project

1. Open [Google Sheets](https://sheets.google.com) → create a new spreadsheet
2. Click **Extensions → Apps Script**
3. Delete any existing code in the editor

---

## Step 2 — Add the Files

In the Apps Script editor:

### Add `Code.gs`
Paste the entire contents of `Code.gs` into the default script file.

### Add `Index.html`
1. Click **+** next to "Files" → choose **HTML**
2. Name it exactly `Index` (no .html extension needed)
3. Paste the contents of `Index.html`

---

## Step 3 — Host the Floor Plan Image

Apps Script **cannot serve local image files** like PNG/JPG directly. You need to host `floorPlan1.png` on Google Drive:

1. Upload `floorPlan1.png` to **Google Drive**
2. Right-click → **Share** → change to **"Anyone with the link"**
3. Get the file ID from the sharing link:
   - Sharing link looks like: `https://drive.google.com/file/d/FILE_ID_HERE/view`
4. Build a direct image URL:
   ```
   https://drive.google.com/uc?export=view&id=FILE_ID_HERE
   ```
5. In `Index.html`, replace **both** occurrences of:
   ```
   YOUR_FLOOR_PLAN_IMAGE_URL_HERE
   ```
   with your direct image URL.

---

## Step 4 — Initialize the Sheet

1. In the Apps Script editor, select the function `setupSheet` from the dropdown
2. Click **▶ Run**
3. Grant permissions when prompted
4. This creates the **SeatData** sheet with the correct headers

---

## Step 5 — Import Your Existing Data

Option A — **Upload Excel in the app** (easiest):
- After deploying, click "⬆ Upload Excel" and select your `Security.xlsx`
- Data is parsed client-side (same SheetJS logic) and saved to Google Sheets

Option B — **Paste directly into the Sheet**:
- Open your `Security.xlsx` in Excel
- Copy all rows (including header)
- Paste into the **SeatData** sheet starting at row 1
- Make sure column order matches: `Desk | Employee | Emp ID | Alliance | Desk Type | Segment | Shift | Platform`

---

## Step 6 — Deploy as Web App

1. Click **Deploy → New Deployment**
2. Choose type: **Web App**
3. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone in your organization *(or "Anyone" for public)*
4. Click **Deploy**
5. Copy the Web App URL — share this with your team!

---

## Sheet Structure (SeatData)

| Desk   | Employee  | Emp ID | Alliance | Desk Type | Segment | Shift   | Platform |
|--------|-----------|--------|----------|-----------|---------|---------|----------|
| 6F-214 | John Doe  | EMP001 | Security | Fixed     | Retail  | Morning | Web      |
| 6F-215 | Jane Smith| EMP002 | Tech     | Shared    | Corp    | Evening | Mobile   |

---

## Features Preserved

✅ SVG floor plan with all 40+ seats  
✅ Hover tooltips showing employee details  
✅ Color coding: Green = Fixed, Orange = Shared, White = Unassigned  
✅ Click seat to assign/edit employee (now a proper form, not prompt dialogs)  
✅ Upload Excel → imports to Google Sheet  
✅ Export Excel → downloads current data  
✅ Employee table below the floor plan  

## New Features Added

🆕 All data persists in Google Sheet (no more data loss on refresh)  
🆕 Delete seat assignments  
🆕 Multiple users can use the app simultaneously  
🆕 Shareable URL for the whole team  

---

## Troubleshooting

**"Could not load data"** → Run `setupSheet()` from the editor first

**Floor plan not showing** → Replace `YOUR_FLOOR_PLAN_IMAGE_URL_HERE` with your Drive URL

**"Authorization required"** → Click Authorize and grant permissions on first run

**Changes not saving** → Make sure you deployed as Web App with "Execute as: Me"
