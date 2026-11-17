// @vitest-environment happy-dom
import { createApp, h } from 'vue';
import { expect, it, vi } from 'vitest';
import StoryTravelMap from '../src/wayfaring/StoryTravelMap.vue';
import { journeyCheckpoint } from '../tools/foundation-journey-checkpoint';
it('步行抵达仍沿同一地图路线演出，不替换成背景切换', () => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches:false, addEventListener(){}, removeEventListener(){} } as unknown as MediaQueryList);
  const host = document.createElement('div');
  const app = createApp({ render:() => h(StoryTravelMap, {game:journeyCheckpoint(), busy:false, arrived:true, route:{domain:'inland', intent:{type:'adventure',action:'depart'}, error:'', from:'a', to:'b', title:'山路', mode:'walk', sites:[{id:'a',name:'起点',x:100,y:300},{id:'b',name:'终点',x:800,y:200}],path:['a','b'],distance:100,months:1,stones:0,herbs:0,startProgress:0,note:''}}) });
  app.mount(host);
  try { expect(host.querySelector('.route-canvas')).not.toBeNull(); expect(host.querySelector('.path-traveler')).not.toBeNull(); expect(host.querySelector('.river-flight')).toBeNull(); }
  finally { app.unmount(); vi.restoreAllMocks(); vi.unstubAllGlobals(); }
});
