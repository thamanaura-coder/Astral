const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const Parser = require("rss-parser");

const parser = new Parser();

const FEEDS = {
  all: "https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en",
  politics: "https://news.google.com/rss/search?q=politics+when:1d&hl=en-IN&gl=IN&ceid=IN:en",
  world: "https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-IN&gl=IN&ceid=IN:en",
  india: "https://news.google.com/rss/headlines/section/topic/NATION?hl=en-IN&gl=IN&ceid=IN:en"
};

function cleanBrandText(text = "") {
  return String(text)
    .replace(/\b(google|chrome|safari|edge|firefox)\b/gi, "Pulse")
    .trim();
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    title: "Pulse",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true
    }
  });
  win.loadFile("index.html");
}

ipcMain.handle("fetch-news", async (_event, category = "all") => {
  const feed = await parser.parseURL(FEEDS[category] || FEEDS.all);
  return (feed.items || []).slice(0, 20).map((item) => {
    const rawSource = (item.source && item.source.title) || "Wire";
    return {
      title: cleanBrandText(item.title || "Untitled"),
      link: item.link || "about:blank",
      source: cleanBrandText(rawSource) || "Wire",
      pubDate: item.pubDate || ""
    };
  });
});

app.whenReady().then(() => {
  app.setName("Pulse");
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
