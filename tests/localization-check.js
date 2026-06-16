const fs = require("fs");

const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");

const checks = [
  ["html title is double-star menu", html.includes("<title>&#11088;&#11088;&#33756;&#21333;</title>")],
  ["html h1 is double-star menu", html.includes("<h1>&#11088;&#11088;&#33756;&#21333;</h1>")],
  ["html uses Chinese add-dish label", html.includes("aria-label=\"&#26032;&#22686;&#33756;&#21697;\"")],
  ["app defines star glyph with unicode escape", app.includes("const STAR = \"\\u2605\";")],
  ["app status message is Chinese escaped text", app.includes("setStatus(\"\\u83dc\\u5355\\u5df2\\u52a0\\u8f7d\");")],
  ["app edit button is Chinese escaped text", app.includes("\\u7f16\\u8f91")],
  ["app purchase button is Chinese escaped text", app.includes("\\u8d2d\\u4e70")],
  ["reset feature is removed", !html.includes("id=\"resetButton\"") && !app.includes("resetSeedData")]
];

const failed = checks.filter(([, passed]) => !passed);

for (const [name, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
}

if (failed.length > 0) {
  process.exit(1);
}
