const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");

const school = process.argv[2] || "blade";
const scene = process.argv.includes("--scene");
const name = { blade: "听松剑经", spring: "长春诀", breath: "归元息" }[school];
assert(name);
const dir = process.env.OUT;
if (dir) mkdirSync(dir, { recursive: true });

async function check(browser) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 }, reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(120000);
  const body = () => page.locator("body").innerText();
  const button = label => page.getByRole("button", { name: new RegExp(label) }).first();
  const step = id => page.locator('[data-step="' + id + '"]');
  async function snap(label) {
    if (dir) await page.screenshot({ path: join(dir, school + "-" + label + ".jpg"), quality: 89 });
  }
  async function use(target, key = false) {
    if (key) await target.press("Enter");
    else await target.click();
    await page.waitForTimeout(230);
  }
  async function reload() {
    await page.reload();
    await use(button("继续游戏"));
    await page.waitForTimeout(320);
  }
  async function review() {
    const link = button("回看交锋");
    await use(link, true);
    const panel = page.locator('dialog[open][aria-labelledby="exchange-title"]');
    console.log(await panel.innerText());
    assert.equal(await panel.locator("li").count(), 3);
    await snap("review");
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    assert(await link.evaluate(el => el === document.activeElement));
  }
  try {
    await page.goto(process.env.GAME_URL || "http://127.0.0.1:5173/");
    await use(button("新的旅程"));
    await page.locator("#name").fill("周云岫");
    await page.locator("#birth-seed").fill("1937");
    for (const label of ["识草", "踏入仙途", "十四岁"]) await use(button(label));
    for (const id of ["look", "boat", "ashore"]) await use(step(id));
    for (const part of `@origin 把药包挪 @origin 放缓呼吸 @uphill 不愿受困 听船家回话 看向岸边
      @basket 我叫周云岫 正要上山 @exit 好，劳烦 @medicine 跟温蘅学配药 文火温药 @exit
      @rope 循红绳走 @gate 散药缓阵 带回成株 暂不拜师 把左绳 与药队立约`.split(/\s+/)) {
      await use(part.startsWith("@")
        ? page.locator('[data-object="' + part.slice(1) + '"]').first() : button(part));
    }
    if (scene && school === "blade") await page.emulateMedia({ reducedMotion: "no-preference" });
    if (scene) {
      for (const id of school === "blade" ? ["spring", "breath", "blade"] : [school]) {
        const sample = page.locator('[data-examine="' + id + '"]');
        await use(sample, true);
        await page.waitForTimeout(440);
        await snap(id === school ? "preview" : "preview-" + id);
        assert.equal(await page.locator(".rehearse").count(), 1);
        await page.keyboard.press("Escape");
        assert(await sample.evaluate(el => el === document.activeElement));
        assert.equal(await page.locator(".rehearse").count(), 0);
      }
    }
    await use(step(school));
    if (scene) {
      await step("pledge").waitFor();
      await page.waitForTimeout(450);
      const actor = page.locator(".actor-body");
      await actor.hover();
      await snap("hover");
      assert.equal(await actor.evaluate(el => getComputedStyle(el).outlineStyle), "none");
      await use(actor, true);
      assert(await step("fight").evaluate(el => el === document.activeElement));
      await page.keyboard.press("ArrowDown");
      assert(await step("pledge").evaluate(el => el === document.activeElement));
      await page.keyboard.press("Escape");
      assert(await actor.evaluate(el => el === document.activeElement));
    }
    assert((await page.locator(".response").innerText()).includes(name));
    await snap("school");
    await use(step(school === "breath" ? "fight" : "pledge"));
    if (scene) {
      await page.locator(".balance").waitFor();
      assert.match(await page.locator(".actor-body img").getAttribute("src"), /peizhufeng-step/);
      assert.equal(await page.locator(".force").count(), 2);
      assert.equal(await page.locator("[data-stroke]").count(), 0);
      await page.waitForTimeout(350);
    }
    await snap("start");
    if (school === "blade") {
      await use(step("swordRush"), true);
      if (scene) {
        await snap("strike-motion");
        await page.waitForTimeout(400);
        assert.equal(await page.locator(".hero-body").getAttribute("data-pose"), "attack");
      }
      assert.match(await step("swordRush").innerText(), /力竭/);
      await snap("risk");
      await use(step("discern"), true);
      if (scene) {
        await snap("discern-motion");
        assert.equal(await page.locator(".view-field").getAttribute("data-stroke"), "discern");
      }
      assert.match(await body(), /稳住最后一合/);
      await reload();
      if (scene) assert.equal(await page.locator("[data-stroke]").count(), 0);
      assert.match(await body(), /稳住最后一合/);
      await snap("third");
      await use(step("strike"), true);
    } else if (school === "breath") {
      for (let i = 0; i < 3; i++) await use(step("guard"));
      assert.match(await body(), /落败/);
    } else {
      await use(step("auto"), true);
      await button("回看交锋").waitFor();
    }
    await snap("result");
    await review();
    if (school !== "breath") await use(step("teach"));
    await use(step("brace"));
    if (scene) {
      await step("save").waitFor();
      await page.waitForTimeout(720);
      await snap("cart");
    }
    await use(step("save"));
    await snap("guard");
    await use(step("wage"));
    if (school !== "breath") {
      await use(step("gear"));
      await use(step("lantern"));
      assert.match(await body(), /护身诀→照夜篇/);
    }
    async function practice(id) {
      const book = page.locator(".desk .book");
      const confirm = page.locator(".desk .leaf button").first();
      const before = await page.locator(".volume-view header").innerText();
      await use(book);
      assert((await step(id).innerText()).includes(await confirm.innerText()));
      await snap(id + "-price");
      await page.keyboard.press("Escape");
      assert(await book.evaluate(el => el === document.activeElement));
      assert.equal(await page.locator(".volume-view header").innerText(), before);
      await use(book, true);
      assert(await confirm.evaluate(el => el === document.activeElement));
      await use(confirm, true);
      await page.waitForTimeout(480);
    }
    if (scene) await practice("learn");
    else await use(step("learn"));
    const text = await page.locator(".response").innerText();
    console.log(text);
    assert(text.includes(name) && text.includes("破敌") && text.includes("打坐通脉"));
    await snap("learn");
    await reload();
    assert.equal(await page.locator(".response").innerText(), text);
    await use(step("yes"));
    if (scene) await practice("sit");
    else await use(step("sit"));
    await snap("sit");
    assert.match(await body(), /修为 \+/);
    assert.deepEqual(errors, []);
  } catch (err) {
    console.log((await body()).slice(0, 640));
    await snap("failure");
    throw err;
  }
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try { await check(browser); } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
