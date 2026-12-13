// Run with Electron against local Vite. No shared user data or player saves.
const {app,BrowserWindow}=require('electron')
const fs=require('node:fs')
const path=require('node:path')
app.setPath('userData',fs.mkdtempSync(path.join(require('node:os').tmpdir(),'xxrs-loop-')))
app.commandLine.appendSwitch('force-device-scale-factor','1')
const reduced=process.argv.includes('--reduced')
if(reduced)app.commandLine.appendSwitch('force-prefers-reduced-motion')
app.on('window-all-closed',()=>{})
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const clip=process.argv.includes('--clip')
const compare=reduced||process.argv.includes('--speeds')
const motion=compare||clip||process.argv.includes('--motion')
const output=path.resolve(motion?'docs/combat-motion-20261213':'docs/duel-loop-20261213')
const url='http://127.0.0.1:'+(Number(process.argv[2])||5274)+'/'
fs.mkdirSync(output,{recursive:true})

async function checkpoints(){
  const {createGame,dispatch,validState}=await import('/src/core.ts')
  const {foundationStep}=await import('/tools/foundation-playthrough.ts')
  const {observeTide,outerSeaCheckpoint,seaPlayer}=await import('/tools/outer-sea-checkpoint.ts')
  const {seaFoe}=await import('/src/outer-sea/rules.ts')
  let s=createGame('陆知微','wood',42,'insightful','female')
  for(let n=1;n<=500;n++){
    const i=foundationStep(s)
    if(i.type==='learning')i.equip=true
    const next=dispatch(s,{...i,id:'loop-'+n})
    if(next===s||!validState(next))throw Error('Opening rejected '+n)
    s=next
    if(s.qiJourney.duel&&!s.qiJourney.trial&&!s.qiJourney.valleyTrial)break
  }
  if(!s.qiJourney.duel)throw Error('Missing first duel')
  const p=seaPlayer(outerSeaCheckpoint())
  const sea=(kind,params={})=>p.send({type:'outerSea',action:{kind,...params}})
  p.work(40)
  p.herbs(16)
  sea('sail')
  sea('meet')
  observeTide(p.send)
  sea('pact',{pact:'share'})
  for(const kind of ['prepare','enter','fight'])sea(kind)
  while(p.state.outerSea.duel){
    const d=p.state.outerSea.duel
    sea('move',{move:seaFoe(d.depth).pattern[d.turn%3]})
  }
  sea('reward',{reward:'seal'})
  while(p.state.outerSea.cultivation<60)p.send({type:'advance',activity:'cultivate',months:12})
  p.work(12)
  p.herbs(6)
  for(const kind of ['attune','prepare','enter','fight'])sea(kind)
  if(p.state.outerSea.duel?.depth!==2)throw Error('Missing inner ruin')
  return {first:s,inner:p.state}
}

app.whenReady().then(async()=>{
  const w=new BrowserWindow({width:1280,height:720,useContentSize:true,show:false,
    webPreferences:{offscreen:true,backgroundThrottling:false,paintWhenInitiallyHidden:true}})
  const v=w.webContents
  let latest
  v.on('paint',(_,__,image)=>{latest=image})
  v.setFrameRate(clip?30:motion?60:35)
  const run=script=>v.executeJavaScript(script,true)
  const until=async script=>{
    const start=Date.now()
    do{
      if(await run(script))return
      await wait(100)
    }while(Date.now()-start<60000)
    throw Error(script+' '+await run('document.body.innerText.slice(-520)'))
  }
  async function click(label){
    const el='[...document.querySelectorAll("button")].find(b=>!b.disabled && b.textContent.trim().includes('+JSON.stringify(label)+'))'
    await until('!!'+el)
    await run(el+'.click()')
    await wait(110)
  }
  async function select(label,value){
    await run('(()=>{const e=document.querySelector("[aria-label='+label+']"); e.value='+JSON.stringify(value)+';if(!e.value)throw Error("Unavailable option '+value+'");e.dispatchEvent(new Event("change"))})()')
  }
  async function shot(name){
    await run('document.fonts.ready.then(()=>true)')
    await wait(550)
    v.invalidate()
    await wait(420)
    const overflow=await run('[...document.querySelectorAll(".duel-plan,.settlement-reading")].map(e=>[e.className,e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth])')
    console.log(name,overflow,await run('document.body.innerText.slice(-210)'))
    if(overflow.some(row=>row[2]>0))throw Error('Horizontal overflow')
    fs.writeFileSync(path.join(output,name+'.jpg'),latest.toJPEG(94))
  }
  async function show(s){
    await run('import("/src/save.ts").then(m=>m.save('+JSON.stringify(s)+'))')
    await v.loadURL(url)
    await click('继续游戏')
    await wait(1400)
    await click('自动斗法')
  }
  const load=()=>run('import("/src/save.ts").then(async m=>(await m.load()).state)')
  await v.loadURL(url)
  await until('!!document.querySelector("button")')
  const {first,inner}=await run('('+checkpoints.toString()+')()')
  await show(first)
  await click('添一招')
  for(const [num,id] of [['一','vialStream'],['二','discern'],['三','strike'],['四','springBind']])
    await select('起手第'+num+'招',id)
  await select('循环起点','1')
  await select('本场灵草上限','2')
  if(compare) {
    await require('./combat-motion-capture.cjs').compare({show,run,select,until,load,first,reduced})
    return app.quit()
  }
  if(clip) {
    await require('./combat-motion-capture.cjs').record({v,output,wait,click,until,run,load,first})
    return app.quit()
  }
  if(motion) {
    await require('./combat-motion-capture.cjs')({first,inner,show,run,click,select,until,load,shot,
      capture:async name=>{
        // Offscreen presentation can lag behind the DOM. Request a new paint.
        const image=await new Promise(resolve=>{
          v.once('paint',(_,__,frame)=>resolve(frame))
          v.invalidate()
        })
        fs.writeFileSync(path.join(output,name+'.jpg'),image.toJPEG(96))
      }})
    return app.quit()
  }
  await shot('loop')
  await click('开始斗法')
  await click('4×')
  await until('!!document.querySelector(".battle-contribution")')
  await run('document.querySelector(".battle-contribution").open=true')
  await shot('result')
  const result=await load()
  if(result.month!==first.month||result.herbs!==first.herbs-2||result.qiJourney.duel)throw Error('Invalid settlement')
  const report = await run('document.querySelector(".battle-contribution").innerText')
  for(const text of ['6 合','凝神辨影 ×2','破绽反击 ×2','青木缚形 ×1','归元灵瓶 ×1'])
    if(!report.includes(text))throw Error('Unexpected repeat count '+report)
  console.log('first',first.month,first.herbs,result.herbs,result.qiJourney.last)
  await show(inner)
  await select('斗法方案','1')
  const start='document.querySelector(".duel-plan button.primary")'
  if(!await run(start+'.disabled'))throw Error('Missing consent')
  await shot('risk')
  await run('document.querySelector("[aria-label=知晓身陨风险]").click()')
  await click('开始斗法')
  await click('跳至结算')
  await until('!!document.querySelector(".battle-contribution,.duel-plan .warning")')
  const end=await load()
  console.log('inner',inner.month,inner.herbs,end.month,end.herbs,end.status,end.outerSea.duel?.turn,end.outerSea.cleared)
  if(end.status!=='alive'||end.month!==inner.month||end.herbs!==inner.herbs||end.outerSea.duel?.turn!==5)throw Error('Unsafe inner run')
  if(!await run(start+'.disabled && !document.querySelector("[aria-label=知晓身陨风险]").checked'))throw Error('Consent not revoked')
  await shot('inner')
  const migrate=async file=>run('import("/src/core.ts").then(m=>m.migrateSave('+fs.readFileSync(path.join('docs',file+'.json'),'utf8')+'))')
  const thunder=await migrate('promotion-save-play-20261116/thunder-start')
  await show(thunder)
  if(!await run('document.querySelector(".duel-plan .meters").textContent.includes("第1重 · 第1合") && !document.querySelector(".thunder-readout")?.offsetWidth'))throw Error('Thunder phase readout')
  await shot('thunder')
  await run('document.querySelector("[aria-label=知晓身陨风险]").click()')
  await click('开始斗法')
  await click('跳至结算')
  await until('!document.querySelector(".duel-plan.running")')
  const t=await load()
  console.log('thunder',t.month,t.herbs,t.status,t.nascentSoul.thunder.battle)
  if(t.month!==thunder.month||t.herbs!==thunder.herbs||t.status!=='alive'||!t.nascentSoul.thunder.cleared||t.realm!==3)throw Error('Thunder run')
  await shot('thunder-stop')
  const snow=await migrate('nascent-people-20261120/sparring')
  await show(snow)
  if(!await run('!document.querySelector(".quick-dock") && document.querySelector(".narrative-heading").getBoundingClientRect().bottom < document.querySelector(".duel-plan").getBoundingClientRect().top'))throw Error('Snow panel obstruction')
  await shot('snow')
  await click('开始斗法')
  await click('跳至结算')
  await until('!!document.querySelector(".battle-settlement,.duel-plan .warning")')
  const after=await load()
  console.log('snow',after.month,after.herbs,after.status,after.nascentJourney.people?.duel)
  if(after.month!==snow.month||after.status!=='alive'||after.nascentJourney.people?.challenge!=='won')throw Error('Snow run')
  await shot('snow-result')
  app.quit()
}).catch(error=>{console.error(error);app.exit(1)})
