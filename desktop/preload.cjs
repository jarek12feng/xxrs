const { contextBridge, ipcRenderer } = require("electron");

if (process.isMainFrame) {
  contextBridge.exposeInMainWorld("xxrsGame", {
    quit: () => ipcRenderer.send("game:quit"),
  });
  contextBridge.exposeInMainWorld("xxrsDisplay", {
    getFullscreen: () => ipcRenderer.invoke("display:get-fullscreen"),
    setFullscreen: (value) => ipcRenderer.invoke("display:set-fullscreen", value),
    onFullscreenChange: (callback) => {
      const listener = (_event, value) => callback(value);
      ipcRenderer.on("display:fullscreen-changed", listener);
      return () => ipcRenderer.removeListener("display:fullscreen-changed", listener);
    },
  });
}
