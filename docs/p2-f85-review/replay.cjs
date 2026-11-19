const { chromium } = require(process.env.PLAYWRIGHT || "playwright-core");
const assert = require("node:assert/strict");
const save =
  process.env.SAVE ||
  require("node:path").join(__dirname, "normal-month994.json");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: {
        width: Number(process.env.WIDTH || 1440),
        height: Number(process.env.HEIGHT || 810),
      },
      reducedMotion: "reduce",
    });
    page.on("dialog", (d) => d.accept());
    const btn = (name) =>
      page
        .getByRole("button", { name, exact: typeof name === "string" })
        .first();
    const click = async (name) => {
      await btn(name).click();
      await page.waitForTimeout(210);
    };
    const spot = (id) => page.locator('[data-hotspot="' + id + '"]');
    const hot = async (id) => {
      await spot(id).click();
      await page.waitForTimeout(210);
    };
    const continued = async () => {
      await page.reload();
      await click(/继续游戏/);
    };
    const read = () =>
      page.evaluate(
        () =>
          new Promise((resolve, reject) => {
            const open = indexedDB.open("cultivation-life");
            open.onerror = () => reject(open.error);
            open.onsuccess = () => {
              const db = open.result,
                tx = db.transaction("saves"),
                req = tx.objectStore("saves").get("current");
              tx.oncomplete = () => {
                db.close();
                resolve(req.result);
              };
              tx.onerror = () => {
                db.close();
                reject(tx.error);
              };
            };
          }),
      );
    const shot = async (name) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: process.env.SHOTS + "/" + name + ".jpg",
          quality: 86,
        });
    };
    const go = async (to, label) => {
      await click("地图 M");
      await page.getByLabel("目的地").selectOption(to);
      await click(/动身前往/);
      await click("进入" + label);
    };
    const err = [];
    page.on("pageerror", (e) => err.push(e.message));
    await page.goto(process.env.URL || "http://127.0.0.1:59285");
    await page.locator("input[type=file]").setInputFiles(save);
    await click(/继续游戏/);
    assert.match(await spot("freight-boatman").innerText(), /陶泊/);
    assert.match(await spot("encounter").innerText(), /程砚/);
    await shot("landing");
    await hot("encounter");
    const bubble = page.locator('[aria-label="人物对白"]');
    assert.match(await bubble.innerText(), /程砚/);
    assert.equal(await btn(/问陶泊/).count(), 0);
    await hot("freight-boatman");
    await shot("question");
    assert.equal(
      await page.locator(".foundation-player").getAttribute("data-facing"),
      "-1",
    );
    const before = await read();
    assert.equal(before.secretPact.story.askedBoatman, false);
    await click(/问陶泊/);
    const reply = page.getByRole("region", { name: "回船货损" });
    assert.match(await reply.innerText(), /抛了两筐海货/);
    assert.equal(await bubble.getAttribute("data-speaker"), "freight-boatman");
    assert.match(await bubble.innerText(), /记在我名下/);
    await shot("answer");
    await hot("encounter");
    assert.match(await bubble.innerText(), /程砚/);
    assert.equal(await reply.count(), 0);
    await continued();
    await hot("freight-boatman");
    assert.match(await reply.innerText(), /两筐海货/);
    assert.equal(await btn(/问陶泊/).count(), 0);
    const after = await read();
    const account = (s) => [
      s.month,
      s.stones,
      s.herbs,
      s.injury,
      s.seed,
      s.foundationJourney.cultivation,
      s.foundationJourney.rescue,
    ];
    assert.deepEqual(account(before), account(after));
    assert.equal(after.secretPact.story.askedBoatman, true);
    await go("estate", "晴川药庄");
    await go("frontier", "云外古道");
    await continued();
    await hot("freight-boatman");
    assert.match(await reply.innerText(), /两筐海货/);
    assert.equal(await btn(/问陶泊/).count(), 0);
    await shot("return");
    const final = await read();
    assert.equal(final.month, 1004);
    assert.equal(final.secretPact.story.askedBoatman, true);
    assert.deepEqual(err, []);
    console.log(
      "PASS F85",
      account(after),
      account(final),
      final.secretPact.story,
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
