import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bundledModules =
  process.env.CODEX_NODE_MODULES ||
  "C:\\Users\\LA CATALANA\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\node\\node_modules";
const require = createRequire(path.join(bundledModules, "noop.js"));
const { chromium } = require("playwright");

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webmanifest": "application/manifest+json",
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1:4181");
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  const candidate = path.normalize(path.join(root, pathname));
  const filePath = candidate.startsWith(root) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()
    ? candidate
    : path.join(root, "index.html");
  response.writeHead(200, { "Content-Type": mime[path.extname(filePath)] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(response);
});

await new Promise((resolve) => server.listen(4181, "127.0.0.1", resolve));
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const executablePath = fs.existsSync(chromePath) ? chromePath : fs.existsSync(edgePath) ? edgePath : undefined;
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(root, "screenshots");
fs.mkdirSync(screenshots, { recursive: true });

try {
  const errors = [];
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  collectErrors(desktop, errors);
  await desktop.goto("http://127.0.0.1:4181/", { waitUntil: "networkidle" });
  await desktop.waitForTimeout(500);
  const desktopPixels = await canvasPixelCount(desktop);
  await desktop.click('a[data-route="/servicios"]');
  await desktop.waitForFunction(() => location.pathname === "/servicios");
  await desktop.click('a[data-route="/nosotros"]');
  await desktop.waitForFunction(() => location.pathname === "/nosotros");
  await desktop.click("#account-trigger");
  await desktop.waitForSelector("#account-menu:not([hidden])");
  await desktop.screenshot({ path: path.join(screenshots, "desktop-home.png"), fullPage: true });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 });
  collectErrors(mobile, errors);
  await mobile.goto("http://127.0.0.1:4181/", { waitUntil: "networkidle" });
  await mobile.click(".menu-toggle");
  await mobile.click('a[data-route="/servicios"]');
  await mobile.waitForTimeout(500);
  await mobile.screenshot({ path: path.join(screenshots, "mobile-home.png"), fullPage: true });

  const admin = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  collectErrors(admin, errors);
  await admin.goto("http://127.0.0.1:4181/login", { waitUntil: "networkidle" });
  await admin.fill("#login-email", "santiperez1859@gmail.com");
  await admin.fill("#login-password", "Santiago18122002");
  await admin.click('#login-form button[type="submit"]');
  await admin.waitForSelector("#admin-dashboard");
  await admin.click('[data-admin-tab="facturapp"]');
  await admin.waitForSelector(".facturapp-frame");
  await admin.screenshot({ path: path.join(screenshots, "desktop-admin.png"), fullPage: true });
  await admin.evaluate(() => localStorage.clear());

  const google = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 });
  collectErrors(google, errors);
  await google.goto("http://127.0.0.1:4181/login", { waitUntil: "networkidle" });
  await google.fill("#login-email", "google.qa@59tech.uy");
  await google.click("#google-login");
  await google.waitForFunction(() => location.pathname === "/cuenta");
  await google.goto("http://127.0.0.1:4181/admin", { waitUntil: "networkidle" });
  await google.waitForFunction(() => location.pathname === "/login");
  await google.evaluate(() => localStorage.clear());

  const client = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 });
  collectErrors(client, errors);
  await client.goto("http://127.0.0.1:4181/login", { waitUntil: "networkidle" });
  await client.click('[data-auth-tab="signup"]');
  await client.fill("#signup-name", "Cliente QA");
  await client.fill("#signup-email", "cliente.qa@59tech.uy");
  await client.fill("#signup-password", "clienteqa59");
  await client.click('#signup-form button[type="submit"]');
  await client.waitForFunction(() => location.pathname === "/cuenta");
  await client.goto("http://127.0.0.1:4181/admin", { waitUntil: "networkidle" });
  await client.waitForFunction(() => location.pathname === "/login");

  if (errors.length) {
    throw new Error(`Browser errors:\n${errors.join("\n")}`);
  }

  console.log(JSON.stringify({
    ok: true,
    desktopCanvasPaintedPixels: desktopPixels,
    screenshots: [
      path.join(screenshots, "desktop-home.png"),
      path.join(screenshots, "mobile-home.png"),
      path.join(screenshots, "desktop-admin.png"),
    ],
  }, null, 2));
} finally {
  await browser.close();
  server.close();
}

function collectErrors(page, errors) {
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
}

async function canvasPixelCount(page) {
  return page.evaluate(() => {
    const canvas = document.getElementById("tech-orb");
    const ctx = canvas.getContext("2d");
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const a = pixels[index + 3];
      if (a > 0 && (r + g + b) > 30) count += 1;
    }
    return count;
  });
}
