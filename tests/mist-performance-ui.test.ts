import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import MistWorld from '../src/scene2d/MistWorld.vue';
import MistPanel from '../src/MistPanel.vue';

const apps: ReturnType<typeof createApp>[] = [];
afterEach(() => { apps.splice(0).forEach(app => app.unmount()); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function mount(completed = false) {
  const s = createGame('归途','wood',42);
  s.adventure.mist.stage = 'garden'; s.adventure.mist.garden = completed;
  const game = shallowRef(s); const host = document.createElement('div'); const performing = vi.fn();
  const app = createApp({ render: () => h(MistWorld,{ game:game.value, onPerforming:performing }) });
  app.mount(host); apps.push(app);
  const save = (patch: Partial<typeof s.adventure.mist>) => {
    const next = structuredClone(game.value); Object.assign(next.adventure.mist,patch); game.value = next;
  };
  return { host, game, save, performing, app };
}
it.each(['letter','camp','station'] as const)('雾海 %s 进场与交谈时主角和同行者分开站立', async stage => {
  const game = createGame('寻信','wood',42,'insightful','male');
  game.adventure.mist.stage = stage;
  if (stage !== 'letter') game.adventure.mist.partner = 'companion';
  const host = document.createElement('div');
  const app = createApp({ render: () => h(MistPanel,{game,busy:false}) });
  app.mount(host); apps.push(app);
  const hero = host.querySelector<HTMLElement>('.walking-actor')!;
  const witness = host.querySelector<HTMLElement>('.mist-luchi, .scene-actor[data-hotspot="person"]')!;
  const gap = () => parseFloat(witness.style.left) - parseFloat(hero.style.left);
  expect(gap()).toBeGreaterThanOrEqual(13);
  host.querySelector<HTMLButtonElement>('[data-hotspot="person"]')!.click();
  await nextTick();
  expect(gap()).toBeGreaterThanOrEqual(13);
});

it.each(['letter','garden','station','gate','archive','home','shrine','camp'] as const)('雾海 %s 的现场物件可直接查看', async stage => {
  const game = createGame('寻信','wood',42);
  game.adventure.mist.stage = stage;
  const act = vi.fn();
  const host = document.createElement('div');
  const app = createApp({ render: () => h(MistPanel,{game,busy:false,onAct:act}) });
  app.mount(host); apps.push(app);
  const clue = host.querySelector<HTMLButtonElement>(stage === 'camp' ? '[data-hotspot="channel"]' : '[data-hotspot="object"]')!;
  expect(clue.querySelector('.hotspot-mark')).toBeNull();
  clue.click();
  await nextTick();
  expect(host.querySelector('.narrative-inspector')).not.toBeNull();
  expect(act).not.toHaveBeenCalled();
});
it('与道友同归可单独问陆迟，家书送达后茶摊不再站着陆迟', async () => {
  const s = createGame('归途','wood',42,'insightful','male');
  s.adventure.mist.stage = 'home';
  s.adventure.mist.partner = 'companion';
  const game = shallowRef(s);
  const act = vi.fn();
  const host = document.createElement('div');
  const app = createApp({render:() => h(MistPanel,{game:game.value,busy:false,onAct:act})});
  app.mount(host); apps.push(app);
  host.querySelector<HTMLButtonElement>('[data-hotspot="market-luchi"]')!.click();
  await nextTick();
  expect(host.querySelector('.npc-speech')?.textContent).toContain('父亲的名字');
  expect(act).not.toHaveBeenCalled();
  const returned = structuredClone(s);
  returned.journey.maps.sea = 3;
  game.value = returned;
  await nextTick();
  expect(host.querySelector('[data-hotspot="market-luchi"]')).toBeNull();
});
it('初始完成只有最终现场；保存前无成功反馈；短反馈自行结束且不修改结果', async () => {
  vi.useFakeTimers(); const loaded = mount(true);
  expect(loaded.host.querySelector('[role=status]')).toBeNull();
  expect(loaded.host.querySelector('.restored')).not.toBeNull();
  loaded.app.unmount(); apps.splice(apps.indexOf(loaded.app),1);
  const {host,game,save,performing} = mount();
  expect(host.querySelector('.restored')).toBeNull();
  expect(host.querySelector('[role=status]')).toBeNull();
  const timersBefore = vi.getTimerCount();
  save({ garden:true }); await nextTick();
  expect(vi.getTimerCount()).toBe(timersBefore + 1);
  expect(performing).toHaveBeenCalledOnce();
  expect(host.textContent).toContain('水流接上石渠');
  const persisted = JSON.stringify(game.value);
  expect(host.querySelector('.mist-performance button')).toBeNull();
  vi.advanceTimersByTime(1800); await nextTick();
  expect(host.querySelector('[role=status]')).toBeNull();
  expect(host.querySelector('.restored')).not.toBeNull();
  expect(JSON.stringify(game.value)).toBe(persisted);
  expect(vi.getTimerCount()).toBe(timersBefore);
});
it('阶段切换成功反馈，失败不显示开门，切场景与卸载取消计时器', async () => {
  vi.useFakeTimers(); const {host,save,app} = mount();
  save({stage:'archive', passed:true, attempts:1}); await nextTick();
  expect(host.querySelector('.record-table.archive')).not.toBeNull();
  expect(host.textContent).toContain('最后一道阵纹散开');
  save({stage:'camp'}); await nextTick(); expect(vi.getTimerCount()).toBe(0);
  save({stage:'gate',passed:false, attempts:2}); await nextTick();
  expect(host.textContent).toContain('退回阵门外');
  expect(host.querySelector('.record-table.archive')).toBeNull();
  app.unmount(); apps.splice(apps.indexOf(app),1); expect(vi.getTimerCount()).toBe(0);
});
it('后台中止演出，恢复前台不重播；Escape 可跳过', async () => {
  vi.useFakeTimers(); const {host,save} = mount();
  save({garden:true}); await nextTick();
  vi.spyOn(document,'hidden','get').mockReturnValue(true);
  document.dispatchEvent(new Event('visibilitychange')); await nextTick();
  expect(host.querySelector('[role=status]')).toBeNull(); expect(vi.getTimerCount()).toBe(0);
  vi.restoreAllMocks(); document.dispatchEvent(new Event('visibilitychange'));
  save({stage:'station',station:true}); await nextTick();
  window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); await nextTick();
  expect(host.querySelector('[role=status]')).toBeNull();
});
it('减少动态效果保留完成现场、不创建演出计时器', async () => {
  vi.useFakeTimers(); vi.spyOn(window,'matchMedia').mockReturnValue({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()} as unknown as MediaQueryList);
  const {host,save} = mount(); save({garden:true}); await nextTick();
  expect(host.querySelector('.restored')).not.toBeNull(); expect(host.querySelector('[role=status]')).toBeNull(); expect(vi.getTimerCount()).toBe(0);
});

it('继续选择现场热点时停止短反馈并保留已完成的场景', async () => {  vi.useFakeTimers();
  const s = createGame('归途','wood',42); s.adventure.mist.stage = 'garden';
  const game = shallowRef(s), host = document.createElement('div');
  const app = createApp({ render: () => h(MistPanel, {game:game.value,busy:false}) });
  app.mount(host); apps.push(app); await nextTick();
  const next = structuredClone(s); next.adventure.mist.garden = true; game.value = next;
  await nextTick(); await nextTick();
  expect(host.querySelector('.mist-performance')).not.toBeNull();
  host.querySelector<HTMLButtonElement>('[data-hotspot="road"]')!.dispatchEvent(new MouseEvent('click'));
  await nextTick();
  expect(host.querySelector('.mist-performance')).toBeNull();
  expect(host.querySelector('.mist-garden.restored')).not.toBeNull();
  expect(host.querySelector('.narrative-inspector')).not.toBeNull();
});

it('筑基雾海用筑基步态走近，未加载或女性无步态时直接可操作', async () => {
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const show = async (gender: 'male' | 'female') => {
    const s = createGame('雾海行走', 'wood', 42, 'insightful', gender);
    s.realm = 1;
    s.adventure.mist.stage = 'garden';
    const game = shallowRef(s), host = document.createElement('div');
    const app = createApp({ render: () => h(MistPanel, { game: game.value, busy: false }) });
    app.mount(host); apps.push(app); await nextTick();
    return host;
  };
  const male = await show('male');
  const crop = male.querySelector('.walk-crop img')!;
  expect(crop.getAttribute('src')).toContain('hero-life/foundation-walk');
  crop.dispatchEvent(new Event('load')); await nextTick();
  male.querySelector<HTMLButtonElement>('[data-hotspot="object"]')!.click(); await nextTick();
  expect(male.textContent).not.toContain('略过走近');
  expect(male.querySelector('.narrative-inspector')).toBeNull();
  vi.mocked(requestAnimationFrame).mock.calls.at(-1)![0](performance.now() + 3000); await nextTick();
  expect(male.textContent).not.toContain('略过走近');
  expect(male.querySelector('.narrative-inspector')).not.toBeNull();

  const female = await show('female');
  female.querySelector<HTMLButtonElement>('[data-hotspot="object"]')!.click(); await nextTick();
  expect(female.textContent).not.toContain('略过走近');
  expect(female.querySelector('.narrative-inspector')).not.toBeNull();
});

it('独行时向石角问药，在无人的废驿查看旧信', async () => {
  const s = createGame('雾里认人', 'wood', 42);
  s.adventure.mist.stage = 'garden';
  s.adventure.mist.partner = 'solo';
  const game = shallowRef(s), host = document.createElement('div');
  const app = createApp({ render: () => h(MistPanel, { game: game.value, busy: false }) });
  app.mount(host); apps.push(app);
  expect(host.querySelector('[data-hotspot="person"]')?.textContent).toContain('石角');
  expect(host.querySelector('img[alt="石角"]')).not.toBeNull();
  const station = structuredClone(s);
  station.adventure.mist.stage = 'station';
  station.adventure.mist.station = true;
  station.adventure.mist.garden = true;
  game.value = station; await nextTick();
  expect(host.querySelector('[data-hotspot="person"]')).toBeNull();
  host.querySelector<HTMLButtonElement>('[data-hotspot="object"]')!.click(); await nextTick();
  expect(host.querySelector('.trace-detail')?.textContent).toContain('腰间的引灯叶');
});

it('点亮旧祠后可沿拓文续查家书，重读时按已有地图进度接续', async () => {
  const s = createGame('灯下家书', 'wood', 42);
  s.adventure.mist.stage = 'shrine';
  const game = shallowRef(s);
  const openTrail = vi.fn(), act = vi.fn();
  const host = document.createElement('div');
  const app = createApp({ render: () => h(MistPanel, { game: game.value, busy: false, onFamilyTrail: openTrail, onAct: act }) });
  app.mount(host); apps.push(app);
  const readWall = async () => {
    host.querySelector<HTMLButtonElement>('[data-hotspot="object"]')!.click();
    await nextTick();
  };
  await readWall();
  expect(host.querySelector('.family-trail-turn')).toBeNull();
  const lit = structuredClone(s);
  lit.adventure.mist.revisited = true;
  game.value = lit; await nextTick();
  await readWall();
  expect(host.querySelector('.family-trail-turn')?.textContent).toContain('回春谷');
  for (const [place, hint] of [['valley', '去雾岭'], ['peak', '旧墙上的字'], ['sea', '重读陆家的回话']] as const) {
    const next = structuredClone(game.value);
    next.journey.maps[place] = 3;
    game.value = next; await nextTick();
    expect(host.querySelector('.family-trail-turn')?.textContent).toContain(hint);
  }
  host.querySelector<HTMLButtonElement>('.family-trail-turn button')!.click();
  expect(openTrail).toHaveBeenCalledOnce();
  expect(act).not.toHaveBeenCalled();
});

it('雾海阵门把耗时写在入阵选项旁，同时保留灵石消耗和伤势风险', async () => {
  const game = createGame('雾海阵门', 'wood', 42);
  Object.assign(game.adventure.mist, { stage: 'gate', partner: 'solo', hazard: 'echo', vow: 'steady' });
  const host = document.createElement('div');
  const app = createApp({ render: () => h(MistPanel, { game, busy: false }) });
  app.mount(host);
  apps.push(app);
  host.querySelector<HTMLButtonElement>('[data-hotspot="object"]')!.click();
  await nextTick();
  const inspector = host.querySelector('[aria-label="现场操作"]')!;
  const challenge = [...inspector.querySelectorAll('button')].find(button => button.textContent?.includes('按约定入阵'));
  const priority = inspector.querySelector('[aria-label="当前入阵方案"]');
  expect(priority?.contains(challenge!)).toBe(true);
  expect(priority?.textContent).toContain('失败不新增伤势');
  expect(inspector.querySelector('.mist-gate-options')?.hasAttribute('open')).toBe(false);
  expect(challenge?.textContent).toContain('灵石');
  expect(challenge?.textContent).toContain('不耗月份');
  expect(inspector.textContent).toContain('失败伤势 +1');
  expect(inspector.querySelector('.adventure-footnote')).toBeNull();
});

it('从阵前同行者对白可以直接查看入阵办法，查看不结算', async () => {
  const game = createGame('阵前问路', 'wood', 42);
  Object.assign(game.adventure.mist, { stage: 'gate', partner: 'luchi', hazard: 'echo' });
  const act = vi.fn();
  const host = document.createElement('div');
  const app = createApp({ render: () => h(MistPanel, { game, busy: false, onAct: act }) });
  app.mount(host);
  apps.push(app);
  host.querySelector<HTMLButtonElement>('[data-hotspot="person"]')!.click();
  await nextTick();
  const next = [...host.querySelectorAll('button')].find(button => button.textContent?.includes('到阵前查看入阵办法'));
  expect(next?.disabled).toBe(false);
  next!.click();
  await nextTick();
  expect(host.querySelector('.narrative-inspector')?.textContent).toContain('先选入阵方式');
  expect(act).not.toHaveBeenCalled();
});

it("山祠旧药圃按去留和年岁变化，可单独查看，不触发任务", async () => {
  const s = createGame("归途","wood",42);
  s.adventure.mist.stage = "shrine";
  s.adventure.rescueChoice = "roots";
  s.month = 240;
  const host = document.createElement("div");
  const act = vi.fn();
  const app = createApp({render: () => h(MistPanel,{game:s,busy:false,onAct:act})});
  app.mount(host); apps.push(app);
  const bed = host.querySelector<HTMLButtonElement>('[data-hotspot="old-bed"]')!;
  expect(bed.querySelectorAll("img.shoot")).toHaveLength(3);
  expect(bed.querySelectorAll("img.wall-vine")).toHaveLength(1);
  bed.click();
  await nextTick();
  expect(host.querySelector(".narrative-inspector")?.textContent).toContain("药藤");
  expect(act).not.toHaveBeenCalled();
  expect(s.month).toBe(240);
});
