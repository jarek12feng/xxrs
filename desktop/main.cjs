const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  net,
  protocol,
  screen,
  session,
} = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { resolveAsset } = require("./paths.cjs");
const { mediaResponse } = require("./media.cjs");
const { readWindowLayout, windowBounds, writeWindowLayout } = require("./window-layout.cjs");
const gameURL = "xxrs://game/";

app.setName("青玄行记");

// Keep this identity and origin stable: IndexedDB belongs to this profile/origin.
app.setPath("userData", path.join(app.getPath("appData"), "cultivation-life"));
app.setAppUserModelId("com.xxrs.cultivationlife");
protocol.registerSchemesAsPrivileged([
  {
    scheme: "xxrs",
    privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
  },
]);
let window;
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    if (window) {
      if (window.isMinimized()) window.restore();
      window.focus();
    }
  });
  app.whenReady().then(async () => {
    const root = path.join(__dirname, "../dist");
    protocol.handle("xxrs", async (request) => {
      const file = resolveAsset(root, request.url);
      if (!file) return new Response("Not found", { status: 404 });
      try {
        if (/\.(ogg|mp4)$/i.test(file)) return await mediaResponse(file, request);
        return await net.fetch(pathToFileURL(file).href);
      } catch {
        return new Response("Not found", { status: 404 });
      }
    });
    session.defaultSession.setPermissionRequestHandler(
      (_wc, _permission, callback) => callback(false),
    );
    session.defaultSession.setPermissionCheckHandler(() => false);
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          "Content-Security-Policy": [
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'none'",
          ],
        },
      });
    });
    const layoutFile = path.join(app.getPath("userData"), "window-layout.json");
    const layout = readWindowLayout(layoutFile);
    const startingDisplay = layout
      ? screen.getDisplayMatching(layout.bounds)
      : screen.getPrimaryDisplay();
    window = new BrowserWindow({
      ...windowBounds(startingDisplay.workArea, layout?.bounds),
      title: "青玄行记 · 试玩版",
      backgroundColor: "#f4efe3",
      show: false,
      autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, "preload.cjs"),
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
      },
    });
    window.removeMenu();
    window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    window.webContents.on("will-navigate", (event, url) => {
      if (url !== gameURL) event.preventDefault();
    });
    let fullscreenTarget;
    let queuedFullscreen;
    let restoreBounds;
    function setFullscreen(value) {
      // The native transition is asynchronous on macOS.
      if (fullscreenTarget !== undefined) {
        queuedFullscreen = value;
        return;
      }
      if (value === window.isFullScreen()) return;
      // Windows reports the maximized frame as normal bounds during fullscreen.
      if (value) restoreBounds = window.isMaximized() ? window.getNormalBounds() : undefined;
      fullscreenTarget = value;
      window.setFullScreen(value);
    }
    function fullscreenChanged(value) {
      if (!value) restoreBounds = undefined;
      fullscreenTarget = undefined;
      const next = queuedFullscreen;
      queuedFullscreen = undefined;
      window.webContents.send("display:fullscreen-changed", value);
      if (next !== undefined) setFullscreen(next);
    }
    function fromGame(event) {
      return event.sender === window.webContents &&
        event.senderFrame === window.webContents.mainFrame &&
        event.senderFrame?.url === gameURL;
    }
    function quitGame(event) {
      // Close through BrowserWindow so the window layout is saved by its close handler.
      if (fromGame(event)) window.close();
    }
    ipcMain.on("game:quit", quitGame);
    ipcMain.handle("display:get-fullscreen", (event) => fromGame(event) && window.isFullScreen());
    ipcMain.handle("display:set-fullscreen", (event, value) => {
      if (fromGame(event) && typeof value === "boolean") setFullscreen(value);
    });
    window.webContents.on("before-input-event", (event, input) => {
      if (input.type !== "keyDown" || input.key !== "F11" || input.control || input.alt || input.shift || input.meta) return;
      event.preventDefault();
      if (!input.isAutoRepeat)
        setFullscreen(!(queuedFullscreen ?? fullscreenTarget ?? window.isFullScreen()));
    });
    window.on("enter-full-screen", () => fullscreenChanged(true));
    window.on("leave-full-screen", () => fullscreenChanged(false));
    function adjustWindowSize(fit) {
      const current = window.getNormalBounds();
      const area = screen.getDisplayMatching(current).workArea;
      const { minWidth, minHeight, ...bounds } = windowBounds(area, current);
      window.setMinimumSize(minWidth, minHeight);
      if (fit && window.isNormal()) window.setBounds(bounds);
    }
    const fitWorkingArea = () => adjustWindowSize(true);
    window.on("moved", () => adjustWindowSize(false));
    screen.on("display-metrics-changed", fitWorkingArea);
    screen.on("display-removed", fitWorkingArea);
    window.on("close", () => {
      const fullscreen = queuedFullscreen ?? fullscreenTarget ?? window.isFullScreen();
      const maximized = !!restoreBounds || window.isMaximized();
      writeWindowLayout(layoutFile, {
        bounds: restoreBounds ?? window.getNormalBounds(),
        mode: fullscreen ? "fullscreen" : maximized ? "maximized" : "windowed",
        restoreMaximized: fullscreen && restoreBounds ? true : undefined,
      });
    });
    window.on("closed", () => {
      screen.off("display-metrics-changed", fitWorkingArea);
      screen.off("display-removed", fitWorkingArea);
      ipcMain.off("game:quit", quitGame);
      ipcMain.removeHandler("display:get-fullscreen");
      ipcMain.removeHandler("display:set-fullscreen");
      window = undefined;
    });
    window.once("ready-to-show", () => {
      window.show();
      if (layout?.mode === "maximized" || layout?.restoreMaximized) window.maximize();
      if (layout?.mode === "fullscreen") setFullscreen(true);
    });
    try {
      await window.loadURL(gameURL);
    } catch (error) {
      dialog.showErrorBox(
        "启动失败",
        `游戏资源加载失败，请重新安装。存档会保留。\n${error.message}`,
      );
      app.quit();
    }
  });
  app.on("window-all-closed", () => app.quit());
}
