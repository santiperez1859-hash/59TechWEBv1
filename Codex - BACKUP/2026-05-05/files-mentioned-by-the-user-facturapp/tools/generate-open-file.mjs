import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

let index = fs.readFileSync(path.join(root, "index.html"), "utf8");
index = index
  .replaceAll('href="/assets/', 'href="./assets/')
  .replaceAll('content="/assets/', 'content="./assets/')
  .replaceAll('src="/assets/', 'src="./assets/')
  .replace('href="/manifest.webmanifest"', 'href="./manifest.webmanifest"')
  .replace('href="/styles.css"', 'href="./styles.css"')
  .replace('<script src="/config.js"></script>', '<script src="./config.js"></script>')
  .replace('<script type="module" src="/app.js"></script>', '<script src="./app-abrir.js" defer></script>');

let app = fs.readFileSync(path.join(root, "app.js"), "utf8");
app = app
  .replace(
    "const CONFIG = window.FT_CONFIG || {};",
    'const CONFIG = window.FT_CONFIG || {};\nconst IS_FILE_MODE = location.protocol === "file:";'
  )
  .replace(
    "route: normalizePath(location.pathname),",
    "route: IS_FILE_MODE ? hashToRoute(location.hash) : normalizePath(location.pathname),"
  )
  .replace(
    'history.pushState(null, "", next);',
    'if (IS_FILE_MODE) { location.hash = routeToHash(next); } else { history.pushState(null, "", next); }'
  )
  .replace(
    /history\.replaceState\(null, "", "\/login"\);\s*appState\.route = "\/login";/g,
    'setRouteSilently("/login");'
  )
  .replace(
    /history\.replaceState\(null, "", "\/admin"\);\s*appState\.route = "\/admin";/g,
    'setRouteSilently("/admin");'
  )
  .replace(
    /history\.replaceState\(null, "", "\/cuenta"\);\s*appState\.route = "\/cuenta";/g,
    'setRouteSilently("/cuenta");'
  )
  .replaceAll('"/assets/', '"./assets/')
  .replaceAll('href="/facturapp/index.html"', 'href="./facturapp/index.html"')
  .replaceAll('src="/facturapp/index.html"', 'src="./facturapp/index.html"');

const helpers = `
function hashToRoute(hash) {
  const value = String(hash || "").replace(/^#/, "");
  return value ? normalizePath("/" + value.replace(/^\\//, "")) : "/";
}

function routeToHash(route) {
  const clean = normalizePath(route);
  return clean === "/" ? "inicio" : clean.replace(/^\\//, "");
}

function setRouteSilently(route) {
  appState.route = normalizePath(route);
  if (IS_FILE_MODE) location.hash = routeToHash(appState.route);
  else history.replaceState(null, "", appState.route);
}

`;

app = app.replace("function normalizePath(path) {", `${helpers}function normalizePath(path) {`);

fs.writeFileSync(path.join(root, "index-abrir.html"), index, "utf8");
fs.writeFileSync(path.join(root, "app-abrir.js"), app, "utf8");
