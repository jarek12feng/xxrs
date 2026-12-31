const { chromium } = require("playwright");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");

// Replay one male sword route in a clean Chrome profile. No save injection.
const demo = process.argv.includes("--demo");
const path = process.env.OUT;
const route = `blade pledge auto teach push auto save wage learn yes
sit yes sit yes sit sit sit orbit wait pass training medicine auto enter go auto
fight auto auto pull sell refine contest auto sword sit sit yes
sit sit training wander auto enter share guard copy flow give chase auto bind
enter auto auto help brace self work pick work core refine base work job8 base
sit sit sit sit sit pill pulse0 pulse0 pulse1`;

async function check(browser) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
  page.setDefaultTimeout(15000);
  const body = () => page.locator("body").innerText();
  const click = async title => {
    await page.getByRole("button", { name: new RegExp(title) }).first().click();
    await page.waitForTimeout(190);
  };
  const go = async id => {
    const current = page.locator('[data-step="' + id + '"]');
    if (id === "auto") await current.filter({ hasNotText: "暂停" }).click();
    else await current.click();
    await page.waitForTimeout(150);
    if (id === "auto")
      await page.waitForFunction(() => {
        const b = document.querySelector('[data-step="auto"]');
        return !b || (!b.disabled && !b.innerText.includes("暂停"));
      });
  };
  const capture = async id => {
    if (path) {
      mkdirSync(path, { recursive: true });
      await page.screenshot({ path: join(path, id + ".jpg"), quality: 86 });
    }
  };
  await page.goto(process.env.GAME_URL || "http://127.0.0.1:4173/");
  await click("新的旅程");
  await page.locator("#name").fill("周云岫");
  await page.locator("#birth-seed").fill("1937");
  for (const label of ["识草", "踏入仙途", "十四岁"]) await click(label);
  for (const id of ["look", "boat", "ashore"]) await go(id);
  for (const part of `@origin 把药包挪 @origin 放缓呼吸 @uphill 不愿受困 听船家回话 看向岸边
    @basket 我叫周云岫 正要上山 @exit 好，劳烦 @medicine 跟温蘅学配药 文火温药 @exit
    @rope 循红绳走 @gate 散药缓阵 带回成株 暂不拜师 把左绳 与药队立约`.split(/\s+/)) {
    if (part.startsWith("@")) {
      await page.locator('[data-object="' + part.slice(1) + '"]').first().click();
      await page.waitForTimeout(240);
    } else await click(part);
  }
  for (const id of route.split(/\s+/)) {
    if (id === "chase") {
      assert.match(await body(), /追到青嶂关/);
      await capture("chase");
    }
    if (id === "bind") {
      await page.locator('[data-step="bind"]').waitFor();
      assert.match(await body(), /段厉/);
      await capture("bind");
    }
    await go(id);
    if (id === "chase") {
      assert.match(await body(), /段厉/);
      await capture("duel");
    }
  }
  await page.locator('[data-step="cart"]').waitFor();
  assert.match(await body(), /险弯/);
  await capture("flight");
  await go(demo ? "cart" : "pei");
  if (demo) {
    await page.getByRole("button", { name: "重返御剑前" }).waitFor();
    await capture("demo-cart");
    await page.reload();
    await click("继续游戏");
    await click("重返御剑前");
    await go("home");
    await page.getByRole("button", { name: "重返御剑前" }).waitFor();
    await capture("demo-home");
  } else {
    await go("next");
    const prelude = page.locator(".arrival-verse .verse-page");
    await prelude.waitFor();
    await capture("volume-two");
    await prelude.click();
    await page.locator(".second h1").filter({ hasText: "试剑坡" }).first().waitFor();
    await page.reload();
    await click("继续游戏");
    await page.locator(".second h1").filter({ hasText: "试剑坡" }).first().waitFor();
    await capture("second");
  }
  assert.deepEqual(errors, []);
  console.log((await body()).slice(0, 300));
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try { await check(browser); } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
