/**
 * Google Apps Script — Code.gs
 * Paste this entire file into the Apps Script editor and deploy as a Web App.
 *
 * Deployment settings:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Replace SHEET_NAME below with the exact tab name of your sheet (default "Sheet1").
 */

const SHEET_NAME = "Sheet1";

// Column indices (0-based) — must match your sheet order exactly
const COL = {
  id: 0,
  name: 1,
  description: 2,
  price: 3,
  category: 4,
  image_url: 5,
  instagram_post_url: 6,
  total_stock: 7,
  sold_qty: 8,
  available: 9,   // formula column, read-only
  status: 10,     // formula column, read-only
};

/* ─── GET — return all products ─────────────────────────────────────────── */

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  const products = data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      // Coerce numeric columns
      if (h === "price" || h === "total_stock" || h === "sold_qty" || h === "available") {
        obj[h] = Number(row[i]) || 0;
      } else {
        obj[h] = row[i] !== undefined && row[i] !== null ? String(row[i]) : "";
      }
    });
    return obj;
  });

  return ContentService
    .createTextOutput(JSON.stringify(products))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ─── POST — submit order ───────────────────────────────────────────────── */

function doPost(e) {
  const lock = LockService.getScriptLock();
  
  try {
    lock.waitLock(15000); // wait up to 15s for the lock
  } catch (err) {
    return jsonResponse({ success: false, failed: [], message: "Server busy, please try again." });
  }

  try {
    const payload = JSON.parse(e.postData.contents);
    const items = payload.items; // [{ id: string, quantity: number }]

    if (!items || !Array.isArray(items) || items.length === 0) {
      return jsonResponse({ success: false, failed: [], message: "No items provided." });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    // data[0] = headers, data[1..] = rows

    // Build a map: id -> row index (1-based in sheet, 0-based in array including header)
    const rowMap = {};
    for (let i = 1; i < data.length; i++) {
      const rowId = String(data[i][COL.id]);
      rowMap[rowId] = i; // index in data array
    }

    const failed = [];

    for (const item of items) {
      const { id, quantity } = item;
      const rowIdx = rowMap[String(id)];

      if (rowIdx === undefined) {
        failed.push(id);
        continue;
      }

      const row = data[rowIdx];
      const totalStock = Number(row[COL.total_stock]) || 0;
      const soldQty = Number(row[COL.sold_qty]) || 0;
      const available = totalStock - soldQty;

      if (available < quantity) {
        failed.push(id);
        continue;
      }

      // Increment sold_qty — sheet row is rowIdx + 1 (1-based), column is COL.sold_qty + 1 (1-based)
      const sheetRow = rowIdx + 1;
      const sheetCol = COL.sold_qty + 1;
      sheet.getRange(sheetRow, sheetCol).setValue(soldQty + quantity);

      // Update local copy so subsequent items in the same request see the new value
      data[rowIdx][COL.sold_qty] = soldQty + quantity;
    }

    const allFailed = failed.length === items.length;
    return jsonResponse({
      success: !allFailed,
      failed: failed,
    });

  } catch (err) {
    return jsonResponse({ success: false, failed: [], message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ─── SETUP — insert 5 mock entries ─────────────────────────────────────────── */

function setupMockData() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    throw new Error("Sheet not found! Please check SHEET_NAME in Code.gs");
  }

  // Clear existing content and set headers
  sheet.clear();
  const headers = ["id", "name", "description", "price", "category", "image_url", "instagram_post_url", "total_stock", "sold_qty", "available", "status"];
  sheet.appendRow(headers);

  const mockData = [
    ["1", "Classic Black Tee", "A timeless black t-shirt made from 100% combed cotton. Perfect for any occasion.", 799, "T-Shirt", "", "https://www.instagram.com/i.got.some.cooltshirts/", 50, 12, "=H2-I2", '=IF(J2>0, "In Stock", "Sold Out")'],
    ["2", "Minimal White Tee", "Clean, crisp white. A foundational piece for every wardrobe.", 799, "T-Shirt", "", "https://www.instagram.com/i.got.some.cooltshirts/", 40, 5, "=H3-I3", '=IF(J3>0, "In Stock", "Sold Out")'],
    ["3", "Graphic Drop Tee", "Bold monotone graphic print. Oversized drop-shoulder silhouette.", 999, "T-Shirt", "", "https://www.instagram.com/i.got.some.cooltshirts/", 20, 18, "=H4-I4", '=IF(J4>0, "In Stock", "Sold Out")'],
    ["4", "Striped Crew Socks", "Mid-calf crew socks with a subtle thin stripe pattern. Cotton-rich blend.", 249, "Socks", "", "https://www.instagram.com/i.got.some.cooltshirts/", 100, 45, "=H5-I5", '=IF(J5>0, "In Stock", "Sold Out")'],
    ["5", "Solid Ribbed Socks", "Premium ribbed ankle socks. Dense weave, reinforced heel and toe.", 199, "Socks", "", "https://www.instagram.com/i.got.some.cooltshirts/", 80, 80, "=H6-I6", '=IF(J6>0, "In Stock", "Sold Out")']
  ];
  
  mockData.forEach(row => sheet.appendRow(row));
}
