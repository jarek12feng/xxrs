// Run Electron against local Vite. Check the opening route at public-command checkpoints.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const out = path.resolve("docs/verification/opening-pace");
const url = "http://127.0.0.1:" + (Number(process.argv[2]) || 5294) + "/";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
app.setPath("userData", fs.mkdtempSync(path.join(require("node:os").tmpdir(), "xxrs-echo-")));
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
    fs.writeFileSync(path.join(out,name+".jpg"),image.toJPEG(93));
  };
  const clickEl = async selector => {
    const el = "document.querySelector("+JSON.stringify(selector)+")";
    await until(el+"?.getClientRects().length && !"+el+".disabled");
    await run(el+".click()");
    await wait(420);
  };
  const load = async (key, main = "spring") => {
    const actual = await run(`(async () => {
      const {openingRun} = await import('/tools/opening-pace.ts');
      const {validState} = await import('/src/core.ts');
      const {save} = await import('/src/save.ts');
      const r = openingRun("${main}", true);
      const s = "${key}" === "studied" ? r.steps[r.steps.findIndex(t => t.input.type === "supplies") - 1].game : r["${key}"];
      if (!validState(s)) throw Error("invalid " + "${key}");
      await save(s);
      return [s.month,s.stones,s.herbs,s.study,s.growth.training["${main}"]];
    })()`);
    console.log(key,main,actual);
    await v.loadURL(url);
    await click("继续游戏");
    await until('!!document.querySelector(".story-scenes,.cultivation-room")');
    await wait(450);
  };
  async function inspect(name) {
    await wait(700);
    if (["reserve", "supplies", "trained"].includes(name)) {
      const obscured = await run(`[...document.querySelectorAll(".market-departure button")].some(b => {
        const r = b.getBoundingClientRect();
        return !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      })`);
      if (obscured) throw Error("Covered departure action at " + name);
    }
    const info = await run(`[document.body.innerText.slice(-340), ...[...document.querySelectorAll(".narrative-inspector,.market-departure,.first-training,.opening-outing,.job-return,.first-training button")].filter(b=>b.getClientRects().length).map(b=>[b.className,Math.round(b.getBoundingClientRect().top),Math.round(b.getBoundingClientRect().bottom),b.scrollHeight-b.clientHeight])]`);
    console.log(name,JSON.stringify(info));
    await picture(name + "-1280");
  }
  if (!process.argv.includes("--gifts-only")) {
    await load("commission");
    await click("洞府修行");
    await inspect("outing");
    await clickEl(".cultivation-summary .opening-outing");
    await inspect("sort");
    await clickEl(".loop-job .job-accept button");
    await click("先分干湿");
    await click("挑出霉叶");
    await inspect("paid");
    await clickEl(".job-return");
    await inspect("deliver");
    await load("joined", "blade");
    await click("洞府修行");
    await clickEl(".cultivation-summary .opening-outing");
    await clickEl(".first-training summary");
    await inspect("prepare");
    await clickEl(".first-training .find-work");
    await inspect("study");
    await load("studied");
    await click("洞府修行");
    await clickEl(".cultivation-summary .opening-outing");
    await clickEl(".first-training summary");
    await inspect("reserve");
    await clickEl(".first-training .buy-herbs");
    await inspect("supplies");
    await clickEl(".first-training .train");
    await inspect("trained");
  }
  await load("finish");
  await click("洞府修行");
  await clickEl(".cultivation-summary .opening-outing");
  await inspect("gifts");
  const state = async () => run(`import('/src/save.ts').then(async ({load}) => {
    const s = (await load()).state;
    return [s.month, s.stones, s.herbs, s.journey.learning.relic, s.journey.equipped, s.expedition.cleared];
  })`);
  const check = async expected => {
    const actual = await state();
    console.log("record", actual);
    if (JSON.stringify(actual) !== JSON.stringify(expected)) throw Error("Expected "+JSON.stringify(expected));
  };
  await click("收下归元灵瓶");
  await click("知晓结果");
  await wait(700);
  await check([6,14,5,true,null,1]);
  const useAtArray = async text => {
    const button = '[...document.querySelectorAll(".array-actions button")].find(b=>!b.disabled&&b.textContent.includes('+JSON.stringify(text)+'))';
    await until('!!'+button);
    await run(button+'.scrollIntoView({block:"nearest"})');
    await wait(350);
    const pos = await run(`(() => {
      const b=${button};
      const r=b.getBoundingClientRect(), x=Math.round(r.x+r.width/2), y=Math.round(r.y+r.height/2);
      if (!b.contains(document.elementFromPoint(x,y))) throw Error("Covered "+b.textContent);
      return {x,y};
    })()`);
    for(const type of ["mouseDown","mouseUp"]) v.sendInputEvent({type,button:"left",clickCount:1,...pos});
    await wait(900);
  };
  await useAtArray("装配归元灵瓶");
  await check([6,14,5,true,"vial",1]);
  await inspect("equipped");
  await useAtArray("接住回流");
  await check([7,18,6,true,"vial",2]);
  await inspect("array");
  app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
