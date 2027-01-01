// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { createApp, h, nextTick, type App } from 'vue';
import ActionFeedback from '../src/ActionFeedback.vue';
import { actionReceipt } from '../src/action-feedback';
import { createCultivator } from '../tools/cultivator-fixture';
let app: App;
afterEach(() => {app?.unmount(); document.body.innerHTML=''; vi.useRealTimers(); vi.restoreAllMocks();});
async function mount(reduced = false, onSound = vi.fn(), major = false) {
  vi.useFakeTimers({toFake:['setTimeout','clearTimeout']});
  vi.spyOn(window, 'matchMedia').mockReturnValue({matches:reduced,addEventListener(){},removeEventListener(){}} as unknown as MediaQueryList);
  const before=createCultivator('精进','wood',42); before.realm=2;
  const after=structuredClone(before); after.conclave.stage=1;
  if (major) { before.realm=0; after.realm=1; after.limit=before.limit+1200; }
  const receipt=actionReceipt(before,after,{type:'conclave',action:{kind:'mid'}})!;
  app=createApp({render:()=>h(ActionFeedback,{receipt,expanded:true,onSound})});
  app.mount(document.body.appendChild(document.createElement('div')));await nextTick();
  return receipt;
}
it('rolls actual values, Escape reveals exact results, and unmount cancels playback',async()=>{
  const receipt=await mount();
  const stat=receipt.advancement!.stats[0]!;
  expect(document.querySelector('.advancement-stat strong')?.textContent).toBe(String(stat.before));
  const scheduled=vi.spyOn(globalThis,'setTimeout'), cancelled=vi.spyOn(globalThis,'clearTimeout');
  await vi.advanceTimersByTimeAsync(1800); await nextTick();
  expect(document.querySelector('.advancement-actor img[src*="awaken"]')).toBeNull();
  expect(document.querySelector('.advancement-stage')?.classList.contains('standing')).toBe(false);
  const frameTimer=scheduled.mock.results.filter((_, i) => scheduled.mock.calls[i]![1] === 3600 / 73).at(-1)!.value;
  expect(Number(document.querySelector('.advancement-stat strong')?.textContent)).toBeGreaterThan(stat.before);
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await nextTick();
  expect(document.querySelector('.advancement-stat strong')?.textContent).toBe(String(stat.after));
  expect(document.querySelector('.playing')).toBeNull();
  expect(document.querySelector('.advancement-stage')?.classList.contains('standing')).toBe(true);
  expect(cancelled).toHaveBeenCalledWith(frameTimer);
  app.unmount();
});
it('reduced motion directly shows final attributes without timers',async()=>{
  const receipt=await mount(true);
  expect(document.querySelector('.playing')).toBeNull();
  expect(document.querySelector('.advancement-stat strong')?.textContent).toBe(String(receipt.advancement!.stats[0]!.after));
  expect(vi.getTimerCount()).toBe(0);
});

it('unmounting during the animation cancels the pending frame',async()=>{
  await mount();
  const scheduled=vi.spyOn(globalThis,'setTimeout'),cancelled=vi.spyOn(globalThis,'clearTimeout');
  await vi.advanceTimersByTimeAsync(100);await nextTick();
  const timer=scheduled.mock.results.filter((_, i) => scheduled.mock.calls[i]![1] === 3600 / 73).at(-1)!.value;
  app.unmount();expect(cancelled).toHaveBeenCalledWith(timer);
});

it('keeps the old realm during gathering and synchronizes three sound beats without replay after skip',async()=>{
  const sound=vi.fn();await mount(false,sound);
  expect(document.querySelector('.advancement-heading strong')?.textContent).toBe('金丹前期');
  expect(sound.mock.calls.flat()).toEqual(['minor-gather']);
  await vi.advanceTimersByTimeAsync(1250);await nextTick();
  expect(document.querySelector('.advancement-heading strong')?.textContent).toBe('金丹中期');
  expect(sound.mock.calls.flat()).toEqual(['minor-gather','minor-break']);
  expect(document.querySelectorAll('.advancement-stat.settled')).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(1750);
  expect(sound.mock.calls.flat()).toEqual(['minor-gather','minor-break']);
  expect(document.querySelector('.advancement-stage.standing')).not.toBeNull();
  await vi.advanceTimersByTimeAsync(350);
  expect(sound.mock.calls.flat()).toEqual(['minor-gather','minor-break','minor-settle']);
  expect(document.querySelector('.advancement-stage.standing')).not.toBeNull();
  expect(document.querySelectorAll('.advancement-stat.settled')).toHaveLength(4);
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  await vi.advanceTimersByTimeAsync(5000);
  expect(sound).toHaveBeenCalledTimes(3);
});
it('early skip cancels future sound beats; reduced motion has only one completion sound',async()=>{
  const sound=vi.fn();await mount(false,sound);
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  await vi.advanceTimersByTimeAsync(5000);
  expect(sound.mock.calls.flat()).toEqual(['minor-gather']);
  app.unmount();sound.mockClear();await mount(true,sound);
  expect(sound.mock.calls.flat()).toEqual(['minor-settle']);
});

it('major breakthrough sound waits for condensation, skip cancels it, reduced motion uses a short completion',async()=>{
  const sound=vi.fn(); await mount(false,sound,true);
  expect(document.querySelector('#feedback-title')?.textContent).toBe('凝神叩关');
  expect(sound).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(2399);
  expect(sound).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(sound.mock.calls.flat()).toEqual(['breakthrough']);
  expect(document.querySelector('#feedback-title')?.textContent).toBe('道基初成');
  expect(document.querySelector('.life-gain')).toBeNull();
  await vi.advanceTimersByTimeAsync(2400);
  expect(document.querySelector('.life-gain')?.textContent).toContain('+100 年');
  expect(document.querySelector('.realm-view')?.getAttribute('style')).toContain('qingzhang-pass');
  expect(document.querySelector('.ritual-caption')?.textContent).toContain('青嶂');
  app.unmount();sound.mockClear();await mount(false,sound,true);
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  await vi.advanceTimersByTimeAsync(8000);
  expect(sound).not.toHaveBeenCalled();
  app.unmount();await mount(true,sound,true);
  expect(sound.mock.calls.flat()).toEqual(['minor-settle']);
});

it.each([
  '苏婉宁把她画的那半页另署了名：「这一页随药船。」',
  '苏婉宁把副图分开收好：「我的下一张图，我自己画。」',
])('shows the chart reply on the settled Golden Core receipt before confirmation', async reply => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({matches:true,addEventListener(){},removeEventListener(){}} as unknown as MediaQueryList);
  const before = createCultivator('验景','wood',42);
  before.realm = 1;
  const after = structuredClone(before);
  after.realm = 2;
  after.foundationJourney.heroine.meeting = 'insight';
  after.foundationJourney.heroine.map = 'public';
  const other = '贺崇寄来一只药盒。';
  after.proofChronicle = { entries: [], goldenVoices: [reply, other] };
  const receipt = actionReceipt(before, after, {type:'goldenCore',action:{kind:'break'}})!;
  const onClose = vi.fn();
  app = createApp({render: () => h(ActionFeedback, {receipt, expanded:true, onClose})});
  app.mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  expect(document.querySelector('.realm-view')?.getAttribute('style')).toContain('cloud-frontier');
  expect(document.querySelector('.proof-reply')?.textContent).toBe(reply);
  const record = document.querySelector<HTMLDetailsElement>('.advancement-details');
  expect(record?.open).toBe(false);
  expect(record?.textContent).toContain(other);
  expect(record?.textContent).not.toContain(reply);
  expect(document.querySelector('.receipt-confirmation .receipt-next')?.textContent).toBe(receipt.next);
  document.querySelector<HTMLButtonElement>('.receipt-confirmation button')!.click();
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('跳过元婴圆满演出后，立碑去处跟随玩家选择的工程', async () => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({matches:true,addEventListener(){},removeEventListener(){}} as unknown as MediaQueryList);
  const before = createCultivator('归一', 'wood', 42);
  before.realm = 3;
  before.nascentJourney.works.plan = 'locks';
  before.nascentJourney.growth.cultivation = 2399;
  const after = structuredClone(before);
  after.nascentJourney.growth.cultivation = 2400;
  const receipt = actionReceipt(before, after, {type:'advance',activity:'cultivate',months:1})!;
  app = createApp({ render: () => h(ActionFeedback, { receipt, expanded:true }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  expect(document.querySelector('.gift.revealed')?.textContent).toContain('接舟岸的双岸水则石');
  expect(document.querySelector('.receipt-next')?.textContent).toContain('把水尺交给当值船工');
  expect(document.querySelector('.advancement-stat strong')?.textContent).toBe('2400');
  expect(document.querySelector('.advancement-stats')?.textContent).not.toContain('婴元上限');
  expect(document.querySelector('.receipt-confirmation button')?.textContent).toContain('收功起身');
});

it.each([0, 1])('炼气灵材第 %i 关先说明可达境界，保留上限和真实差额', async (gate) => {
  const before = createCultivator('试药','wood',42);
  before.qiJourney.cultivation.middle = true;
  before.qiJourney.essence = true;
  before.qiJourney.gates = gate;
  before.qi = gate ? 250 : 130;
  const after = structuredClone(before);
  after.qiJourney.essence = false;
  after.qiJourney.gates++;
  after.month++;
  const receipt = actionReceipt(before, after, {type:'qiJourney',action:'refine'})!;
  app = createApp({render: () => h(ActionFeedback,{receipt,expanded:false})});
  app.mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  const result = document.querySelector('.qi-limit')!;
  expect(result.querySelector('strong')?.textContent).toBe(gate ? '仍是炼气后期 · 修为 250' : '仍是炼气中期 · 修为 130');
  expect(result.textContent).toContain(gate ? '距圆满还差 110 修为' : '距后期还差 110 修为');
  expect(result.textContent).toContain('回洞府吐纳');
  expect(result.textContent).toContain(gate ? '359 → 360' : '239 → 359');
  expect(result.textContent?.includes('距圆满还差 110 修为')).toBe(!!gate);
});

it("机缘追索以行前相同的年月显示，收功突破同时保留线索出处", async () => {
  const before = createCultivator("观潮","wood",42);
  before.realm = 2;
  const after = structuredClone(before);
  after.conclave.stage = 1;
  const receipt = actionReceipt(before,after,{type:"conclave",action:{kind:"mid"}})!;
  vi.spyOn(window, "matchMedia").mockReturnValue({matches:true,addEventListener(){},removeEventListener(){}} as unknown as MediaQueryList);
  receipt.fieldOutcome = "离照雷痕 · 追索有成";
  receipt.months = 96;
  app = createApp({render:()=>h(ActionFeedback,{receipt,expanded:true})});
  app.mount(document.body.appendChild(document.createElement("div")));
  await nextTick();
  expect(document.querySelector(".receipt-time")?.textContent).toContain("8 年");
  expect(document.querySelector(".receipt-note")?.textContent).toContain("离照雷痕");
  expect(document.querySelector(".verse")?.textContent).toBe(receipt.advancement!.moment.release);
});
