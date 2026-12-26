const {app, BrowserWindow, Menu, protocol, shell} = require("electron");
const fs = require("fs"), path = require("path");

// The built website is served from app://local so absolute paths and storage behave like on a real site.
protocol.registerSchemesAsPrivileged([{scheme: "app", privileges: {standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true}}]);
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
if (!app.requestSingleInstanceLock()) app.quit();

const MIME = {".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".woff2": "font/woff2", ".map": "application/json"};
let win;
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  const dist = path.join(__dirname, "..", "dist");
  protocol.handle("app", async (req) => {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p === "/" || !path.extname(p)) p = "/index.html";
    const file = path.normalize(path.join(dist, p));
    if (!file.startsWith(dist)) return new Response("Forbidden", {status: 403});
    try { return new Response(await fs.promises.readFile(file), {headers: {"content-type": MIME[path.extname(file)] || "application/octet-stream"}}); }
    catch { return new Response("Not found", {status: 404}); }
  });
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({width: 1320, height: 860, minWidth: 420, minHeight: 600, backgroundColor: "#070b10", title: "Amharic Subtitles",
    icon: path.join(__dirname, "..", "build", "icon.ico"), webPreferences: {contextIsolation: true, sandbox: true}});
  win.webContents.setWindowOpenHandler(({url}) => { shell.openExternal(url); return {action: "deny"}; });
  win.loadURL("app://local/index.html");
});
app.on("window-all-closed", () => app.quit());
