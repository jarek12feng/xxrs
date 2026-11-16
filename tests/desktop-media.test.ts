import {afterAll,beforeAll,expect,it} from 'vitest';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
const {mediaResponse}=createRequire(import.meta.url)('../desktop/media.cjs');
let dir:string,file:string;
beforeAll(async()=>{dir=await mkdtemp(join(tmpdir(),'xxrs-range-'));file=join(dir,'clip.mp4');await writeFile(file,'0123456789');});
afterAll(()=>rm(dir,{recursive:true,force:true}));
const request=(range?:string,method='GET')=>new Request('https://game/video/clip.mp4',{method,headers:range?{Range:range}:{}});
it('桌面媒体全量与HEAD响应提供长度和可寻址声明',async()=>{
 const full=await mediaResponse(file,request());expect(full.status).toBe(200);expect(full.headers.get('accept-ranges')).toBe('bytes');expect(full.headers.get('content-type')).toBe('video/mp4');expect(await full.text()).toBe('0123456789');
 const head=await mediaResponse(file,request(undefined,'HEAD'));expect(head.headers.get('content-length')).toBe('10');expect(await head.text()).toBe('');
});
it('媒体拖动定位返回206和精确字节，支持尾段与开放区间',async()=>{
 for(const [range,body,content] of [['bytes=2-5','2345','bytes 2-5/10'],['bytes=7-','789','bytes 7-9/10'],['bytes=-3','789','bytes 7-9/10'],['bytes=8-99','89','bytes 8-9/10']]){
  const r=await mediaResponse(file,request(range));expect(r.status).toBe(206);expect(r.headers.get('content-range')).toBe(content);expect(await r.text()).toBe(body);
 }
});
it('越界、反向与多区间请求不返回错误的整段媒体',async()=>{
 for(const range of ['bytes=10-','bytes=6-2','bytes=-0','bytes=','bytes=0-1,5-8']){
  const r=await mediaResponse(file,request(range));expect(r.status).toBe(416);expect(r.headers.get('content-range')).toBe('bytes */10');expect(await r.text()).toBe('');
 }
});
