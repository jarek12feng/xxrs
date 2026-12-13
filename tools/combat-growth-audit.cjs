// Run via Electron against local Vite, using a temporary save profile.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const output = path.resolve("docs/combat-growth-20261213");
const url = "http://127.0.0.1:" + (Number(process.argv[2]) || 5292) + "/";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
app.setPath("userData",fs.mkdtempSync(path.join(require("node:os").tmpdir(),"xxrs-growth-")));
app.commandLine.appendSwitch("force-device-scale-factor","1");
app.on("window-all-closed",()=>{});

async function checkpoints() {
  const {createGame,dispatch,validState} = await import("/src/core.ts");
  const {foundationStep} = await import("/tools/foundation-playthrough.ts");
  const {ascensionOptions} = await import("/src/ascension/rules.ts");
  function foundation() {
    for (const seed of [847293,42,123]) {
      let game = createGame("行功验收","wood",seed);
      const send = (intent,id) => dispatch(game,{...intent,id:"asc-"+id});
      for (let step = 0; step < 600; step++) {
        const intent = foundationStep(game,true,"medicine");
        if (intent.type === "break") break;
        game = send(intent,step);
      }
      game = send({type:"ascension",action:"start"},"begin");
      for (let step = 0; step < 3; step++) {
        const option = ascensionOptions(game).find(o => !o.error && o.strain === 0);
        if (!option) break;
        game = send({type:"ascension",action:option.id},"move"+step);
      }
      if (game.ascension?.step === 3 && validState(game) &&
          send({type:"ascension",action:"commit"},"probe").realm === 1) return game;
    }
    throw Error("Missing foundation checkpoint");
  }
  let s = createGame("陆知微","wood",42,"insightful","female");
  let kit;
  for (let i = 0; i < 500; i++) {
    const intent = foundationStep(s);
    if (intent.type === "learning") intent.equip = true;
    s = dispatch(s,{...intent,id:"growth-"+i});
    if (!validState(s)) throw Error("invalid step "+i);
    if (!kit && s.journey.main && !s.pending && !s.qiJourney.node && !s.social.scene) {
      // Controlled inventory for comparison only. The encounter uses an unmodified route.
      kit = structuredClone(s);
      kit.journey.relics.vial = kit.journey.relics.sword = 1;
      kit.journey.equipped = "vial";
      if (!kit.journey.known.includes("blade")) kit.journey.known.push("blade");
      if (!validState(kit)) throw Error("invalid kit");
    }
    if (s.qiJourney.duel && !s.qiJourney.trial && !s.qiJourney.valleyTrial) return {kit,first:s,ready:foundation()};
  }
  throw Error("No opening battle");
}

app.whenReady().then(async()=>{
  const w = new BrowserWindow({width:1280,height:720,useContentSize:true,show:false,
    webPreferences:{offscreen:true,backgroundThrottling:false,paintWhenInitiallyHidden:true}});
  const v = w.webContents;
  let latest;
  v.on("paint",(_event,_dirty,image)=>{latest=image});
  v.setFrameRate(30);
  const run = script => v.executeJavaScript(script,true);
  async function until(script) {
    const start = Date.now();
    while (Date.now()-start < 40000) {
      if (await run(script)) return;
      await wait(100);
    }
    throw Error(script+" "+await run("document.body.innerText.slice(-620)"));
  }
  async function click(label, scope = "") {
    const node = '[...document.querySelectorAll("'+scope+' button")].find(b=>!b.disabled && b.textContent.trim().includes('+JSON.stringify(label)+'))';
    await until("!!"+node);
    await run(node+".click()");
    await wait(180);
  }
  async function select(label,value) {
    await run('(()=>{const e=document.querySelector("[aria-label='+label+']"); e.value='+JSON.stringify(value)+';if(!e.value)throw Error("Unavailable option");e.dispatchEvent(new Event("change"))})()');
  }
  async function show(s) {
    await run('import("/src/save.ts").then(m=>m.save('+JSON.stringify(s)+'))');
    await v.loadURL(url);
    await click("继续游戏");
    await wait(1300);
  }
  async function shot(name, selector) {
    await until('!!document.querySelector("'+selector+'")');
    await run('document.fonts.ready.then(()=>true)');
    await wait(800);
    v.invalidate();
    await wait(360);
    const check = await run('(()=>{const e=document.querySelector("'+selector+'");const r=e.getBoundingClientRect();return {text:e.innerText,top:r.top,bottom:r.bottom,overflow:e.scrollWidth-e.clientWidth}})()');
    console.log(name,check);
    if (check.top < 0 || check.bottom > 720 || check.overflow > 0) throw Error("Clipped "+name);
    if (name === "result" && !check.text.includes("余势相同")) throw Error("Unexpected net vigor");
    if (name === "foundation" && !check.text.includes("破绽反击")) throw Error("Missing breakthrough trial");
    fs.writeFileSync(path.join(output,name+".jpg"),latest.toJPEG(94));
  }
  fs.mkdirSync(output,{recursive:true});
  await v.loadURL(url);
  await until('!!document.querySelector("button")');
  const {kit,first,ready} = await run("("+checkpoints.toString()+")()");
  await show(first);
  await click("自动斗法");
  await click("添一招");
  for (const [num,id] of [["一","vialStream"],["二","discern"],["三","strike"],["四","springBind"]])
    await select("起手第"+num+"招",id);
  await select("循环起点","1");
  await select("本场灵草上限","2");
  await click("开始斗法");
  await click("4×");
  await until('!!document.querySelector(".battle-settlement")');
  await shot("result",".battle-highlight");
  const end = await run('import("/src/save.ts").then(async m=>(await m.load()).state)');
  if (end.month!==first.month || end.herbs!==first.herbs-2 || end.qiJourney.duel) throw Error("Unexpected settlement");
  await show(kit);
  await click("储物袋");
  await click("听松灵剑",".inventory-panel");
  await click("装备",".item-detail");
  await shot("relic",".practice-gain");
  await show(kit);
  await click("功法 K");
  await click("听松剑经",".collection-grid");
  await click("装配听松剑经");
  await shot("manual",".practice-gain");
  await show(ready);
  await click("服丹叩关",".ascension-overlay");
  await shot("foundation",".feedback-layer .practice-gain");
  app.quit();
}).catch(error=>{console.error(error);app.exit(1)});
