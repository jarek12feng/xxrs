// Run Electron against local Vite. Same foundation duel, controlled training and equipped relics.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const out = path.resolve("docs/cultivation-echo-20261213");
const url = "http://127.0.0.1:" + (Number(process.argv[2]) || 5294) + "/";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
app.setPath("userData", fs.mkdtempSync(path.join(require("node:os").tmpdir(), "xxrs-echo-")));
app.commandLine.appendSwitch("force-device-scale-factor", "1");
app.on("window-all-closed", () => {});

async function prepare() {
  const {journeyPlayer,journeyCheckpoint} = await import("/tools/foundation-journey-checkpoint.ts");
  const {validState} = await import("/src/core.ts");
  const p = journeyPlayer(journeyCheckpoint("female",false,"wood","blade"));
  const training = structuredClone(p.state);
  training.journey.equipped = "vial";
  training.journey.relics.vial = 1;
  training.growth.training.blade = 1;
  training.stones = 60;
  training.herbs = 8;
  if (!validState(training)) throw Error("Invalid training setup");
  p.act({kind:"travel",destination:"ferry"});
  p.act({kind:"battle",battle:"well"});
  if (!p.state.foundationJourney.duel) throw Error(p.state.foundationJourney.last);
  return {training,initial:p.state};
}

async function laterDuel(realm) {
  const {validState,dispatch} = await import("/src/core.ts");
  const {save} = await import("/src/save.ts");
  let state, round;
  if (realm === 2) {
    const {seaPlayer,outerSeaCheckpoint,observeTide} = await import("/tools/outer-sea-checkpoint.ts");
    const {seaRound} = await import("/src/outer-sea/rules.ts");
    const p = seaPlayer(outerSeaCheckpoint());
    const sea = (kind,props={})=>p.send({type:"outerSea",action:{kind,...props}});
    p.work(40);
    p.herbs(16);
    sea("sail");
    sea("meet");
    observeTide(p.send);
    sea("pact",{pact:"share"});
    for(const kind of ["prepare","enter","fight"]) sea(kind);
    state = p.state;
    round = seaRound(state,"guard","springBind");
  } else {
    const {nascentCrossingCheckpoint} = await import("/tools/nascent-crossing-checkpoint.ts");
    const {arenaError,arenaRound} = await import("/src/social.ts");
    let s = structuredClone(nascentCrossingCheckpoint());
    s.herbs = 16;
    s.stones = 60;
    s.journey.equipped = "vial";
    s.journey.relics.vial = 2;
    for (const type of ["arenaScout","arenaStart"])
      s = dispatch(s,{type,id:"echo-"+type});
    if (!s.social.arena.duel) throw Error("Cannot enter arena "+arenaError(s)+" "+s.social.arena.wins);
    state = s;
    round = arenaRound(state,"endure","vialStream");
  }
  if (!round || !validState(state)) throw Error("Invalid high realm sample "+realm);
  await save(state);
  return {month:state.month,herbs:state.herbs,turn:round.battle.turn,player:round.battle.hp,enemy:round.battle.enemy,
    cost:round.herbs, art:realm===2?"springBind":"vialStream"};
}

async function sample(initial, main, rank, gear, grade, chosen) {
  const {validState} = await import("/src/core.ts");
  const {save} = await import("/src/save.ts");
  const {foundationTurn} = await import("/src/foundation-journey/combat.ts");
  const {combatArts} = await import("/src/combat/index.ts");
  const s = structuredClone(initial);
  s.journey.known = [...new Set([...s.journey.known,main])];
  s.journey.main = main;
  s.growth.training[main] = rank;
  s.journey.equipped = gear;
  s.journey.relics[gear] = grade;
  s.herbs = 8;
  if (!validState(s)) throw Error("Invalid control "+JSON.stringify([main,rank,gear,grade]));
  const art = chosen ?? (main === "blade" ? "swordRush" : main === "spring" ? "springBind" : "qiWave");
  const move = combatArts[art].move;
  if (main === "breath") {
    const {dispatch} = await import("/src/core.ts");
    const guard = dispatch(s, {id:"echo-guard", type:"foundationJourney",action:{kind:"move",move:"guard"}});
    if (!validState(guard) || guard.foundationJourney.duel?.effect !== "guard") throw Error("Cannot prepare");
    await save(guard);
    return {art, expected:foundationTurn(guard,move,art), month:guard.month, herbs:guard.herbs};
  }
  await save(s);
  return {art, expected:foundationTurn(s,move,art), month:s.month, herbs:s.herbs};
}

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
    await run('document.querySelectorAll(".manuals img").forEach(i=>{if(i.getClientRects().length)i.loading="eager"})');
    await until('[...document.querySelectorAll(".manuals img")].every(i=>i.loading!=="eager"||i.complete)');
    await wait(500);
    const image = await new Promise(resolve=>{
      v.once("paint",(_,__,frame)=>resolve(frame));
      v.invalidate();
    });
    fs.writeFileSync(path.join(out,name+".jpg"),image.toJPEG(93));
  };
  if (process.argv.includes("--realms")) {
    const narrow = process.argv.includes("--narrow");
    for (const realm of narrow ? [3] : [2,3]) {
      const spec = await run("("+laterDuel.toString()+")("+realm+")");
      console.log("realm",realm,spec);
      await v.loadURL(url);
      await click("继续游戏");
      if(realm===3 && !await run('!!document.querySelector(".arena-field")')) await click("返回听松擂台");
      if (narrow) {
        w.setContentSize(360,780);
        await wait(550);
      }
      await click("功法与御器");
      await wait(850);
      const button = 'document.querySelector(\'[data-combat-command="'+spec.art+'"]\')';
      await until(button+"?.disabled===false");
      await run(button+".click()");
      await until('!!document.querySelector(\'[data-phase="strike"] [data-realm-echo="'+realm+'"]\')');
      if (realm === 3) {
        const bounds = await run(`(()=>{
          const rect = sel => document.querySelector(".arena-field "+sel).getBoundingClientRect();
          const actor = rect(".combat-player"), floor = rect("[data-realm-echo]");
          const feet = actor.bottom, head = feet-Math.min(actor.width*640/427,actor.height);
          const title = rect(".combat-art span"), name = rect(".combat-player .combat-name");
          const bottle = rect(".tool-cast .hand-position");
          return {head,feet,title:title.bottom,name:name.top,ground:floor.bottom,bottle:bottle.top+bottle.height/2,
            skipGap:title.top-rect(".combat-skip button").bottom};
        })()`);
        console.log(bounds);
        if (Math.abs(bounds.ground-bounds.feet)>30 || bounds.bottle<bounds.head || bounds.bottle>bounds.feet ||
          bounds.title>bounds.head || bounds.name<bounds.feet || bounds.skipGap<0) throw Error("Actor alignment");
      }
      const frame = await new Promise(resolve=>{
        setTimeout(()=>{ v.once("paint",(_,__,f)=>resolve(f)); v.invalidate(); },72);
      });
      await wait(1500);
      const after = await run('import("/src/save.ts").then(async m=>(await m.load()).state)');
      const d = realm===2?after.outerSea.duel:after.social.arena.duel;
      if(!d || after.month!==spec.month || d.turn!==spec.turn || d.hp!==spec.player ||
          (d.enemy??d.enemyHp)!==spec.enemy || spec.herbs-after.herbs!==spec.cost)
        throw Error("High realm result diverged "+realm);
      fs.writeFileSync(path.join(out,realm===2?"golden.jpg":narrow?"nascent-narrow.jpg":"nascent.jpg"),frame.toJPEG(92));
    }
    return app.quit();
  }
  const {initial,training} = await run("("+prepare.toString()+")()");
  if (!process.argv.includes("--battle-only")) {
    await run('import("/src/save.ts").then(m=>m.save('+JSON.stringify(training)+'))');
    await v.loadURL(url);
    await click("继续游戏");
    await click("功法 K");
    await until('!!document.querySelector(".manual-slots button")');
    await run('document.querySelector(".manual-slots button").click()');
    await until('!!document.querySelector(".training-preview .practice-preview")');
    await picture("training");
    const sample = await run('document.querySelector(".training-preview .practice-preview").innerText');
    await click("研修听松剑经");
    await until('!!document.querySelector(".practice-gain")');
    const receipt = await run('document.querySelector(".practice-gain").innerText');
    console.log({sample,receipt});
    if (!sample.includes("截断反击") || !receipt.includes("截断反击") ||
      !sample.includes("+20") || !receipt.includes("360 → 380")) throw Error("Training preview mismatch");
    await picture("receipt");
    if (process.argv.includes("--training-only")) return app.quit();
  }
  const results = [], clips = [];
  const groups = [
    ["entry","blade",0,"sword",1], ["trained","blade",1,"sword",1], ["master","blade",2,"sword",1],
    ["refined","blade",2,"sword",2], ["spring","spring",2,"vial",2], ["breath","breath",2,"vial",2],
    ["vial","spring",2,"vial",2,"vialStream"],
  ];
  for (const [name,...setup] of groups) {
    const spec = await run("("+sample.toString()+")("+JSON.stringify(initial)+","+setup.map(x=>JSON.stringify(x)).join(",")+")");
    if (!spec.expected) throw Error("No forecast "+name);
    await v.loadURL(url);
    await click("继续游戏");
    await click("功法与御器");
    const button = 'document.querySelector(\'[data-combat-command="'+spec.art+'"]\')';
    await until(button+'?.disabled === false');
    await run('document.fonts.ready.then(()=>true)');
    await until('[...document.querySelectorAll(".combat-field img")].every(i=>!i.getClientRects().length||i.complete)');
    await wait(500);
    const frames = [];
    function paint(_,__,frame) {
      const time = Date.now();
      if (time - (frames.at(-1)?.time ?? 0) >= 22) frames.push({time,image:frame.toJPEG(92)});
    }
    v.on("paint",paint);
    v.invalidate();
    await wait(180);
    const mark = await run(`new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error("No cast "+document.body.innerText.slice(-340))),6000);
      const observe=new MutationObserver(()=>{
        const field=document.querySelector('.combat-field[data-phase="strike"]');
        if (!field) return;
        clearTimeout(timeout);
        observe.disconnect();
        resolve({time:Date.now(),title:field.querySelector('.combat-art small')?.textContent,
          main:field.querySelector('[data-mastery]')?.dataset.mastery,rank:field.querySelector('[data-mastery]')?.dataset.rank,
          realm:field.querySelector('[data-realm-echo]')?.dataset.realmEcho,
          edge:!!field.querySelector('.honed-edge'),water:!!field.querySelector('.water-screen')});
      });
      observe.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-phase']});
      ${button}.click();
    })`);
    await wait(960);
    v.removeListener("paint",paint);
    console.log(name,mark,spec.expected.damage);
    const saved = await run('import("/src/save.ts").then(async m=>(await m.load()).state)');
    const d = saved.foundationJourney.duel, b = spec.expected.battle;
    if(!d || d.hp!==b.hp || d.enemy!==b.enemy || saved.month!==spec.month || saved.herbs!==spec.herbs-spec.expected.herbs)
      throw Error("Saved result diverged "+name);
    const rank = name === "vial" ? 0 : setup[1];
    if (mark.realm!=="1" || Number(mark.rank??0)!==rank || (rank && mark.main!==setup[0]) ||
      mark.title.includes("二阶") !== (name==="refined" || name==="vial") ||
      mark.edge!==(name==="refined") || mark.water!==(name==="vial")) throw Error("Missing growth "+name);
    if(await run('!!document.querySelector("[data-mastery],[data-realm-echo],.cast-inlay")')) throw Error("Leftover");
    const still = frames.filter(f=>f.time>=mark.time+80 && f.time<mark.time+238)
      .sort((a,b)=>Math.abs(a.time-mark.time-160)-Math.abs(b.time-mark.time-160))[0];
    if (!still) throw Error("Missed strike "+frames.map(f=>f.time-mark.time));
    fs.writeFileSync(path.join(out,name+".jpg"),still.image);
    let i = 0;
    for(let tick=0;tick<36;tick++) {
      const t = mark.time-330+tick*1000/30;
      while (frames[i+1]?.time<=t) i++;
      clips.push(frames[i].image);
    }
    results.push({name,setup,art:spec.art,title:mark.title,damage:spec.expected.damage,incoming:spec.expected.incoming,herbs:spec.expected.herbs});
  }
  for (let i=1;i<4;i++) {
    if(results[i].damage<=results[i-1].damage)throw Error("No progress at "+results[i].name);
  }
  fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(results,null,2)+"\n");
  const encode = require("node:child_process").spawnSync(process.env.FFMPEG || require("ffmpeg-static"),
    ["-loglevel","error","-y","-f","mjpeg","-framerate","30","-i","pipe:0","-an","-c:v","libx264",
      "-threads","2","-crf","17","-preset","veryfast","-pix_fmt","yuv420p","-movflags","+faststart",path.join(out,"growth.mp4")],
    {input:Buffer.concat(clips),windowsHide:true});
  if(encode.status!==0)throw encode.error ?? Error(encode.stderr.toString());
  app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
