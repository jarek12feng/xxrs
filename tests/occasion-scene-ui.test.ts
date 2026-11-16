// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,h,nextTick,type App} from 'vue';
import OccasionScene from '../src/presentation/OccasionScene.vue';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';});
it('现场选择只更换对白，Tab不逃出场景，Esc关闭且卸载恢复焦点',async()=>{
 const trigger=document.body.appendChild(document.createElement('button'));trigger.focus();
 const close=vi.fn();
 const choices=[{id:'road',label:'问前路',speech:'各自修行，沿信路报平安。'}];
 app=createApp({render:()=>h(OccasionScene,{title:'灯下',speaker:'苏婉宁',background:'/art/ceremony-life/meal-golden-v1.webp',opening:'先吃饭。',choices,onClose:close})});
 app.mount(document.body.appendChild(document.createElement('div')));await nextTick();
 const root=document.querySelector<HTMLElement>('[role=dialog]')!;
 root.dispatchEvent(new KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true}));
 expect(trigger.inert).toBe(true);
 expect(document.activeElement?.textContent).toBe('问前路');
 (document.activeElement as HTMLButtonElement).click();await nextTick();expect(root.textContent).toContain(choices[0]!.speech);
 root.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));expect(close).toHaveBeenCalledOnce();
 app.unmount();expect(trigger.inert).toBe(false);expect(document.activeElement).toBe(trigger);
});
