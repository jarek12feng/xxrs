// Local hardware smoke check: plays a short, low-volume sample in a disposable profile.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
if(!process.versions.electron){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'xxrs-audible-'));
 try{
  const result=require('node:child_process').spawnSync(require('electron'),[__filename,profile],{stdio:'inherit',timeout:30000});
  if(result.status!==0)throw result.error||new Error(`Audible process failed: ${result.status}/${result.signal}`);
 }finally{fs.rmSync(profile,{recursive:true,force:true});}
}else{
 const {app,BrowserWindow}=require('electron');app.setPath('appData',process.argv[2]);require('../desktop/main.cjs');
 const deadline=setTimeout(()=>app.exit(1),25000);
 app.whenReady().then(async()=>{
  try{
   const wc=BrowserWindow.getAllWindows()[0].webContents;
   if(wc.isLoading())await new Promise(resolve=>wc.once('did-finish-load',resolve));
   const wait=async(expected)=>{const end=Date.now()+6000;while(wc.isCurrentlyAudible()!==expected&&Date.now()<end)await new Promise(r=>setTimeout(r,100));if(wc.isCurrentlyAudible()!==expected)throw new Error('Audible state did not become '+expected);};
   await wc.executeJavaScript(`globalThis.__audioAcceptance=new Audio('/audio/breakthrough-v1/nascent-rise.ogg');__audioAcceptance.volume=.12;__audioAcceptance.play()`,true);
   await wait(true);
   await wc.executeJavaScript('__audioAcceptance.muted=true');await wait(false);
   await wc.executeJavaScript('__audioAcceptance.muted=false;__audioAcceptance.play()',true);await wait(true);
   await wc.executeJavaScript("__audioAcceptance.pause();__audioAcceptance.removeAttribute('src');__audioAcceptance.load();delete globalThis.__audioAcceptance");await wait(false);
   console.log(JSON.stringify({audible:true,mute:true,resume:true,release:true,subjectiveListening:false}));clearTimeout(deadline);app.quit();
  }catch(error){console.error(error);clearTimeout(deadline);app.exit(1);}
 });
}
