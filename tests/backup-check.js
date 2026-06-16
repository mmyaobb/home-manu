const fs = require("fs");

const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const css = fs.readFileSync("styles.css", "utf8");

const checks = [
  ["export button exists", html.includes("id=\"exportDataButton\"")],
  ["import input exists", html.includes("id=\"importDataInput\"") && html.includes("accept=\"application/json,.json\"")],
  ["import button exists", html.includes("id=\"importDataButton\"")],
  ["export function exists", app.includes("function exportData")],
  ["import function exists", app.includes("function importDataFromFile")],
  ["import validates state", app.includes("isValidState(imported)")],
  ["import saves and renders", app.includes("state = imported") && app.includes("render();")],
  ["export downloads json", app.includes("application/json") && app.includes("download =")],
  ["backup controls styled", css.includes(".backup-panel") && css.includes(".backup-actions")]
];

const failed = checks.filter(([, passed]) => !passed);

for (const [name, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
}

if (failed.length > 0) {
  process.exit(1);
}
