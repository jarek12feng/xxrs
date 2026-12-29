const { chromium } = require("playwright"),
  shots = require(process.argv[2]),
  out = process.argv[3];
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({
      viewport: { width: 1280, height: 720 },
      reducedMotion: "no-preference",
    });
    p.setDefaultTimeout(6000);
    p.on("pageerror", console.error);
    p.on("response", (r) => {
      if (r.status() >= 400 && !r.url().endsWith("favicon.ico"))
        console.log(r.url());
    });
    const load = async () => {
      await p.reload();
      await p
        .getByRole("button", { name: /继续游戏/ })
        .first()
        .click();
      await p.locator(".second").waitFor();
      await p.waitForTimeout(200);
    };
    await p.goto(process.env.GAME_URL);
    await p.waitForTimeout(800);
    for (const [k, { s, actions }] of Object.entries(shots)) {
      await p.evaluate(async (s) => {
        const { save } = await import("/src/save.ts");
        await save(s);
      }, s);
      await load();
      await p.setViewportSize(
        k === "bridge" || k === "solitaire" || k === "cliffDuel"
          ? { width: 960, height: 600 }
          : { width: 1280, height: 720 },
      );
      let count = 0;
      for (const a of actions) {
        let btn = p.locator('[data-step="' + a + '"]');
        if (a.startsWith("sign")) btn = p.locator(".sign").nth(+a.slice(-1));
        const turn = await p.locator(".second").getAttribute("data-turn");
        if (
          a === "study" ||
          a === "verify" ||
          a.startsWith("set") ||
          a === "sign2"
        ) {
          const boxes = await p.evaluate(() =>
            [
              ...document.querySelectorAll(
                ".sign,.puzzle,.action-bank,.words,.response",
              ),
            ]
              .filter((e) => {
                let r = e.getBoundingClientRect();
                return (
                  !e.contains(
                    document.elementFromPoint(
                      r.x + r.width / 2,
                      r.y + r.height / 2,
                    ),
                  ) ||
                  e.scrollWidth > e.clientWidth + 3 ||
                  e.scrollHeight > e.clientHeight + 4
                );
              })
              .map(
                (e) =>
                  e.className + " " + e.scrollHeight + "/" + e.clientHeight,
              ),
          );
          if (boxes.length) console.log(k, a, boxes);
        }
        if (a.startsWith("set") && count++ === 1) {
          await p.screenshot({ path: out + "/" + k + ".jpg" });
          if (k === "maze") {
            const t = await p.locator(".puzzle").innerText();
            await load();
            if (t !== (await p.locator(".puzzle").innerText()))
              throw Error("lost draft");
          }
        }
        if (a === "verify") await btn.press("Enter");
        else if (
          a.startsWith("set") &&
          ["bridge", "maze", "solitaire"].includes(k)
        ) {
          const n = +a.slice(3),
            d = k === "bridge" ? 5 : 16;
          const move = (i) =>
            p.locator(".device .piece").nth(i).locator("button").click();
          if (k !== "maze" && !(k === "bridge" && n % 5 === Math.floor(n / 5)))
            await move(Math.floor(n / d));
          await move(n % d);
        } else await btn.click();
        await p.waitForFunction(
          (t) => document.querySelector(".second")?.dataset.turn !== t,
          turn,
        );
        await p.waitForTimeout(265);
      }
      if (actions.length && (await p.locator(".puzzle").count()))
        throw Error(k + " failed");
      console.log(k, "=>", await p.locator("h1").first().innerText());
      await p.waitForTimeout(1250);
      await p.screenshot({ path: out + "/" + k + "-end.jpg" });
    }
  } finally {
    await b.close();
  }
})();
