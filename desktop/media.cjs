const { stat } = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const { Readable } = require('node:stream');
// Called only after resolveAsset has confined the path to packaged dist.
async function mediaResponse(file, request) {
  const { size } = await stat(file);
  const headers = { 'Content-Type': file.endsWith('.mp4') ? 'video/mp4' : 'audio/ogg', 'Accept-Ranges': 'bytes' };
  const range = request.headers.get('range');
  let start=0,end=size-1,status=200;
  if (range) {
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    const invalid=()=>new Response(null,{status:416,headers:{...headers,'Content-Range':`bytes */${size}`}});
    if(!match || (!match[1] && !match[2]))return invalid();
    if(!match[1]) { const suffix=Number(match[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return invalid();start=Math.max(0,size-suffix); }
    else {start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),size-1):size-1;}
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return invalid();
    status=206;headers['Content-Range']=`bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length']=String(Math.max(0,end-start+1));
  const body=request.method==='HEAD'||!size?null:Readable.toWeb(createReadStream(file,{start,end}));
  return new Response(body,{status,headers});
}
module.exports={mediaResponse};
