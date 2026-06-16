const fs = require("fs");

const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const manifest = fs.existsSync("manifest.webmanifest")
  ? fs.readFileSync("manifest.webmanifest", "utf8")
  : "";
const serviceWorker = fs.existsSync("service-worker.js")
  ? fs.readFileSync("service-worker.js", "utf8")
  : "";
const icon = fs.existsSync("icons/icon.svg")
  ? fs.readFileSync("icons/icon.svg", "utf8")
  : "";

const checks = [
  ["html links manifest", html.includes('rel="manifest"') && html.includes("manifest.webmanifest")],
  ["html has mobile theme metadata", html.includes('name="theme-color"') && html.includes("apple-mobile-web-app-capable")],
  ["app registers service worker", app.includes("navigator.serviceWorker.register") && app.includes("service-worker.js")],
  ["manifest has app name", manifest.includes('"name":') && manifest.includes("\\u2b50\\u2b50\\u83dc\\u5355")],
  ["manifest is standalone", manifest.includes('"display": "standalone"')],
  ["manifest has start url", manifest.includes('"start_url": "./"')],
  ["manifest declares icon", manifest.includes("icons/icon.svg")],
  ["service worker caches core files", serviceWorker.includes("index.html") && serviceWorker.includes("styles.css") && serviceWorker.includes("app.js")],
  ["service worker handles fetch", serviceWorker.includes("self.addEventListener(\"fetch\"")],
  ["svg icon exists", icon.includes("<svg") && icon.includes("menu-icon")]
];

const failed = checks.filter(([, passed]) => !passed);

for (const [name, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
}

if (failed.length > 0) {
  process.exit(1);
}
