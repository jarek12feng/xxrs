const { chromium } = require("playwright");
const { join } = require("node:path");
const { readFileSync } = require("node:fs");
const assert = require("node:assert/strict");
const dir = process.env.OUT;
async function check(browser) {
  const page = await browser.newPage({viewport:{width:1280,height:720},reducedMotion:"reduce"});
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if(r.status()>=400) errors.push(r.url()); });
  page.on("dialog", dialog => dialog.accept());
  page.setDefaultTimeout(25000);
  page.setDefaultNavigationTimeout(120000);
  const find = s => page.locator(s);
  const actorAboveChoices = async () => {
    const label = await find(".actor-body span").boundingBox();
    const box = await find(".confirm").boundingBox();
    assert.ok(label.y + label.height <= box.y);
  };
  const snap = async name => {
    await page.waitForTimeout(280);
    await page.screenshot({path:join(dir,name+".jpg"),quality:88});
  };
  async function load(key) {
    const path = join(dir,key+".json");
    const s = JSON.parse(readFileSync(path));
    const selector = '.second[data-stage="'+(s.high || s.second).scene+'"][data-turn="'+s.qiJourney.volume.step+'"]';
    await find('input[type=file][accept=".json"]').first().setInputFiles(path);
    await page.locator('.title-screen .primary, '+selector).first().waitFor();
    if (await find('.title-screen .primary').isVisible()) await find('.title-screen .primary').click();
    await find(selector+' .view-field').waitFor();
    await find('.view-land.changing').waitFor({state:"hidden"});
    await page.waitForTimeout(200);
    console.log(key, await find('.view-field h1').innerText());
  }
  const key = k => page.keyboard.press(k);
  const focus = sel => find(sel+":focus").waitFor({timeout:3500});
  const turn = () => find(".second").getAttribute("data-turn");
  const prop = id => '[data-field="'+id+'"]';
  const commit = id => '[data-commit="'+id+'"]';
  const step = id => '[data-step="'+id+'"]';
  async function preview(id, keyboard=false) {
    const before=await turn();
    if(keyboard) await find(prop(id)).press("Enter");
    else await find(prop(id)).click();
    await find('.confirm').waitFor();
    await focus(commit(id));
    assert.equal(await turn(),before);
    return find(".confirm").innerText();
  }
  async function cancel(id) {
    await key('Escape');
    await focus(prop(id));
    assert.equal(await find(".confirm").count(),0);
  }
  async function advance(sel) {
    const before=await turn();
    await find(sel).click();
    await find('.second[data-turn="'+before+'"]').waitFor({state:"detached",timeout:10000});
    console.log(sel,await find('.second').getAttribute('data-stage'),await turn());
  }
  async function inspect(first) {
    const actor='.view-field button[data-actor]';
    const words=await find('.view-field .words').innerText();
    await find(actor).first().click();
    await focus(step(first));
    await key('ArrowDown');
    assert.equal(await find(step(first)+':focus').count(),0);
    await key('ArrowUp');
    await focus(step(first));
    assert.equal(await find('.view-field .words').innerText(),words);
    await key('Escape');
    await focus(actor);
  }
  async function resume(stage) {
    await page.reload();
    await find('.title-screen .primary').click();
    await find('.second[data-stage="'+stage+'"] .view-field').waitFor();
    console.log("resumed",stage);
  }
  async function wide() {
    await page.setViewportSize({width:1920,height:1080});
    await page.emulateMedia({reducedMotion:"no-preference"});
    await load("s-trial");
    await snap("trial");
    await advance(step("test"));
    await snap("trial-fight");
    for(const [scene,id] of [["s-ring","strike"],["h-contest","discern"],["h-storm1","guard"]]) {
      await load(scene+"-fight");
      await page.waitForTimeout(500);
      await advance(step(id));
      const move = await find(".view-field").getAttribute("data-stroke");
      console.log(scene,id,move);
      await snap(scene+"-"+id);
      if (scene!=="h-storm1") assert.ok([id,"miss","recoil"].includes(move));
    }
    await load("h-stele");
    await preview("raceMap",true);
    await actorAboveChoices();
    await snap("wide-stele");
    await cancel("raceMap");
    await load("h-beyond");
    await preview("ascend");
    await page.waitForTimeout(880);
    await snap("wide-gate");
    await cancel("ascend");
  }
  async function play() {
    await load('s-peak');
    await inspect('askHead');
    await load('s-inherit');
    for(const id of ['blade','spring','breath']) {
      await preview(id,true);
      await find('.school-form').waitFor({timeout:3500});
      await snap('form-'+id);
      await cancel(id);
    }
    await preview('blade');
    await advance(commit('blade'));
    await resume("trial");
    await load('s-pact');
    assert.match(await preview('yield'),/240 石/);
    for(const id of ['defend','steal','leave']) assert.equal(await find(commit(id)).count(),1);
    await snap("jade");
    await actorAboveChoices();
    await key('ArrowDown');
    await focus(commit('defend'));
    await cancel("yield");
    await preview("yield");
    await advance(commit("yield"));
    await snap("jade-after");
    await load("h-question");
    assert.match(await preview("blade"),/七个名字/);
    await cancel("blade");
    assert.match(await preview("proof"),/半印/);
    await snap("fire");
    await advance(commit("proof"));
    await snap("proof-after");
    await load("h-stele");
    assert.match(await preview("raceMap"),/还差/);
    assert.ok(await find(commit("readWithSu")).isDisabled());
    await key('ArrowDown');
    await focus(commit("trace"));
    await snap("stele");
    await actorAboveChoices();
    await cancel("raceMap");
    await load("h-oldBlade");
    await preview("handSword");
    await snap("pupil");
    await advance(commit("handSword"));
    for(const name of ["keys","middle"]) {
      await load("h-"+name);
      assert.match(await preview("grow"),/上品/);
      await snap("cultivate-"+name);
      await cancel("grow");
    }
    await preview("grow",true);
    await advance(commit("grow"));
    await snap("cultivate-after");
    await load("h-windLetter");
    await preview("openLetter");
    await snap("letter");
    await advance(commit("openLetter"));
    await snap("letter-after");
    await load("h-crossing");
    assert.match(await preview("lendLamp"),/只能用一次/);
    await snap("lamp");
    await advance(commit("lendLamp"));
    for(const scene of ['s-ring','h-contest','h-north','h-mark']) {
      await load(scene+'-fight');
      assert.equal(await find('.force').count(),2);
      await inspect('guard');
      await find(step("auto")).focus();
      await focus(step("auto"));
      await key("ArrowUp");
      const box = await find('[data-step]:focus').boundingBox();
      assert.ok(box.y+box.height<=720);
      await snap(scene+"-end");
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.waitForTimeout(450);
      await advance(step(scene==='h-north'?'strike':'guard'));
      if (scene==='s-ring'||scene==='h-contest')
        await find('.view-field[data-stroke="guard"]').waitFor({timeout:2000});
      await page.screenshot({path:join(dir,scene+"-move.jpg")});
      console.log("gesture",await find('.view-field').getAttribute("data-stroke"));
      await snap(scene+"-after");
      await page.emulateMedia({reducedMotion:"reduce"});
      if(await find(step("auto")).isVisible()){
        await find(step("auto")).click();
        await find('.second.fighting').waitFor({state:'hidden',timeout:25000});
        await snap(scene+"-result");
      }
    }
    await load("h-beyond");
    assert.match(await preview("ascend"),/回身授道/);
    await snap("gate-still");
    await cancel("ascend");
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.waitForTimeout(480);
    const start=await find('.approach').boundingBox();
    await preview("ascend",true);
    await snap("stride");
    await page.waitForTimeout(660);
    await snap("gate");
    assert.ok((await find('.approach').boundingBox()).x > start.x + 110);
    await page.emulateMedia({reducedMotion:"reduce"});
    await advance(commit("ascend"));
    await resume("finish");
    await snap("end");
  }
  try {
    await page.goto(process.env.GAME_URL);
    await find('.title-screen').waitFor();
    if (process.argv.includes("--check")) await play();
    else if (process.argv.includes("--wide")) await wide();
    else for(const key of process.argv.slice(2)) {
      await load(key);
      await snap(key);
    }
    assert.deepEqual(errors,[]);
  } catch(e) {
    console.error(errors,(await find('body').innerText()).slice(0,500));
    await snap("error");
    throw e;
  }
}
(async()=>{
  const browser=await chromium.launch({channel:"chrome",headless:true});
  try { await check(browser); } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
