const fs = require("fs"),
  { chromium } = require("playwright"),
  solution = require("./device.cjs");
(async () => {
  const out = process.argv[2];
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      reducedMotion: "no-preference",
      viewport: { width: 1280, height: 720 },
    });
    p.setDefaultTimeout(6500);
    p.on("pageerror", (e) => console.log("error", e));
    await p.goto(process.env.GAME_URL);
    const load = async () => {
      await p.reload();
      await p
        .getByRole("button", { name: /继续游戏/ })
        .first()
        .click();
      await p.locator(".second").waitFor();
      await p.waitForTimeout(1150);
    };
    const pic = async (name) =>
      p.screenshot({ path: out + "/" + name + ".jpg", quality: 85 });
    const btn = (id) => p.locator('[data-step="' + id + '"]');
    const read = () => p.locator(".puzzle").innerText();
    for (const k of ["shell", "stele", "emerge", "ash"]) {
      const s = JSON.parse(
        fs.readFileSync(
          "/tmp/life-" + (k === "ash" ? "breath" : "blade") + "-" + k + ".json",
        ),
      );
      await p.evaluate(async (s) => {
        const { save } = await import("/src/save.ts");
        await save(s);
      }, s);
      await p.setViewportSize(
        k === "stele" || k === "ash"
          ? { width: 960, height: 600 }
          : { width: 1280, height: 720 },
      );
      await load();
      if (k === "emerge" || k === "ash") {
        await pic(k);
        if (k === "ash") await btn("disableLamp").click();
        else {
          if (await btn("apprentice").isDisabled()) {
            await p.locator("[data-menu=prepare]").click();
            await btn("work4").click();
            await p.waitForTimeout(600);
            if (await p.locator("[data-menu=back]").count())
              await p.locator("[data-menu=back]").click();
          }
          await btn("apprentice").click();
        }
      } else {
        await btn("sluiceTrial").click();
        await p.waitForTimeout(550);
        for (let i = 0; i < 12; i++) {
          const opts = await p
            .locator("[data-step]")
            .evaluateAll((ns) =>
              ns.map((x) => [x.dataset.step, x.innerText, x.disabled]),
            );
          const a = await solution(p, opts, k, "", async () => {});
          if (i === 2) {
            const x = await read();
            await load();
            if (x !== (await read())) throw Error(k + " lost progress");
            await pic(k);
          }
          const overflow = await p.evaluate(() =>
            [
              ...document.querySelectorAll(
                ".words,.puzzle,.response,.action-bank",
              ),
            ]
              .filter(
                (x) =>
                  x.scrollHeight > x.clientHeight + 4 ||
                  x.scrollWidth > x.clientWidth + 4,
              )
              .map((x) => x.className),
          );
          if (overflow.length) console.log(k, a, overflow);
          if (a === "verify") {
            await btn(a).press("Enter");
            break;
          }
          const n = +a.slice(3),
            move = (i) =>
              p.locator(".device .piece").nth(i).locator("button").click();
          if (k === "shell") await move(Math.floor(n / 3));
          await move(k === "shell" ? n % 3 : n);
          await p.waitForTimeout(430);
        }
      }
      await p.waitForTimeout(1250);
      if (await p.locator(".puzzle").count()) throw Error(k + " unfinished");
      console.log(k, await p.locator(".response").innerText());
      await pic(k + "-end");
      if (k === "shell") {
        await btn("crab").click();
        await p.waitForTimeout(1150);
        await pic("crab");
      }
    }
  } finally {
    await browser.close();
  }
})();
