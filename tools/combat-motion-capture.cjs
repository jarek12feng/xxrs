// Electron entry: tools/duel-loop-audit.cjs 5291 --motion
// Observe real frames only. Never seek an animation or alter a timer or domain value.
module.exports=async({first,inner,show,run,click,select,until,load,shot,capture})=>{
  async function frame(name,phase,mark,delay){
    const field='.combat-field[data-phase="'+phase+'"]'
    const observed=await run(`new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>{observer.disconnect();reject(Error("Missing ${name} frame"))},20000)
      function check(){
        const field=document.querySelector('${field}')
        if(!field?.querySelector('${mark}'))return
        observer.disconnect()
        clearTimeout(timeout)
        setTimeout(()=>resolve([field.dataset.phase,field.style.getPropertyValue('--duel-scale'),field.dataset.move]),${delay})
      }
      const observer=new MutationObserver(check)
      observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-phase']})
      check()
    })`)
    if(observed[0]!==phase||observed[1]!=='1')throw Error('Unexpected phase '+name+' '+observed)
    await capture(name)
    console.log(name,observed)
  }
  await Promise.all([
    frame('vial','strike','.relic-entrance[data-shape="vial"]',38),
    frame('recovery','impact','.relic-entrance[data-shape="vial"]',150),
    frame('combo','strike','[data-combo="opening"]',157),
    frame('finish','impact','[data-finishing-blow]',146),
    click('开始斗法'),
  ])
  await until('!!document.querySelector(".battle-contribution")')
  const final=await load()
  if(final.qiJourney.duel||final.month!==first.month||final.herbs!==first.herbs-2)throw Error('Incorrect result')
  console.log('settled',final.month,final.herbs)
  await show(inner)
  await select('斗法方案','1')
  await click('手动斗法')
  await until('!!document.querySelector("[data-boss-tell=stone]")')
  await shot('tell')
  await click('自动斗法')
  await run('document.querySelector("[aria-label=知晓身陨风险]").click()')
  await Promise.all([frame('pressure','strike','[data-boss-tell=stone]',145),click('开始斗法')])
  await click('跳至结算')
  await until('!!document.querySelector(".duel-plan .warning")')
  const end=await load()
  if(end.status!=='alive'||end.month!==inner.month||end.herbs!==inner.herbs||end.outerSea.duel?.turn!==5)throw Error('Unsafe inner run')
  if(await run('!!document.querySelector("[data-finishing-blow],[data-combo],.relic-entrance,[data-boss-tell][data-stage=strike]")'))throw Error('Missed cleanup')
  console.log('stopped',end.month,end.herbs,end.outerSea.duel.turn)
}

// Optional --clip records a silent desktop preview. Use wall-clock presentation
// timestamps so unchanged frames and save latency keep their original duration.
module.exports.record=async({v,output,wait,click,until,run,load,first})=>{
  const path=require('node:path')
  const {spawnSync}=require('node:child_process')
  const ffmpeg=require('ffmpeg-static')
  const frames=[]
  const start=performance.now()
  const paint=(_,__,frame)=>{
    const index=Math.round((performance.now()-start)*.03)
    if(index>30*25||frames.at(-1)?.index===index)return
    frames.push({index,image:frame.toJPEG(93)})
  }
  v.on('paint',paint)
  try {
    v.invalidate()
    await wait(1050)
    await click('开始斗法')
    await until('!!document.querySelector(".battle-contribution")')
    await run('document.querySelector(".battle-contribution").open=true')
    await wait(1800)
  } finally {v.removeListener('paint',paint)}
  const elapsed=performance.now()-start
  const saved=await load()
  if(saved.month!==first.month||saved.herbs!==first.herbs-2||saved.qiJourney.duel)throw Error('Wrong settlement')
  if(!frames.length||elapsed>25000)throw Error('Capture overrun')
  let source=0
  const stream=Array.from({length:Math.round(elapsed*.03)},(_,i)=>{
    while(frames[source+1]?.index<=i)source++
    return frames[source].image
  })
  const video=path.join(output,'duel.mp4')
  const encode=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','mjpeg','-framerate','30','-i','pipe:0',
    '-an','-c:v','libx264','-threads','2','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',video],
    {input:Buffer.concat(stream),windowsHide:true})
  if(encode.status!==0)throw encode.error??Error(encode.stderr.toString())
  console.log('clip',video,elapsed,'ms',frames.length,'paints',stream.length,'frames')
}

// Read observed effects and saved outcomes for the same opening in each playback mode.
module.exports.compare=async({show,run,select,until,load,first,reduced})=>{
  if(await run('matchMedia("(prefers-reduced-motion: reduce)").matches')!==reduced)
    throw Error('Unexpected motion preference')
  let baseline
  for(const speed of reduced?[1]:[1,2,4,0]){
    if(baseline){
      await show(first)
      await select('本场灵草上限','2')
    }
    await run(`(async()=>{
      const panel=document.querySelector('.duel-plan')
      const field=document.querySelector('.combat-field')
      const click=label=>[...panel.querySelectorAll('button')].find(b=>b.textContent.trim()===label).click()
      const entries=new Set()
      const observer=new MutationObserver(()=>{
        const scale=field.style.getPropertyValue('--duel-scale')
        for(const effect of ['.relic-entrance','[data-combo]','[data-finishing-blow]'])
          if(field.querySelector(effect))entries.add(effect+'@'+scale)
      })
      observer.observe(field,{subtree:true,attributes:true,childList:true})
      window.finishObservation=()=>{observer.disconnect();return [...entries].sort()}
      click('开始斗法')
      await Promise.resolve()
      click('${speed?speed+'×':'跳至结算'}')
    })()`)
    await until('!!document.querySelector(".battle-contribution")')
    const effects=await run('window.finishObservation()')
    const report=await run('document.querySelector(".battle-contribution").textContent')
    const state=await load()
    const projection=JSON.stringify([state.month,state.herbs,state.stones,state.seed,state.status,state.qiJourney,report])
    console.log('speed',speed,'reduced',reduced,'effects',effects,'month',state.month,'herbs',state.herbs)
    if(state.qiJourney.duel||state.month!==first.month||state.herbs!==first.herbs-2||!report.includes('6 合'))
      throw Error('Incorrect settlement')
    if(baseline&&baseline!==projection)throw Error('Results differ with speed')
    baseline=projection
    if(reduced||!speed){
      if(effects.length)throw Error('Animation played unexpectedly')
    }else if(effects.length!==3||effects.some(s=>!s.endsWith('@'+(1/speed)))){
      throw Error('Beat speed mismatch')
    }
  }
}
