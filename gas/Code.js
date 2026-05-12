const SPREADSHEET_ID = "1sKxvYRaGlu0YMMKiF9sUZaOna4H9CwFoC4uvE03wolI";
const SHEET_NAME = "Ratings";
const HEADERS = ["Timestamp", "Cheese", "Score", "Notes"];
const ALLOWED_CHEESES = ["Cheddar", "Brie", "Gouda"];

function doGet() {
  try {
    const sheet = getRatingsSheet_();
    const lastRow = sheet.getLastRow();
    const ratings = [];

    if (lastRow > 1) {
      const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
      values.forEach(function(row) {
        ratings.push({
          timestamp: row[0] instanceof Date ? row[0].toISOString() : String(row[0] || ""),
          cheese: String(row[1] || ""),
          score: Number(row[2] || 0),
          notes: String(row[3] || "")
        });
      });
    }

    return jsonResponse_({
      ok: true,
      ratings: ratings
    });
  } catch (error) {
    return errorResponse_(error.message || "Could not load ratings.");
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return errorResponse_("Request body is required.");
    }

    let payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseError) {
      return errorResponse_("Body must be valid JSON.");
    }

    const rating = validatePayload_(payload);
    const sheet = getRatingsSheet_();
    const timestamp = new Date();

    sheet.appendRow([timestamp, rating.cheese, rating.score, rating.notes]);

    return jsonResponse_({
      ok: true,
      message: "Rating saved.",
      rating: {
        timestamp: timestamp.toISOString(),
        cheese: rating.cheese,
        score: rating.score,
        notes: rating.notes
      }
    });
  } catch (error) {
    return errorResponse_(error.message || "Could not save rating.");
  }
}

function getRatingsSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  const existingHeaders = headerRange.getValues()[0];
  const needsHeaders = HEADERS.some(function(header, index) {
    return existingHeaders[index] !== header;
  });

  if (needsHeaders) {
    headerRange.setValues([HEADERS]);
  }

  sheet.setFrozenRows(1);
  return sheet;
}

function validatePayload_(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("Body must be valid JSON.");
  }

  const cheese = String(payload.cheese || "").trim();
  const score = Number(payload.score);
  const notes = payload.notes == null ? "" : String(payload.notes).trim();

  if (ALLOWED_CHEESES.indexOf(cheese) === -1) {
    throw new Error("Cheese must be one of Cheddar, Brie, or Gouda.");
  }

  if (!Number.isInteger(score) || score < 1 || score > 5) {
    throw new Error("Score must be an integer from 1 to 5.");
  }

  return {
    cheese: cheese,
    score: score,
    notes: notes
  };
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function errorResponse_(message) {
  return jsonResponse_({
    ok: false,
    error: message
  });
}
