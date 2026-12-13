// Electron against a local Vite server. Fixed encounter, only the equipped main differs.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const motion = process.argv.includes("--motion");
const out = path.resolve(motion ? "docs/style-motion-20261213" : "docs/style-duels-20261213");
const url = "http://127.0.0.1:" + (Number(process.argv[2]) || 5293) + "/";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
app.setPath("userData", fs.mkdtempSync(path.join(require("node:os").tmpdir(), "xxrs-style-")));
app.commandLine.appendSwitch("force-device-scale-factor", "1");
app.on("window-all-closed", () => {});

async function checkpoint() {
  const {createGame,dispatch,validState} = await import("/src/core.ts");
  const {foundationStep} = await import("/tools/foundation-playthrough.ts");
  let game = createGame("陆知微","wood",42,"insightful","female");
  for (let i = 0; i < 500; i++) {
    const intent = foundationStep(game);
    if (intent.type === "learning") intent.equip = true;
    game = dispatch(game, {...intent, id:"style-"+i});
    if (!game.qiJourney.duel || game.qiJourney.trial || game.qiJourney.valleyTrial) continue;
    // Controlled inventory. This is not a timing or affordability test.
    game.journey.known = [...new Set([...game.journey.known,"breath","spring","blade"])];
    if (!validState(game)) throw Error("Invalid test inventory");
    return game;
  }
  throw Error("Did not reach the first beast");
}

app.whenReady().then(async () => {
  const w = new BrowserWindow({width:1280,height:720,useContentSize:true,show:false,
    webPreferences:{offscreen:true,backgroundThrottling:false,paintWhenInitiallyHidden:true}});
  const v = w.webContents;
  if (motion) v.setAudioMuted(true);
  const run = js => v.executeJavaScript(js,true);
  const until = async js => {
    for (let i=0;i<320;i++) {
      if (await run(js)) return;
      await wait(100);
    }
    throw Error(js + " " + await run("document.body.innerText.slice(-490)"));
  };
  const click = async text => {
    const target = '[...document.querySelectorAll("button")].find(b=>!b.disabled && b.textContent.includes('+JSON.stringify(text)+'))';
    await until("!!"+target);
    await run(target+".click()");
  };
  const capture = async name => {
    await run("document.fonts.ready.then(()=>true)");
    await wait(600);
    const frame = await new Promise(resolve => {
      v.once("paint", (_,__,image) => resolve(image));
      v.invalidate();
    });
    fs.writeFileSync(path.join(out,name+".jpg"),frame.toJPEG(92));
  };
  fs.mkdirSync(out,{recursive:true});
  await v.loadURL(url);
  await until('!!document.querySelector("button")');
  const start = await run("("+checkpoint.toString()+")()");
  if (motion) await run('localStorage.setItem("xxrs-sound-v1",JSON.stringify({enabled:true,ambience:0,effects:0.35}))');
  const results = [];
  const clips = [];
  for (const main of ["blade","spring","breath"]) {
    start.journey.main = main;
    await run('import("/src/save.ts").then(m=>m.save('+JSON.stringify(start)+'))');
    await v.loadURL(url);
    await click("继续游戏");
    await click("自动斗法");
    if (main === "spring" && !motion) await capture("spring-zero");
    const layout = await run(`(async()=>{
      const panel=document.querySelector(".duel-plan");
      const budget=panel.querySelector("[aria-label=本场灵草上限]");
      if (budget.value!=="0") throw Error("herb permission carried over");
      budget.value="2";
      budget.dispatchEvent(new Event("change"));
      await new Promise(r=>requestAnimationFrame(r));
      const button=panel.querySelector("button.primary").getBoundingClientRect();
      return {strategy:panel.querySelector('.line button[aria-pressed=true]')?.textContent,
        first:panel.querySelector(".first-choice")?.textContent, hint:panel.querySelector(".style-opening")?.innerText,
        start:button.bottom,overflow:panel.scrollWidth-panel.clientWidth,scroll:panel.scrollHeight-panel.clientHeight};
    })()`);
    console.log(main,layout);
    if (layout.strategy!=="随主修" || layout.start>720 || layout.overflow>0) throw Error("Bad layout");
    if (motion) {
      clips.push(await require("./style-motion-capture.cjs").record({ main, v, out, run, wait, click, until }));
    } else {
      await capture(main+"-plan");
      await click("开始斗法");
      await click("跳至结算");
    }
    await until('!!document.querySelector(".battle-contribution,.duel-plan .warning")');
    const saved = await run('import("/src/save.ts").then(async m=>(await m.load()).state)');
    const report = await run(`(()=>{
      const box=document.querySelector(".battle-contribution");
      if(!box) throw Error(document.querySelector(".duel-plan .warning").textContent);
      box.open=true;
      return {summary:box.querySelector("summary").textContent,sequence:[...box.querySelectorAll("li")].map(e=>e.textContent)};
    })()`);
    const herbs = start.herbs-saved.herbs;
    if (!layout.first?.includes(report.sequence[0]?.split(" · ")[0])) throw Error("First move changed");
    if (saved.month!==start.month || herbs>2 || herbs<0 || saved.qiJourney.duel || !report.sequence.length)
      throw Error("Unexpected settlement");
    console.log(main,herbs,report);
    results.push({main,herbs,...report});
    await run('document.querySelector(".battle-contribution").scrollIntoView({block:"nearest"})');
    if (!motion) await capture(main+"-result");
  }
  if (motion) {
    const baseline = JSON.parse(fs.readFileSync("docs/style-duels-20261213/results.json","utf8"));
    if (JSON.stringify(results) !== JSON.stringify(baseline)) throw Error("Changed battle results");
    require("./style-motion-capture.cjs").encode(clips,out);
  }
  fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(results,null,2)+"\n");
  if (new Set(results.map(r=>r.sequence.join(","))).size!==3) throw Error("Identical routes");
  app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
