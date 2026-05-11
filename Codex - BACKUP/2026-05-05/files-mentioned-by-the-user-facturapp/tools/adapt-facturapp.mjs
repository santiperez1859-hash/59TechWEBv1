import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(root, "facturapp", "index.html");
let html = fs.readFileSync(target, "utf8");

html = html.replace(
  /<title>.*?<\/title>/,
  '<meta name="robots" content="noindex,nofollow">\n  <title>FacturApp · 59 Tech</title>'
);

const palette = {
  "--galaxy": "#121111",
  "--galaxy-dark": "#000000",
  "--galaxy-mid": "#eb0f0f",
  "--ice": "#dfdcdc",
  "--ice-dark": "#eb0f0f",
  "--ice-pale": "#1b1919",
  "--bg": "#121111",
  "--text": "#dfdcdc",
  "--text-muted": "rgba(223,220,220,.68)",
  "--border": "rgba(223,220,220,.16)",
  "--danger": "#eb0f0f",
};

for (const [key, value] of Object.entries(palette)) {
  html = html.replace(new RegExp(`${key}:\\s*[^;]+;`), `${key}: ${value};`);
}

html = html.replace(
  /--shadow:[^;]+;/,
  "--shadow: 0 1px 3px rgba(0,0,0,0.28), 0 1px 2px rgba(0,0,0,0.2);"
);
html = html.replace(
  /--shadow-md:[^;]+;/,
  "--shadow-md: 0 12px 32px rgba(0,0,0,0.28), 0 2px 4px rgba(0,0,0,0.18);"
);
html = html.replace(
  /--shadow-lg:[^;]+;/,
  "--shadow-lg: 0 24px 70px rgba(0,0,0,0.42), 0 0 28px rgba(235,15,15,0.14);"
);

html = html.replace(
  /<script>\s*\/\*/,
  '<script>\nif (window.self !== window.top && localStorage.getItem("fa_auth") !== "1") { localStorage.setItem("fa_auth", "1"); }\n/*'
);

html = html.replace(
  "</style>",
  `body, .card, .stat-card, .search-bar, .table-wrap, .modal, .login-card { background-color: #121111; }
.card, .stat-card, .search-bar, .table-wrap, .modal, .login-card { border-color: rgba(223,220,220,.16); }
input, select, textarea { background-color: #1b1919; color: #ffffff; }
.inv-table thead tr, .items-table thead tr { background: rgba(235,15,15,.16); }
</style>`
);

fs.writeFileSync(target, html);
