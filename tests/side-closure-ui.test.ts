// @vitest-environment happy-dom
import {afterEach, expect, it, vi} from 'vitest';
import {createApp,h,shallowRef,nextTick,type App} from 'vue';
import FoundationPanel from '../src/foundation-journey/FoundationPanel.vue';
import {foundationSiteCheckpoint} from '../tools/foundation-sites-checkpoint';
import {dispatch,type Intent} from '../src/core';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});
it('已保存的选择在原现场接续回应与实际收支，回访后还能只读查看',async()=>{
 vi.useFakeTimers();
 const game=shallowRef(foundationSiteCheckpoint('estate',true));let calls=0;
 app=createApp({render:()=>h(FoundationPanel,{game:game.value,busy:false,onAct:(intent:Intent)=>{game.value=dispatch(game.value,{...intent,id:`closure-ui-${++calls}`});}})});
 app.mount(document.body.appendChild(document.createElement('div')));
 const click=async(name:string)=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes(name));expect(b,name).toBeTruthy();b!.click();await nextTick();await vi.advanceTimersByTimeAsync(5000);await nextTick();};
 await click('阙明棠');
 await click('让育苗的药工分得收成');
 expect(document.querySelector('[aria-label="此地留下的变化"]')?.textContent).toContain('本次交接');
 expect(document.querySelector('[aria-label="此地留下的变化"]')?.textContent).toContain(`灵草：${game.value.herbs-6} → ${game.value.herbs}`);
 expect(document.querySelector('[aria-label="人物对白"]')?.textContent).toContain('那个“赏”字');
 expect(document.querySelector('[data-outcome="shared"]')).toBeTruthy();
 await click('与药工试种分圃');
 expect(document.querySelector('[aria-label="人物对白"]')?.textContent).toContain('苗根移开了');
 expect(document.querySelector('[aria-label="此地留下的变化"]')?.textContent).toContain(`灵草：${game.value.herbs-4} → ${game.value.herbs}`);
 expect(document.body.textContent).not.toContain('与药工试种分圃 · 收取灵草');
 const count=calls;
 document.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();await nextTick();
 await click('分圃木签');expect(calls).toBe(count);
 expect(document.querySelector('[aria-label="此地留下的变化"]')).toBeTruthy();
});
