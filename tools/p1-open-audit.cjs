// Run with Electron against a local Vite server. Uses a fresh profile.
const {app,BrowserWindow} = require('electron')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const profile = fs.mkdtempSync(path.join(os.tmpdir(),'xxrs-p1-opening-'))
app.setPath('userData',profile)
app.commandLine.appendSwitch('force-device-scale-factor','1')
app.on('window-all-closed',()=>{})
const wait = ms => new Promise(resolve => setTimeout(resolve,ms))
const gallery = process.argv.includes('--gallery')
const output = path.resolve(gallery ? 'docs/p1-opening-20261213/gallery' : 'docs/p1-opening-20261213')
const url = 'http://127.0.0.1:'+(Number(process.argv[2])||5274)+'/'
fs.mkdirSync(output,{recursive:true})

async function opening(route) {
  const {createGame,dispatch,validState} = await import('/src/core.ts')
  const {foundationStep} = await import('/tools/foundation-playthrough.ts')
  const {save} = await import('/src/save.ts')
  let s = createGame('陆知微',route,42,'insightful','female')
  const rows = []
  const first = {}
  if (!validState(s)) throw Error('invalid opening')
  if (route === 'wood') await save(s)
  for(let step=1;step<=500;step++) {
    const intent = foundationStep(s)
    // ManualGiftChoices offers the first book with immediate equipment.
    if(intent.type==='learning')intent.equip=true
    const n = dispatch(s,{...intent,id:'opening-'+step})
    if(n===s || !validState(n)) throw Error('Invalid step '+JSON.stringify({step,intent}))
    s=n
    const row = {step, month:s.month, action:intent.action ?? intent.choice ?? intent.activity ?? intent.type}
    rows.push(row)
    const q=s.qiJourney
    for (const [id,when] of Object.entries({
      kit:q.narrative.initiation.kit!=='none', book:!!s.journey.learning.book,
      main:!!s.journey.main, rescue:!!s.adventure.rescue, trial:!!q.trial && !!q.duel,
      first:!!q.duel && !q.trial && !q.valleyTrial, cave:!!q.narrative.duel,
      gate:q.gates>=1, relic:q.cultivation.relic
    })) {
      if(when && !first[id]) {
        first[id] = {...row,main:s.journey.main,herbs:s.herbs,stones:s.stones}
        if (route === 'wood' && ['kit','main','first','cave','trial'].includes(id)) window.openingStates[id]=s
        if (route === 'sword' && id==='first') window.openingStates.sword=s
      }
    }
    if(first.first && first.cave) break
  }
  return {route,seed:42,version:s.version,first,actions:rows.map(r=>r.action)}
}

app.whenReady().then(async()=>{
  const w = new BrowserWindow({width:gallery?1920:1280,height:gallery?1080:720,useContentSize:true,show:false,webPreferences:{offscreen:gallery,backgroundThrottling:false,paintWhenInitiallyHidden:true}})
  const v=w.webContents
  let latest
  if(gallery) {
    v.on('paint',(_event,_dirty,image)=>{latest=image})
    v.setFrameRate(35)
  }
  const run=script=>v.executeJavaScript(script,true)
  const until=async(script,ms=40000)=>{
    const start=Date.now()
    while(Date.now()-start<ms) {
      if(await run(script))return
      await wait(150)
    }
    throw Error('Missing '+script+' '+(await run('document.body.innerText.slice(0,400)')))
  }
  const shot=async(name)=>{
    await run('document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))')
    await wait(950)
    v.invalidate()
    await wait(420)
    if(name==='result' && !await run('!!document.querySelector(".battle-contribution[open]")')) throw Error('Result interrupted')
    console.log('overflow', name, await run('[...document.querySelectorAll(".combat-bar,.combat-reference,.duel-plan,.settlement-reading,.practice-console")].map(e=>[e.className,e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth])'))
    const image=latest ?? await v.capturePage()
    fs.writeFileSync(path.join(output,name+'.jpg'),image.toJPEG(91))
    console.log(name,await run('document.body.innerText.slice(-210)'))
  }
  const click=async(label)=>{
    const selector='[...document.querySelectorAll("button")].find(b=>!b.disabled && (b.textContent.includes('+JSON.stringify(label)+')||b.ariaLabel?.includes('+JSON.stringify(label)+')))'
    await until('!!'+selector)
    await run(selector+'.click()')
    await wait(160)
  }
  await v.loadURL(url)
  await until('!!document.querySelector("button")')
  const routes=await run('(async()=>{window.openingStates={};const check='+opening.toString()+';return [await check("wood"),await check("sword")]})()')
  console.log(JSON.stringify(routes.map(r=>r.first)))
  if(!gallery)fs.writeFileSync(path.join(output,'steps.json'),JSON.stringify(routes,null,2)+'\n')
  const states = await run('window.openingStates')
  const showState=async state=>{
    if(state)await run('import("/src/save.ts").then(m=>m.save('+JSON.stringify(state)+'))')
    await v.loadURL(url)
    await click('继续游戏')
    await wait(1300)
  }
  if(gallery) {
    // Read the live animation phase. Do not replace game art, time or combat values.
    const impact=async (state,art)=>{
      await showState(state)
      await click('功法与御器')
      const landed = await run(`new Promise((resolve,reject)=>{
        const b=document.querySelector('[data-combat-command="${art}"]')
        if(!b||b.disabled)return reject(Error('unavailable '+JSON.stringify([...document.querySelectorAll('[data-combat-command]')].map(b=>b.dataset.combatCommand))))
        const field=document.querySelector('.combat-field')
        const timer=setTimeout(()=>reject(Error('no impact')),8000)
        const observer=new MutationObserver(()=>{
          if(field.dataset.phase==='impact'){
            observer.disconnect()
            clearTimeout(timer)
            setTimeout(()=>resolve(!!field.querySelector('[data-technique-hit]')),${art==='springBind'?222:174})
          }
        })
        observer.observe(field,{attributes:true,attributeFilter:['data-phase']})
        b.click()
      })`)
      if(!landed) throw Error('Missing contact for '+art)
      const image=latest ?? await v.capturePage()
      fs.writeFileSync(path.join(output,art+'.jpg'),image.toJPEG(96))
      await until('document.querySelector(".combat-field")?.dataset.phase==="ready"')
    }
    await impact(states.first,'springBind')
    await impact(states.sword,'swordRush')
    await showState(states.first)
    await click('自动斗法')
    await click('填入起手')
    await run('(()=>{const e=document.querySelector("[aria-label=本场灵草上限]");e.value="2";e.dispatchEvent(new Event("change"))})()')
    await shot('duel')
    await showState(states.kit)
    await click('入道功法木匣')
    await until('!!document.querySelector(".manual-gifts")')
    await shot('manual')
    await click('学会并主修 · 长春诀')
    await until('!!document.querySelector(".first-practice-yard")')
    await click('借一株草，试守回气')
    await shot('practice')
    await showState(states.cave)
    await shot('cave')
    app.quit()
    return
  }
  await showState()
  await shot('arrival')
  for(const label of ['药包','把家乡药包搬上石阶','放缓呼吸','想有能力护住牵挂的人','漂回的药篓'])await click(label)
  await until('document.querySelector("[data-object=basket]")?.textContent.includes("已查明")')
  await shot('basket')
  await showState(states.kit)
  await click('入道功法木匣')
  await until('!!document.querySelector(".manual-gifts")')
  await shot('manual')
  await click('学会并主修 · 长春诀')
  await until('!!document.querySelector(".first-practice-yard")')
  await click('借一株草，试守回气')
  await shot('practice')
  if(!await run('import("/src/save.ts").then(async m=>{const {state:s}=await m.load();return s.month===0 && s.herbs===0 && s.journey.main==="spring"})')) throw Error('Trial changed resources')
  for(const id of ['main','trial','first']) {
    if(!states[id])continue
    await showState(states[id])
    await shot(id)
  }
  await click('自动斗法')
  await shot('prepare')
  await click('开始斗法')
  await click('跳至结算')
  await until('!!document.querySelector(".battle-contribution")')
  await run('document.querySelector(".battle-contribution").open=true')
  await wait(1400)
  await shot('result')
  const result=await run('import("/src/save.ts").then(async m=>{const {state:s}=await m.load();return [s.month,s.herbs,!!s.qiJourney.duel]})')
  console.log('settled',result)
  if(result[0]!==states.first.month || result[1]!==states.first.herbs || result[2])throw Error('unexpected settlement')
  await showState(states.cave)
  await shot('cave')
  await click('自动斗法')
  await click('开始斗法')
  await click('跳至结算')
  await until('!!document.querySelector(".battle-contribution")')
  await shot('cave-result')
  await showState(states.first)
  await click('自动斗法')
  await click('填入起手')
  const ids = await run('[...document.querySelectorAll(".opening select")].map(e=>e.value)')
  const allowance = 'document.querySelector("[aria-label=本场灵草上限]")'
  if(await run(allowance+'.value')!=='0')throw Error('Filling a plan should not spend herbs')
  await run('(()=>{const e='+allowance+';e.value="2";e.dispatchEvent(new Event("change"))})()')
  await shot('opening')
  await click('开始斗法')
  await click('4×')
  await until('!!document.querySelector(".battle-contribution") || !!document.querySelector(".duel-plan .warning")')
  await run('document.querySelector(".battle-contribution")?.setAttribute("open","")')
  await shot('opening-result')
  const end = await run('import("/src/save.ts").then(async m=>{const {state:s}=await m.load();return [s.month,s.herbs,!!s.qiJourney.duel]})')
  console.log('opening',ids,end)
  if(end[0]!==states.first.month || end[1]<states.first.herbs-2 || end[2])throw Error('unexpected opening result')
  app.quit()
}).catch(error=>{console.error(error);app.exit(1)})
