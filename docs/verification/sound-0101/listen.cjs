// Record the game's media outputs at their in-game levels, never the microphone.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const root = process.env.OUT;
const output = path.join(root,process.env.MIX || "field");
fs.mkdirSync(output, {recursive:true});
async function check(browser) {
  const page = await browser.newPage({viewport:{width:1280,height:720}});
  const errors = [], log = [];
  let samples = [];
  page.setDefaultTimeout(45000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{if(r.status()>=400)errors.push(r.url())});
  page.on("dialog",d=>d.accept());
  await page.exposeFunction("recordMix",bytes=>samples.push(Buffer.from(bytes,"base64")));
  await page.addInitScript(low=>{
    if(low) {
      localStorage.setItem("xxrs-sound-v1",JSON.stringify({enabled:false,effects:.12,ambience:.09}));
      localStorage.setItem("xxrs-local-music-volume",".14");
    }
    const play=HTMLMediaElement.prototype.play;
    let ctx,rec;
    const tracks=new Map();
    window.played=[];
    window.live=()=>Array.from(tracks).filter(([a])=>!a.paused && !a.muted && a.volume>0)
      .map(([a,id])=>id+"@"+a.volume.toFixed(3));
    HTMLMediaElement.prototype.play=function(){
      if(!tracks.has(this)){
        if(!ctx){
          ctx=new AudioContext({sampleRate:24000});
          rec=ctx.createScriptProcessor(2048,1,1);
          rec.onaudioprocess=e=>{
            const x=e.inputBuffer.getChannelData(0);
            const pcm=Int16Array.from(x,y=>Math.round(Math.min(1,Math.max(-1,y))*32767));
            window.recordMix(btoa(String.fromCharCode(...new Uint8Array(pcm.buffer))));
          };
          rec.connect(ctx.destination);
        }
        const node=ctx.createMediaElementSource(this);
        node.connect(rec);
        node.connect(ctx.destination);
        tracks.set(this,this.src.split("/").pop().split(".")[0]);
        this.addEventListener("playing",()=>window.played.push(tracks.get(this)));
        ctx.resume();
      }
      return play.call(this);
    };
  },!!process.env.LOW);
  const wait=ms=>page.waitForTimeout(ms);
  const button=name=>page.getByRole("button",{name,exact:true}).first();
  const find=sel=>page.locator(sel).first();
  const note=async(label)=>{
    const row=await page.evaluate(()=>({live:window.live(),played:window.played.splice(0),
      title:document.querySelector(".view-field h1")?.textContent}));
    log.push({label,...row});
    console.log(label,row.title,row.live.join(","),row.played.join(","));
    return row;
  };
  async function load(key){
    const file=path.join(root,key+".json");
    const s=JSON.parse(fs.readFileSync(file));
    const scene=(s.high||s.second||s.qiJourney.volume).scene;
    await find('input[type=file][accept=".json"]').setInputFiles(file);
    await wait(300);
    if(await find(".title-screen .primary").isVisible())await find(".title-screen .primary").click();
    await find('.volume-view[data-stage="'+scene+'"] .view-field').waitFor();
    if(await button("开声").isVisible()) await button("开声").click();
    await wait(2400);
  }
  function save(name){
    const buf=Buffer.concat(samples);
    assert.ok(buf.length>24000 && buf.some(x=>x!==0),name+" empty");
    execFileSync(require("ffmpeg-static"),["-loglevel","error","-y","-f","s16le","-ar","24000","-ac","1","-i","pipe:0",path.join(output,name+".wav")],{input:buf});
    samples=[];
  }
  const scenes = [
    ["f-letter","yes"],["f-duel","guard"],["s-inherit","blade",true],["s-ring-fight","strike"],
    ["h-question","proof",true],["h-stele","trace"],["h-oldBlade","handSword",true],
    ["h-windLetter","openLetter",true],["h-crossing","lendLamp",true],
    ["h-mark-fight","guard"],["h-beyond","ascend",true],["f-cart","push"],
  ];
  const effects={
    "f-letter":"linen-knot","f-duel":"guard","s-inherit":"edge-flight","s-ring-fight":"strike",
    "h-question":"manuscript-fold","h-stele":"jade-chime","h-oldBlade":"blade-ring",
    "h-windLetter":"heir-page","h-crossing":"cinema-sluice","h-mark-fight":"guard","f-cart":"guard",
  };
  try{
    await page.goto(process.env.GAME_URL,{timeout:120000});
    await find('.title-screen').waitFor();
    for(const [scene,id,field] of scenes){
      if(process.argv.length>2 && !process.argv.includes(scene))continue;
      await load(scene);
      await note(scene);
      samples=[];
      await wait(1250);
      if(field){
        await find('[data-field="'+id+'"]').click();
        await wait(1100);
        if(id==="ascend") await page.keyboard.press("Escape");
        else await find('[data-commit="'+id+'"]').click();
      }else await find('[data-step="'+id+'"]').click();
      await wait(3450);
      const result=await note(id==="ascend"?"cancel":id);
      if(effects[scene]) assert.ok(result.played.includes(effects[scene]),scene+" missing "+effects[scene]);
      if(scene==="h-crossing") assert.ok(!result.played.includes("lamp-align"));
      if(scene==="h-beyond") assert.ok(!result.played.some(x=>x.startsWith("cinema-")));
      save(scene);
    }
    await button("静音").click();
    await wait(450);
    samples=[];
    await wait(800);
    assert.deepEqual((await note("mute")).live,[]);
    assert.ok(samples.length>2 && Buffer.concat(samples).every(x=>x===0),"audible while muted");
    await button("开声").click();
    await wait(1400);
    assert.ok((await note("unmute")).live.length);
    assert.deepEqual(errors,[]);
  }catch(e){
    console.error(errors,(await find("body").innerText()).slice(0,300));
    throw e;
  }finally{fs.writeFileSync(path.join(output,"tracks.json"),JSON.stringify(log,null,2))}
}
(async()=>{
  const browser=await chromium.launch({channel:"chrome",headless:true});
  try {await check(browser)} finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
