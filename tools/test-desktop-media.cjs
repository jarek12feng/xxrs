// Test-only real Chromium codec/protocol check; uses a disposable profile, never player saves.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
if (!process.versions.electron) {
  const {spawnSync} = require('node:child_process');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'xxrs-media-'));
  const audioRoot = path.resolve('dist/audio');
  const audio = fs.readdirSync(audioRoot, {recursive:true}).filter(p=>p.endsWith('.ogg')).map(p=>'/audio/'+p.replaceAll('\\','/'));
  if (!audio.length) throw new Error('Build audio assets before running media acceptance');
  fs.writeFileSync(path.join(profile,'assets.json'),JSON.stringify(audio));
  try {
    const result=spawnSync(require('electron'),[__filename,profile,...process.argv.slice(2)],{stdio:'inherit',timeout:120000});
    if(result.status!==0)throw result.error || new Error(`Media process failed: status=${result.status}, signal=${result.signal}`);
  } finally {fs.rmSync(profile,{recursive:true,force:true});}
} else {
  const {app,BrowserWindow}=require('electron');
  const [profile,packagedMain]=process.argv.slice(2);
  if(!profile)throw new Error('Isolated profile required');
  app.setPath('appData',profile);
  require(packagedMain ? path.resolve(packagedMain) : '../desktop/main.cjs');
  const deadline=setTimeout(()=>{console.error('Media acceptance timeout');app.exit(1);},90000);
  app.whenReady().then(async()=>{
    try {
      const window=BrowserWindow.getAllWindows()[0];
      if(window.webContents.isLoading())await new Promise((resolve,reject)=>{
        window.webContents.once('did-finish-load',resolve);
        window.webContents.once('did-fail-load',(_e,c,m)=>reject(new Error(`${c}: ${m}`)));
      });
      const sources=JSON.parse(fs.readFileSync(path.join(profile,'assets.json'),'utf8'));
      const result=await window.webContents.executeJavaScript(`(${async function(sources){
        const context=new AudioContext();
        const decoded=[];
        try {
          for(const src of sources){
            const response=await fetch(src);if(!response.ok)throw new Error(src+': HTTP '+response.status);
            let buffer;try{buffer=await context.decodeAudioData(await response.arrayBuffer());}catch(error){throw new Error(src+": decode failed: "+error.message);}
            let peak=0,energy=0,count=0;
            for(let c=0;c<buffer.numberOfChannels;c++)for(const value of buffer.getChannelData(c)){peak=Math.max(peak,Math.abs(value));energy+=value*value;count++;}
            if(!Number.isFinite(peak)||peak<0.00001||buffer.duration<=0)throw new Error('Silent/invalid audio: '+src);
            decoded.push({src,duration:buffer.duration,peak,rms:Math.sqrt(energy/count)});
          }
        }finally{await context.close();}
        async function playback(src,video=false){
          const element=document.createElement(video?'video':'audio');element.muted=true;element.preload='auto';element.src=src;document.body.appendChild(element);
          let timer;
          try{
            const done=new Promise((resolve,reject)=>{
              timer=setTimeout(()=>reject(new Error('Playback timeout: '+src)),10000);
              element.addEventListener('error',()=>reject(new Error(src+': '+element.error?.message)),{once:true});
              element.addEventListener('timeupdate',()=>{if(element.currentTime>.15)resolve();});
            });
            try{await element.play();}catch(error){done.catch(()=>{});throw new Error(src+': play failed: '+error.message);}await done;clearTimeout(timer);
            const duration=element.duration;
            if(!Number.isFinite(duration)||duration<=0)throw new Error('Invalid media duration: '+src);
            element.pause();
            await new Promise((resolve,reject)=>{
              timer=setTimeout(()=>reject(new Error('Seek timeout: '+src)),5000);
              element.addEventListener('seeked',resolve,{once:true});element.currentTime=duration/2;
            });
            if(Math.abs(element.currentTime-duration/2)>.5)throw new Error('Seek did not reach target: '+src+' at '+element.currentTime);
            return {src,duration,seek:element.currentTime,width:video?element.videoWidth:undefined,height:video?element.videoHeight:undefined};
          }finally{clearTimeout(timer);element.pause();element.removeAttribute('src');element.load();element.remove();}
        }
        const range=await fetch('/video/thunder-cloudbreak-v1.mp4',{headers:{Range:'bytes=0-31'}});
        if(range.status!==206)throw new Error('Video range status '+range.status+' '+JSON.stringify([...range.headers]));
        const music=await playback('/audio/breakthrough-v1/nascent-rise.ogg');
        const film=await playback('/video/thunder-cloudbreak-v1.mp4',true);
        return {origin:location.origin,decoded,music,film,mutedPlayback:true};
      }.toString()})(${JSON.stringify(sources)}).catch(error=>({failure:String(error),message:error?.message,stack:error?.stack}))`,true);
      if(result.failure)throw new Error(JSON.stringify(result));
      console.log(JSON.stringify({mediaAcceptance:result}));clearTimeout(deadline);app.quit();
    }catch(error){console.error(error?.stack || error?.message || String(error));clearTimeout(deadline);app.exit(1);}
  });
}
