// Run Electron against local Vite. Check the first spring expedition at public-command checkpoints.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const out = path.resolve("docs/verification/spring-pressure");
const url = "http://127.0.0.1:" + (Number(process.argv[2]) || 5294) + "/";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
app.setPath("userData", fs.mkdtempSync(path.join(require("node:os").tmpdir(), "xxrs-spring-")));
app.commandLine.appendSwitch("force-device-scale-factor", "1");
app.on("window-all-closed", () => {});
app.whenReady().then(async () => {
  const w = new BrowserWindow({width:1280,height:720,useContentSize:true,show:false,
    webPreferences:{offscreen:true,backgroundThrottling:false,paintWhenInitiallyHidden:true}});
  const v = w.webContents;
  const run = js => v.executeJavaScript(js,true);
  const until = async js => {
    for(let i=0;i<150;i++) {
      if(await run(js)) return;
      await wait(120);
    }
    throw Error(js+" "+await run("document.body.innerText.slice(-640)"));
  };
  const click = async text => {
    const el = '[...document.querySelectorAll("button")].find(b=>!b.disabled&&b.textContent.includes('+JSON.stringify(text)+'))';
    await until('!!'+el);
    await run(el+'.click()');
  };
  fs.mkdirSync(out,{recursive:true});
  await v.loadURL(url);
  await until('!!document.querySelector("button")');
  const picture = async name => {
    // A hidden offscreen window can defer lazy thumbnails indefinitely. Request the visible art before capture.
    await run('document.querySelectorAll("img").forEach(i=>{if(i.getClientRects().length)i.loading="eager"})');
    await until('[...document.querySelectorAll("img")].every(i=>i.loading!=="eager"||i.complete)');
    await wait(500);
    const image = await new Promise(resolve=>{
      v.once("paint",(_,__,frame)=>resolve(frame));
      v.invalidate();
    });
    const file = path.join(out,name+".jpg");
    fs.writeFileSync(file+".tmp",image.toJPEG(93));
    fs.renameSync(file+".tmp",file);
  };
  async function load(key) {
    await run(`(async () => {
      const {springStart, springRun} = await import('/tools/spring-pressure.ts');
      const {validState} = await import('/src/core.ts');
      const {save} = await import('/src/save.ts');
      const {writeStoryPreference} = await import('/src/scene2d/story-preference.ts');
      const base = springStart("blade","sword");
      const key = "${key}";
      const {steps,finish} = springRun(base, key === "rushed" ? "strike" : "read", key === "loss" ? "force" : "herbs");
      const s = key === "entry" ? base : key === "loss" ? finish : key === "crossing" ? steps.find(t=>t.qiJourney.node===2)
        : key === "snake" ? steps.find(t=>t.qiJourney.node===3&&t.qiJourney.duel?.turn===1) : steps[1];
      if (!validState(s)) throw Error("invalid " + key);
      await save(s);
      writeStoryPreference(s,"qi",localStorage);
    })()`);
    await v.loadURL(url);
    await click("继续游戏");
    await until('!!document.querySelector(".qi-stage")');
    await wait(600);
  }
  async function inspect(name,selector) {
    await until('!!document.querySelector('+JSON.stringify(selector)+')');
    await wait(650);
    await picture(name);
    const covered = await run(`[...document.querySelectorAll('${selector} button:not(:disabled)')].filter(b=>{
      const r=b.getBoundingClientRect();
      return r.width && [r.top+3,r.bottom-3].some(y=>!b.contains(document.elementFromPoint(r.x+r.width/2,y)));
    }).map(b=>b.innerText)`);
    console.log(name,covered);
    if(covered.length)throw Error("Covered choices at "+name);
  }
  for(const key of process.argv.includes("--auto-only") ? [] : ["badger","rushed","snake","loss","entry","crossing"]){
    await load(key);
    if(key==="entry"||key==="crossing"){
      await run('document.querySelector(\'[data-hotspot="journey"]\').click()');
      await inspect(key,key==="entry"?".spring-entry":".spring-current");
    } else if(key==="loss"){
      await inspect(key,".spring-retry");
      await click("查看入谷办法");
      await until('!!document.querySelector(".spring-entry")');
    } else {
      await inspect(key,".combat-bar");
      if(key==="snake" || key==="badger"){
        await click("功法与御器");
        await inspect(key==="snake"?"arts":"badger-arts",".combat-bar");
      }
    }
  }
  await load("entry");
  async function fight() {
    await click("自动斗法");
    await click("开始斗法");
    await click("4×");
    await click("回到现场");
    await until('!!document.querySelector(\'[data-hotspot="journey"]\')');
  }
  await run('document.querySelector(\'[data-hotspot="journey"]\').click()');
  await click("药理护身");
  await click("动身前往");
  await click("进入药谷淬脉泉");
  await fight();
  await run('document.querySelector(\'[data-hotspot="journey"]\').click()');
  await until('document.querySelector(".spring-current")?.innerText.includes("37")');
  await click("草药护脉");
  await fight();
  const result = await run(`(async()=>{
    const {load} = await import('/src/save.ts');
    const {state:s,recovered} = await load();
    return [recovered,s.qiJourney.essence,s.month,s.herbs,s.injury];
  })()`);
  console.log("auto", result);
  if(JSON.stringify(result)!=="[false,true,73,9,0]") throw Error("Unexpected auto result");
  app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
