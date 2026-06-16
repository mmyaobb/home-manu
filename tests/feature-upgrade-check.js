const fs = require("fs");

const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const css = fs.readFileSync("styles.css", "utf8");

const checks = [
  ["title is double-star menu", html.includes("<title>&#11088;&#11088;&#33756;&#21333;</title>")],
  ["h1 is double-star menu", html.includes("<h1>&#11088;&#11088;&#33756;&#21333;</h1>")],
  ["reset button removed", !html.includes("id=\"resetButton\"") && !app.includes("resetSeedData")],
  ["dish image input exists", html.includes("id=\"dishImage\"") && html.includes("accept=\"image/*\"")],
  ["dish image preview exists", html.includes("id=\"imagePreview\"")],
  ["dish model supports image", app.includes("image: \"\"") && app.includes("dish.image")],
  ["image compression function exists", app.includes("function readImageAsDataUrl")],
  ["activity deletion exists", app.includes("deleteActivity") && app.includes("data-delete-activity")],
  ["activity time is formatted", app.includes("formatActivityTime")],
  ["mobile image card styles exist", css.includes(".dish-image") && css.includes(".image-picker")]
];

const failed = checks.filter(([, passed]) => !passed);

for (const [name, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
}

if (failed.length > 0) {
  process.exit(1);
}
