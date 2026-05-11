import path from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
const require = createRequire("C:/Users/LA CATALANA/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/noop.js");
const { chromium } = require("playwright");
const browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", e => errors.push(e.message));
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
const fileUrl = pathToFileURL("C:/Users/LA CATALANA/Documents/Codex/2026-05-05/files-mentioned-by-the-user-facturapp/index-abrir.html").href;
await page.goto(fileUrl, { waitUntil: "load" });
await page.waitForTimeout(800);
const title = await page.locator("h1").first().textContent();
const pixels = await page.evaluate(() => {
  const c = document.getElementById("tech-orb");
  const ctx = c.getContext("2d");
  const data = ctx.getImageData(0,0,c.width,c.height).data;
  let n=0; for(let i=0;i<data.length;i+=4){ if(data[i+3] && data[i]+data[i+1]+data[i+2] > 30) n++; }
  return n;
});
await browser.close();
if (errors.length) throw new Error(errors.join("\n"));
console.log(JSON.stringify({ ok: true, title, pixels }, null, 2));
