const { chromium } = require("playwright"),
  shots = require(process.argv[2]),
  out = process.argv[3];
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--autoplay-policy=no-user-gesture-required"],
  });
  const p = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "no-preference",
  });
  p.setDefaultTimeout(9000);
  p.on("pageerror", console.error);
  p.on("response", (r) => {
    if (r.status() >= 400 && !r.url().includes("favicon"))
      console.log("http", r.status(), r.url());
  });
  await p.goto(process.env.GAME_URL || "http://127.0.0.1:5173/");
  const pause = (ms) => p.waitForTimeout(ms);
  await pause(800);
  for (const kind of Object.keys(shots)) {
    const { s, action, after } = shots[kind];
    await p.setViewportSize(
      kind === "nascent" || kind === "ascend"
        ? { width: 1920, height: 1080 }
        : { width: 1280, height: 720 },
    );
    try {
      await p.evaluate(async (s) => {
        const { save } = await import("/src/save.ts");
        await save(s);
      }, s);
      await p.reload();
      await p
        .getByRole("button", { name: /继续游戏/ })
        .first()
        .click();
      await p.locator('[data-step="' + action + '"]').click();
      if (kind === "nascent") {
        await p
          .locator('[aria-label="劫后云开环境短片"]')
          .waitFor({ state: "attached" });
        await pause(520);
        console.log(
          "video",
          await p
            .locator(".environment-film")
            .evaluate((v) => [
              v.currentTime,
              v.duration,
              v.videoWidth,
              v.muted,
            ]),
        );
        await p.screenshot({ path: out + "/thunder.jpg" });
      }
      const dialog = p.locator('[data-cinema="' + kind + '"]');
      await dialog.waitFor({ timeout: 25000 });
      await pause(1350);
      await p.screenshot({ path: out + "/film-" + kind + ".jpg" });
      await p.keyboard.press("Escape");
      await dialog.waitFor({ state: "detached" });
      await pause(240);
      await p.screenshot({ path: out + "/after-" + kind + ".jpg" });
      const at = await p.locator(".second").getAttribute("data-stage");
      console.log(
        kind,
        at,
        at === after,
        await p.locator(".overlay:visible").count(),
        (await p.locator(".second").getAttribute("data-turn")) -
          s.qiJourney.volume.step,
      );
      if (
        at !== after ||
        (await p.locator(".overlay:visible").count()) ||
        Number(await p.locator(".second").getAttribute("data-turn")) !==
          s.qiJourney.volume.step + 1
      )
        throw Error("stage");
    } catch (e) {
      console.log(kind, e.message.slice(0, 150));
      await p.screenshot({ path: out + "/film-error.jpg" });
      process.exitCode = 1;
      break;
    }
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
