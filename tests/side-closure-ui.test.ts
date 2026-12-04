// @vitest-environment happy-dom
import {afterEach, expect, it, vi} from 'vitest';
import {createApp,h,shallowRef,nextTick,type App} from 'vue';
import FoundationPanel from '../src/foundation-journey/FoundationPanel.vue';
import {journeyPlayer} from '../tools/foundation-journey-checkpoint';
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
 expect(document.querySelector('[aria-label="人物对白"]')?.textContent).toContain('说轮到别人了。我听他的');
 expect(document.querySelector('[aria-label="此地留下的变化"]')?.textContent).toContain(`灵草：${game.value.herbs-4} → ${game.value.herbs}`);
 expect(document.body.textContent).not.toContain('与药工试种分圃 · 收取灵草');
 const count=calls;
 document.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();await nextTick();
 expect(document.querySelector('.narrative-world [data-hotspot="closure"]')).toBeNull();
 await click('阙明棠');await click('分圃木签');expect(calls).toBe(count);
 expect(document.querySelector('[aria-label="此地留下的变化"]')).toBeTruthy();
});

it('旅亭老人可直接点，沿阿团脚印与另挂路标不需圆标', async () => {
  vi.useFakeTimers();
  const player = journeyPlayer(foundationSiteCheckpoint('estate', true));
  player.act({ kind: 'travel', destination: 'inn' });
  const game = shallowRef(player.state);
  let commands = 0;
  app = createApp({ render: () => h(FoundationPanel, {
    game: game.value, busy: false,
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: `inn-ui-${++commands}` }); },
  }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  const hotspot = (id: string) => document.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`);
  const click = async (button: HTMLButtonElement | null | undefined) => {
    expect(button).toBeTruthy();
    expect(button!.disabled).toBe(false);
    button!.click();
    await nextTick();
    await vi.advanceTimersByTimeAsync(5000);
    await nextTick();
  };
  const choice = (label: string) => [...document.querySelectorAll('button')].find(button => button.textContent?.includes(label));
  const speech = () => document.querySelector('[aria-label="人物对白"]')?.textContent;

  expect(hotspot('encounter')?.querySelector('img')?.alt).toBe('亭中老人');
  expect(hotspot('inn-trace')?.querySelector('.hotspot-mark')).toBeNull();
  await click(hotspot('encounter'));
  expect(speech()).toContain('来檐下避避雨');
  expect(commands).toBe(0);
  await click(hotspot('inn-trace'));
  await click(choice('循泥脚印跟随阿团'));
  await click(hotspot('encounter'));
  expect(speech()).toContain('窝里有两只小的');
  await click(choice('把旧灯留在亭内'));
  expect(hotspot('closure')?.querySelector('img')?.alt).toBe('亭中老人');
  expect(hotspot('encounter')?.querySelector('.hotspot-mark')).toBeNull();
  expect(hotspot('encounter')?.textContent).toContain('行旅近况');
  await click(hotspot('encounter'));
  await click(choice('接续陆迟与旧师长的近况'));
  expect(game.value.foundationJourney.oldFriend).toBe(true);
  expect(hotspot('encounter')).toBeNull();
  await click(hotspot('closure'));
  await click(choice('添一碗面'));
  expect(game.value.foundationJourney.aftermath.inn).toBe(true);
});
