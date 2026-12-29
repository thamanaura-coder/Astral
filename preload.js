const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("pulseAPI", {
  fetchNews: (category) => ipcRenderer.invoke("fetch-news", category)
});
