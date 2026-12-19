/** @OnlyCurrentDoc */
// Funest Wonderland: saves players, scores and ratings into this spreadsheet
// and gives the game page the top 10 for each game (name, hero and score only).
const GAMES = ["maze", "leaf", "mole"];
const HEAD = {
  players: ["when", "name", "age", "from", "language"],
  scores: ["when", "game", "name", "hero", "score"],
  ratings: ["when", "game", "stars", "comment", "name", "age", "from", "language"]
};

function tab_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(HEAD[name]); sh.setFrozenRows(1); }
  return sh;
}
// Text is cut to length and can never start a formula.
function text_(v, max) {
  v = (v == null ? "" : String(v)).slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function num_(v, min, max) {
  v = Number(v);
  return isFinite(v) && v >= min && v <= max ? Math.round(v) : "";
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }
  if (!d || !text_(d.name, 20)) return json_({ ok: false });
  const now = new Date(), lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (d.type === "player") {
      tab_("players").appendRow([now, text_(d.name, 20), num_(d.age, 1, 120), text_(d.from, 40), text_(d.lang, 5)]);
    } else if (d.type === "score" && GAMES.indexOf(d.game) >= 0) {
      tab_("scores").appendRow([now, d.game, text_(d.name, 20), text_(d.hero, 10), num_(d.score, 0, 100000)]);
    } else if (d.type === "rating" && GAMES.indexOf(d.game) >= 0) {
      tab_("ratings").appendRow([now, d.game, num_(d.stars, 1, 5), text_(d.comment, 300), text_(d.name, 20), num_(d.age, 1, 120), text_(d.from, 40), text_(d.lang, 5)]);
    } else {
      return json_({ ok: false });
    }
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function doGet() {
  const rows = tab_("scores").getDataRange().getValues().slice(1), top = {};
  GAMES.forEach(function (g) {
    const best = {};
    rows.forEach(function (r) {
      if (r[1] !== g) return;
      const key = String(r[2]).trim().toLowerCase(), score = Number(r[4]) || 0;
      if (!best[key] || score > best[key].score) best[key] = { name: String(r[2]), hero: String(r[3]), score: score };
    });
    top[g] = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 10);
  });
  return json_(top);
}
