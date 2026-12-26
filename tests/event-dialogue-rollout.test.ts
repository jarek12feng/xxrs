// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { createApp, h, nextTick, shallowRef } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import EventScene from '../src/scene2d/EventScene.vue';
import OccasionScene from '../src/presentation/OccasionScene.vue';
import { setDialogueSpeed } from '../src/presentation/dialogue/preferences';
import { socialConversation } from '../src/social-conversation';
import { eventSpeech } from '../src/presentation/dialogue/event-speech';
import { createCultivator } from '../tools/cultivator-fixture';

let dispose = () => {};
afterEach(() => { dispose(); document.body.innerHTML = ''; vi.useRealTimers(); });
it("只在确有自备丹药时问及余丹，失约独行则无人开口", () => {
  const s = createCultivator("遗府", "wood", 42);
  s.pending = { id: "1:36:relic", kind: "relic" };
  s.pills = 0;
  expect(eventSpeech(s)?.lines.join("")).toContain("方子给我抄一份");
  s.pills = 1;
  expect(eventSpeech(s)?.lines.join("")).toContain("你那一枚");
  s.story.choice = "missed";
  expect(eventSpeech(s)).toBeNull();
});

function setup() { vi.useFakeTimers(); setDialogueSpeed('normal'); }
it('陆迟说完分丹的打算后才可决定去留，快进显示原话且不替玩家作答', async () => {
  setup();
  const s = createCultivator('遗府', 'wood', 42);
  s.pending = { id: '1:36:relic', kind: 'relic' };
  s.pills = 0;
  const speech = eventSpeech(s)!;
  const choose = vi.fn();
  const app = createApp({ render: () => h(EventScene, {
    title: '一丹，两条仙途', image: '', body: '陆迟递来丹瓶。', speaker: speech.speaker, speechTurns: speech.lines,
  }, {
    default: () => h('button', { onClick: choose }, '留下筑基丹'),
    exit: () => h('button', { onClick: choose }, '将丹药交给陆迟'),
  }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  dispose = () => app.unmount();
  expect(document.querySelector('.event-actions')).toBeNull();
  document.querySelector<HTMLButtonElement>('.read-all')!.click();
  await nextTick();
  expect(document.querySelector('.spoken-visible')?.textContent).toBe(speech.lines.join('\n'));
  expect(document.activeElement).toBe(document.querySelector('.speech-content'));
  expect(document.querySelector('.event-actions')?.textContent).toContain('留下筑基丹');
  expect(document.querySelector('.event-exit')?.textContent).toContain('将丹药交给陆迟');
  expect(choose).not.toHaveBeenCalled();
});
it('陆迟只在察觉有伤时问诊，遗府重提凉茶以听过身世为准', () => {
  const s = createCultivator('雪夜', 'wood', 42);
  s.pending = { id: 'visit', kind: 'visit' };
  const hear = () => eventSpeech(s)?.lines.join('');
  expect(hear()).not.toContain('受伤了');
  s.injury = 1;
  expect(hear()).toContain('受伤了');
  s.pending = { id: 'relic', kind: 'relic' };
  s.realm = 1;
  expect(hear()).not.toContain('凉茶');
  s.memories.confided = true;
  expect(hear()).toContain('凉茶');
});
it('event speech reveals priced choices only after the last turn and preserves them on replay', async () => {
  setup(); const timeouts=vi.spyOn(globalThis, "setTimeout"); const cancellations=vi.spyOn(globalThis, "clearTimeout"); const choose = vi.fn();
  const event = shallowRef({ title:'渡口相叙', image:'', speaker:'陆迟', body:'陆迟收起旧剑：“我娘还在等他。”他递来家书。', speechTurns:['我娘还在等他。','这封信，想托你带上。'] });
  const app=createApp({ render:()=>h(EventScene,event.value,{default:()=>h('button',{class:'choice',onClick:choose},'带信上路 · 一月')}) });
  app.mount(document.body.appendChild(document.createElement('div'))); dispose=()=>app.unmount();
  expect(document.querySelector('.spoken-visible')?.textContent).toBe('');
  expect(document.querySelector('.event-prose')?.textContent).not.toContain('陆迟收起旧剑');
  expect(document.querySelector('.choice')).toBeNull();
  const dock=document.querySelector('.conversation-dock');
  expect(dock?.querySelector('.event-speech .conversation-name')?.textContent).toBe('陆迟');
  expect(dock?.querySelector('.event-prose')).toBeNull();
  document.querySelector<HTMLButtonElement>('.spoken-line')!.click(); await nextTick();
  expect(document.querySelector('.spoken-visible')?.textContent).toBe('我娘还在等他。');
  event.value={...event.value, speechTurns:[...event.value.speechTurns]};
  await nextTick();
  expect(document.querySelector('.conversation-dock')).toBe(dock);
  expect(document.querySelector('.spoken-visible')?.textContent).toBe('我娘还在等他。');
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key:' ', bubbles:true, cancelable:true }));
  await nextTick();
  expect(document.querySelector('.choice')).toBeNull();
  expect(await readDialogue()).toContain('这封信');
  const choice=document.querySelector<HTMLButtonElement>('.choice')!;
  expect(choice.disabled).toBe(false); expect(choice.textContent).toContain('一月');
  document.querySelector<HTMLButtonElement>('[aria-label="收起对白"]')!.click(); await nextTick();
  expect(dock?.contains(choice)).toBe(true);
  expect(choice.disabled).toBe(false);
  document.querySelector<HTMLButtonElement>('.event-recall')!.click(); await nextTick();
  await nextTick();
  expect(document.activeElement).toBe(dock?.querySelector('.speech-content'));
  expect(await readDialogue()).toContain('这封信');
  expect(choose).not.toHaveBeenCalled();
  document.querySelector<HTMLButtonElement>('.event-read')!.click(); await nextTick();
  expect(document.querySelector('.event-prose')?.textContent).toContain('陆迟收起旧剑');
  choice.click(); expect(choose).toHaveBeenCalledOnce();
  event.value={...event.value,title:'告别',speechTurns:['先回去吧。']}; await nextTick();
  expect(document.querySelector('.spoken-visible')?.textContent).toBe('');
  dispose(); dispose=()=>{}; // Vue also schedules a 3000ms devtools probe; verify only speech timer handles.
  timeouts.mock.calls.forEach((call,index)=>{ if(call[1]===35) expect(cancellations).toHaveBeenCalledWith(timeouts.mock.results[index]!.value); });
  timeouts.mockRestore(); cancellations.mockRestore();
});
it('occasion questions immediately replace unfinished speech; reading never selects a question', async () => {
  setup(); const close=vi.fn();
  const app=createApp({render:()=>h(OccasionScene,{title:'灯下',background:'',speaker:'苏婉宁',opening:'先吃饭，路上的事慢慢说。',choices:[{id:'road',label:'问前路',speech:'我想再沿潮岸走走。\n有了打算，先给你捎信。'}],onClose:close})});
  app.mount(document.body.appendChild(document.createElement('div'))); dispose=()=>app.unmount();
  const question=document.querySelector<HTMLButtonElement>('.occasion-options button')!;
  const dock=question.closest('.conversation-actions')?.closest('.conversation-dock');
  expect(dock?.querySelector('.occasion-speech .conversation-name')?.textContent).toBe('苏婉宁');
  expect(question.disabled).toBe(false); question.click(); await nextTick();
  await nextTick();
  expect(document.activeElement).toBe(dock?.querySelector('.speech-content'));
  document.querySelector<HTMLButtonElement>('.spoken-line')!.click(); await nextTick();
  expect(document.querySelector('.spoken-visible')?.textContent).toBe('我想再沿潮岸走走。');
  expect(await readDialogue()).toContain('先给你捎信');
  question.click(); await nextTick();
  expect(dock?.querySelector('.spoken-visible')?.textContent).toBe('');
  expect(await readDialogue()).toContain('我想再沿潮岸走走');
  document.querySelector<HTMLButtonElement>('[aria-label="收起对白"]')!.click(); await nextTick();
  question.click(); await nextTick();
  expect(await readDialogue()).toContain('我想再沿潮岸走走');
  expect(close).not.toHaveBeenCalled();
  dispose(); dispose=()=>{}; expect(vi.getTimerCount()).toBe(0);
});
it('social greeting uses the actual companion and relationship instead of their profile slogan', () => {
  const s=createCultivator('相叙','wood',42); s.social.gender='male';
  expect(socialConversation(s)).toEqual([]);
  s.social.met=true;
  expect(socialConversation(s).join('')).toContain('图');
  expect(socialConversation(s).join('')).not.toContain('绘山河');
  s.social.gender='female';
  expect(socialConversation(s).join('')).toContain('阵');
  s.social.bonded=true;
  expect(socialConversation(s).join('')).toContain('回来');
});

it('event projection names current speakers and omits solo exploration and absent scenes', () => {
  const s=createCultivator('相叙','wood',42);
  expect(eventSpeech(s)).toBeNull();
  s.pending={id:'meeting',kind:'meeting'};
  expect(eventSpeech(s)?.speaker).toBe('陆迟');
  s.pending={id:'letter',kind:'letter'};
  expect(eventSpeech(s)?.lines.join('')).toContain('得过了筑基这一关');
  s.realm=1;
  expect(eventSpeech(s)?.lines.join('')).not.toContain('得过了筑基这一关');
  s.pending={id:'relic',kind:'relic'}; s.story.choice='missed';
  expect(eventSpeech(s)).toBeNull();
  s.pending={id:'crossing',kind:'crossing'};
  expect(eventSpeech(s)).toBeNull();
  s.pending=null; s.social.gender='male'; s.social.scene={id:'night',kind:'night'};
  expect(eventSpeech(s)?.lines.join('')).toContain('闭关');
  expect(eventSpeech(s)?.speaker).toBe('苏婉宁');
  expect(eventSpeech(s)?.lines.join('')).not.toContain('众人走得很慢');
  s.social.answers.walk = 'care';
  expect(eventSpeech(s)?.lines[0]).toContain('一篓药');
  s.social.gender='female';
  expect(eventSpeech(s)?.lines[0]).toContain('接完阵纹');
  s.social.answers.walk = 'mark';
  expect(eventSpeech(s)?.lines[0]).toContain('补下的记号');
  expect(eventSpeech(s)?.lines.join('')).not.toContain('替药工敷过药');
  expect(eventSpeech(s)?.speaker).toBe('尹照川');
  expect(eventSpeech(s)?.lines.join('')).toContain('经书');
  s.social.scene=null;
  expect(eventSpeech(s)).toBeNull();
});
