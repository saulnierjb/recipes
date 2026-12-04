// Rebuild the EN print book (2 people) from the app: preface, contents, recipes in alphabetical order.
// Usage: node tools/print_book.js sources/recipe_book_app.html sources/recipe_book.html
const fs = require("fs");
const [appJs, printFile] = process.argv.slice(2);
const js = fs.readFileSync(appJs, "utf8");
const pick = (a, b) => js.slice(js.indexOf(a), js.indexOf(b));
const code = pick("  const U = {", "  // ---------- book ----------") + pick("  const T = {", "  const LOCALE");
const { RECIPES, fmtQ, T } = new Function(code + "; return { RECIPES, fmtQ, T };")();
const esc = s => s.replace(/&(?![a-z#0-9]+;)/g, "&amp;");
const old = fs.readFileSync(printFile, "utf8");
const style = old.slice(old.indexOf("<style>"), old.indexOf("</style>") + 8)
  .replace("<title>Weekly Recipe Book</title>", "");
const list = RECIPES.slice().sort((a, b) => new Intl.Collator("en").compare(a.name.en, b.name.en));
let h = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Recipe Book</title>\n' + style + '\n</head>\n<body>\n\n';
h += '<!-- Generated from sources/recipe_book_app.html (EN, 2 people). -->\n';
h += '<div class="page cover">\n  <h1>' + T.title.en + '</h1>\n  <div class="rule"></div>\n  <div class="sub">' + T.sub.en.replace("{n}", RECIPES.length) + '</div>\n  <div class="tip">\n';
h += '    <p style="margin-bottom:8px">One recipe per page, in alphabetical order. Quantities are for 2 people.</p>\n';
h += '    <p><b>' + T.habitsH.en + ':</b> ' + T.habits.en.map(esc).join(" ") + '</p>\n  </div>\n</div>\n\n';
h += '<div class="page cover">\n  <h1>' + T.contents.en + '</h1>\n  <div class="rule"></div>\n  <table class="menu-table">\n';
list.forEach((r, i) => { h += '    <tr><td class="day">' + (i + 1) + '</td><td class="dish">' + esc(r.name.en) + '</td></tr>\n'; });
h += '  </table>\n</div>\n';
list.forEach((r, i) => {
  h += '\n<div class="page">\n  <div class="r-head">\n    <span class="day-badge">Recipe ' + (i + 1) + '</span>\n';
  h += '    <h2 class="r-title">' + esc(r.name.en) + '</h2>\n';
  h += '    <div class="r-meta"><span>Serves <b>2</b></span><span>Time <b>' + r.time + '</b></span><span>' + esc(r.note.en) + '</span></div>\n  </div>\n';
  h += '  <div class="r-body">\n    <div class="ing">\n      <h3>Ingredients</h3>\n';
  for (const g of r.groups) {
    if (g.label) h += '      <h4>' + esc(g.label.en) + '</h4>\n';
    h += '      <ul>\n';
    for (const it of g.items) h += '        <li>' + esc(it.n.en) + ' <span class="q">' + fmtQ(it.q, it.u, 1, it.approx, "en") + '</span></li>\n';
    h += '      </ul>\n';
    if (g.subnote) h += '      <div class="subnote">' + esc(g.subnote.en) + '</div>\n';
  }
  h += '    </div>\n    <div class="steps">\n      <h3>Method</h3>\n      <ol>\n';
  for (const s of r.steps) h += '        <li><b>' + esc(s.t.en) + '</b>' + esc(s.d.en) + '</li>\n';
  h += '      </ol>\n';
  if (r.tip) h += '      <div class="tipbox"><b>Tip:</b> ' + esc(r.tip.en) + '</div>\n';
  h += '    </div>\n  </div>\n</div>\n';
});
h += '\n</body>\n</html>\n';
fs.writeFileSync(printFile, h);
console.log(list.length + " recipes:", list.map(r => r.id).join(" "));
