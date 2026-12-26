// Test-only Electron entry, using an isolated profile. No debug hook ships in the app.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const [profile, phase, bundle, packagedMain] = process.argv.slice(2);
if (!profile || !phase || !bundle)
  throw new Error("profile, phase, probe bundle required");
fs.mkdirSync(profile, { recursive: true });
app.setPath("appData", path.resolve(profile));
require(packagedMain ? path.resolve(packagedMain) : "../desktop/main.cjs");
const timeout = setTimeout(() => {
  console.error("Smoke test timed out");
  app.exit(1);
}, 30000);
app.whenReady().then(async () => {
  try {
    const window = BrowserWindow.getAllWindows()[0];
    if (window.webContents.isLoading())
      await new Promise((resolve, reject) => {
        window.webContents.once("did-finish-load", resolve);
        window.webContents.once("did-fail-load", (_event, code, message) =>
          reject(new Error(`${code}: ${message}`)),
        );
      });
    const ready = await window.webContents.executeJavaScript(
      `(async () => {
        const deadline = Date.now() + 5000;
        while (!document.querySelector('main') && Date.now() < deadline) await new Promise(r => setTimeout(r, 50));
        if (!document.querySelector('main')) throw new Error('App did not finish loading');
        const scene = new Image(); scene.src = getComputedStyle(document.querySelector('.world-wallpaper')).backgroundImage.slice(5,-2); await scene.decode();
        for (const img of document.images) img.loading = 'eager';
        await Promise.race([Promise.all([...document.images].map(i => i.decode())), new Promise((_, reject) => setTimeout(() => reject(new Error('Image decode timeout: ' + JSON.stringify([...document.images].map(i => ({src:i.src, complete:i.complete, width:i.naturalWidth}))))), 5000))]);
        return { title: document.title, text: document.body.innerText, node: typeof require, images: [...document.images].map(i=>({src:i.src, ok:i.complete && i.naturalWidth>0})) };
      })()`,
    );
    const readyMs = Math.round(process.uptime() * 1000);
    if (app.getName() !== "青玄行记" || ready.title !== "青玄行记")
      throw new Error("Unexpected desktop application or page title");
    if (!ready.text.includes("青玄行记") || ready.node !== "undefined")
      throw new Error("Renderer failed or Node exposed");
    if (phase !== "write" && !ready.text.includes("桌面存档验收"))
      throw new Error("App UI did not restore the character");

    if (ready.images.some((i) => !i.ok))
      throw new Error("Missing scene asset: " + JSON.stringify(ready.images));
    await window.webContents.executeJavaScript(fs.readFileSync(bundle, "utf8"));
    if (phase === "read") {
      await window.webContents.executeJavaScript(`(async () => {
        const click = async (selector, label) => {
          const button = [...document.querySelectorAll(selector)]
            .find(b => b.textContent.trim().startsWith(label));
          if (!button || button.disabled) throw new Error("Unavailable: " + label);
          button.click();
          await new Promise(resolve => setTimeout(resolve, 100));
        };
        for (const choice of ["返回开始界面", "退出到桌面"]) {
          await click(".title-screen button", "继续游戏");
          await click(".system-entry", "☰ 菜单");
          if (choice === "退出到桌面") {
            await click(".system-options button", choice);
            await click(".system-options button", "取消");
          }
          await click(".system-options button", "返回开始界面");
          if (!document.querySelector(".title-screen")?.textContent.includes("桌面存档验收"))
            throw new Error("Return to title lost current game");
        }
      })()`);
    }
    const result = await window.webContents.executeJavaScript(
      `desktopProbe(${JSON.stringify(phase)})`,
    );
    // The isolated recovery sequence is finished. Test a late-game profile only on request.
    if (phase === "recovered" && process.env.XXRS_MEASURE === "1") {
      const commands = fs.readFileSync("docs/verification/single-1223/played.jsonl", "utf8")
        .trim().split(/\r?\n/).slice(0, 710).map(line => JSON.parse(line));
      const metrics = await window.webContents.executeJavaScript(
        `measureLateSave(${JSON.stringify(commands)})`,
      );
      console.log(JSON.stringify({ lateSave: metrics }));
    }
    console.log(
      JSON.stringify({
        phase,
        readyMs,
        title: ready.title,
        origin: window.webContents.getURL(),
        stateVersion: result.version,
        images: ready.images.length,
        assertionsPassed: true, // Parent checks the process exit separately.
      }),
    );
    if (phase === "write") {
      window.once("closed", () => clearTimeout(timeout));
      const canQuit = await window.webContents.executeJavaScript(`(async () => {
        const menu = document.querySelector(".title-screen button:last-child");
        if (menu?.textContent.trim() !== "案头诸事") return false;
        menu.click();
        await Promise.resolve();
        const quit = [...document.querySelectorAll(".system-options button")]
          .find(button => button.textContent.trim() === "退出到桌面");
        if (!quit || quit.disabled) return false;
        quit.click();
        await Promise.resolve();
        const confirm = [...document.querySelectorAll(".system-options button")]
          .find(button => button.textContent.trim() === "确认退出到桌面");
        if (!confirm || confirm.disabled) return false;
        setTimeout(() => confirm.click(), 0);
        return true;
      })()`);
      if (!canQuit) throw new Error("Game quit button was unavailable");
    } else {
      clearTimeout(timeout);
      app.quit();
    }
  } catch (error) {
    console.error(error);
    clearTimeout(timeout);
    app.exit(1);
  }
});
