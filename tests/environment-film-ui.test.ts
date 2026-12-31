// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,type App} from 'vue';
import Film from '../src/presentation/EnvironmentFilm.vue';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();vi.restoreAllMocks();});
function mount(){
 vi.useFakeTimers();vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue();
 const pause=vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{});
 const load=vi.spyOn(HTMLMediaElement.prototype,'load').mockImplementation(()=>{});
 const fallback=vi.fn(),finished=vi.fn();
 app=createApp({render:()=>h(Film,{src:'/video/thunder-cloudbreak-v1.mp4',onFallback:fallback,onFinished:finished})});app.mount(document.body.appendChild(document.createElement('div')));
 return {video:document.querySelector('video')!,fallback,finished,pause,load};
}
it('播放结束只通知表现层一次，卸载停止并释放视频资源',async()=>{
 const x=mount();x.video.dispatchEvent(new Event('playing'));x.video.dispatchEvent(new Event('ended'));x.video.dispatchEvent(new Event('ended'));await nextTick();
 expect(x.finished).toHaveBeenCalledOnce();expect(x.fallback).not.toHaveBeenCalled();app.unmount();expect(x.pause).toHaveBeenCalled();expect(x.load).toHaveBeenCalled();expect(x.video.hasAttribute('src')).toBe(false);
});
it('加载超时、解码失败都可回退且不发完成通知',async()=>{
 const x=mount();await vi.advanceTimersByTimeAsync(1800);expect(x.fallback).toHaveBeenCalledOnce();x.video.dispatchEvent(new Event('error'));expect(x.fallback).toHaveBeenCalledOnce();expect(x.finished).not.toHaveBeenCalled();
});
it('开始播放后缓冲卡住也触发回退',async()=>{
 const x=mount();x.video.dispatchEvent(new Event('playing'));await vi.advanceTimersByTimeAsync(2000);expect(x.fallback).not.toHaveBeenCalled();x.video.dispatchEvent(new Event('waiting'));await vi.advanceTimersByTimeAsync(1800);expect(x.fallback).toHaveBeenCalledOnce();
});
it('雷云在切出时暂停，返回前不会因缓冲超时吞掉开场',async()=>{
 const x=mount();
 window.dispatchEvent(new Event('blur'));
 await vi.advanceTimersByTimeAsync(2200);
 expect(x.pause).toHaveBeenCalledOnce();
 expect(x.fallback).not.toHaveBeenCalled();
 window.dispatchEvent(new Event('focus'));
 expect(x.video.play).toHaveBeenCalledTimes(2);
 x.video.dispatchEvent(new Event('playing'));
 x.video.dispatchEvent(new Event('ended'));
 expect(x.finished).toHaveBeenCalledOnce();
});
