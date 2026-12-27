// @vitest-environment happy-dom
import {afterEach,expect,it,vi} from 'vitest';
import {createApp,nextTick,type App as VueApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../src/App.vue';
import {createGame,dispatch,type State} from '../src/core';
import {load,save} from '../src/save';
import {foundationStep} from '../tools/foundation-playthrough';
import {readDialogue} from './read-dialogue';
vi.mock('../src/save',()=>({load:vi.fn(),save:vi.fn()}));
vi.mock('../src/scene2d/renderer',()=>({mountStage:()=>{throw new Error('use accessible scene');}}));
let app:VueApp;
async function flush(){for(let i=0;i<12;i++)await nextTick();}
function button(text:string){const b=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes(text));expect(b,text).toBeTruthy();return b!;}
async function click(text:string){const b=button(text);expect(b.disabled,text).toBe(false);b.click();await flush();}
async function mount(s:State){localStorage.clear();vi.mocked(load).mockResolvedValue({state:s,recovered:false});vi.mocked(save).mockResolvedValue();app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();await click('继续游戏');}
function rescued(){let s=createGame('初来','wood',42,'insightful','male');for(const [i,action] of ['inspect','depart','medicine','prepare','depart','trail','challenge','return'].entries())s=dispatch(s,{id:`rescue-${i}`,type:'adventure',action:action as never});return s;}
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.clearAllMocks();});
it('shows identity and motivation before rescue, with no bag, manuals, sect or cultivation entrance',async()=>{
 await mount(createGame('初来','wood',42,'insightful','male'));
 const dock=()=>document.querySelector('.quick-dock')?.textContent??'';
 expect(dock()).not.toContain('储物袋');expect(dock()).not.toContain('功法');
 expect([...document.querySelectorAll('button')].some(b=>b.textContent?.includes('洞府修行'))).toBe(false);
 const arrivalPouch = () => document.querySelector<HTMLButtonElement>('[data-object="origin"]')!;
 expect(arrivalPouch().querySelector("img")?.getAttribute("src")).toContain("ferry-herb-pouch");
 expect(arrivalPouch().dataset.pouchState).toBe("landed");
 expect(document.querySelector('[aria-label="药乡启程"]')).toBeNull();
 await click('药包');
 expect(document.querySelector('[aria-label="药乡启程"]')?.textContent).toContain('药包底下');
 expect(document.querySelector('.notes-toggle')).toBeNull();
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 await flush();
 expect(document.activeElement).toBe(arrivalPouch());
 arrivalPouch().click();
 await flush();
 expect(document.activeElement).toBe(arrivalPouch());
 expect(arrivalPouch().dataset.pouchState).toBe('landed');
 expect(save).not.toHaveBeenCalled();
 await click('把药包挪到干处');
 expect(arrivalPouch().dataset.pouchState).toBe("placed");
 expect(document.querySelector('.stage-interaction.has-target')).toBeNull();
 await click('展开引荐纸');
 expect(document.querySelector('[aria-label="药乡启程"]')?.textContent).toContain('阿禾');
 expect(document.querySelector('[aria-label="药乡启程"]')?.textContent).toContain('从小一起');
 expect(document.querySelector('[aria-label="药乡启程"]')?.textContent).toContain('隔着两层布');
 expect(document.querySelector('[aria-label="药乡启程"]')?.textContent).toContain('药庐找我');
 expect(document.querySelectorAll('[aria-label="药乡启程"] blockquote > span')).toHaveLength(2);
 expect(document.querySelector('[data-object="basket"]')).toBeNull();
 expect(document.querySelector('[aria-label="药乡启程"]')?.textContent).not.toContain('试着强压气息');
 await click('放缓呼吸');
 expect(document.querySelector('.first-breath')).not.toBeNull();
 expect(document.querySelector('.motive-choices')).toBeNull();
 expect(document.activeElement?.getAttribute('data-object')).toBe('uphill');
 expect(document.querySelector('.arrival-lead strong')?.textContent).toBe('望向山门');
 await click('望向山门');
 expect(document.querySelector('.conversation-dock .conversation-name')?.textContent).toContain('阿禾');
 expect(document.querySelector('.conversation-dock .conversation-name')?.textContent).toContain('忆起');
 expect(await readDialogue()).toBe('你将来也能飞得这么高么？这一趟上山，你想求什么？');
 expect(document.querySelectorAll('.conversation-dock .motive-choices button')).toHaveLength(5);
 expect(button('争天下第一').disabled).toBe(false);
 await click('想有能力护住牵挂的人');
 expect(document.querySelector('.first-breath')).toBeNull();
 await vi.waitFor(()=>expect(document.querySelector('.ferry-call')?.textContent).toContain('我爹'));
 expect(document.querySelector('[data-object="basket"]')).toBeNull();
 await click('听船家回话');
 expect(document.querySelector('.ferry-answer')?.textContent).toContain('药篓');
 expect(document.querySelector('[data-object="basket"]')).toBeNull();
 await click('看向岸边');
 expect(document.querySelector('.stage-interaction')?.classList.contains('has-target')).not.toBe(true);
 expect(button('漂回的药篓')).toBeTruthy();expect(dock()).not.toContain('储物袋');
 expect(document.querySelector('.feedback-layer')).toBeNull();
 expect(document.activeElement?.getAttribute('data-object')).toBe('basket');
 const saved=vi.mocked(save).mock.calls.at(-1)?.[0];
 expect([saved?.version,saved?.month,saved?.seed]).toEqual([createGame('新旅人','wood').version,0,42]);
 expect(saved?.adventure.clue).toBe(false);
 await click('漂回的药篓');
 expect(document.querySelector('[data-object=basket]')?.textContent).toContain('已查明');
 expect(document.querySelector('.stage-interaction')?.textContent).toContain('我叫陆迟');
 expect(document.querySelector('.stage-interaction')?.textContent).toContain('青瘴粉');
 expect(document.activeElement).toBe(document.querySelector('.conversation-dock .speech-content'));
 const savesBeforeReplies = vi.mocked(save).mock.calls.length;
 await click('我叫初来');
 await click('上山找温蘅');
 const line = document.querySelector('.conversation-dock .speech-content')!;
 expect(document.activeElement).toBe(line);
 line.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));
 await flush();
 expect(document.querySelector('.conversation-actions')?.textContent).toContain('一同上山');
 expect(save).toHaveBeenCalledTimes(savesBeforeReplies);
 expect(vi.mocked(save).mock.calls.at(-1)?.[0].adventure.clue).toBe(true);
 await click('识草 · 揉叶');
 expect(vi.mocked(save).mock.calls.at(-1)?.[0].adventure).toMatchObject({ready:true,method:'medicine',step:'ferry'});
 expect(document.querySelector('.feedback-layer')).toBeNull();
 await click('一同上山');
 expect(vi.mocked(save).mock.calls.at(-1)?.[0].adventure).toMatchObject({ready:true,method:'medicine',step:'apothecary'});
 expect(document.querySelector('.scene-objective')?.textContent).toContain('草籽');
});
it.each(['sect','independent'])('unlocks earned kit through the %s scene and only displays sect entrance for members',async route=>{
 await mount(rescued());
 expect(document.body.textContent).toContain('药坪求学');
 expect(await readDialogue()).toContain('关前那段药道，炼气便能走');
 expect(document.querySelector('.conversation-dock .conversation-actions')?.textContent).toContain('拿出引荐纸');
 expect(document.querySelector('.speech-bubble')).toBeNull();
 expect(document.querySelector('.quick-dock')?.textContent).not.toContain('储物袋');
 await click('拿出引荐纸');expect(document.body.textContent).toContain('左绳就在横木上磨出一声轻响');
 await click('把右绳绕过石桩');expect(document.body.textContent).toContain('左绳在横木上勒出一道白印');
 expect(document.querySelector('.feedback-layer')).toBeNull();
 await click('把左绳绕过石桩');
 if(route==='sect') {await click('请执事评议');await click('听取门规');}
 else await click('暂不拜师');
 expect(document.querySelector('.conversation-dock .kept-herbs')?.textContent).toContain('下品灵石24枚');
 expect(document.querySelector('.conversation-dock .kept-herbs')?.textContent?.includes('不立宗籍')).toBe(route==='independent');
 const savesBeforeRereading = vi.mocked(save).mock.calls.length;
 const person = button('季衡 · 护路绳阵');
 person.click(); await flush();
 document.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
 await flush();
 expect(document.activeElement).toBe(person);
 person.click(); await flush();
 expect(document.querySelector('.npc-speech')?.textContent).toContain('这回送得稳');
 expect(document.activeElement).toBe(person);
 expect(save).toHaveBeenCalledTimes(savesBeforeRereading);
 await click(route==='sect'?'向温蘅行礼':'与药队立约');
 expect(document.querySelector('.quick-dock')?.textContent).toContain('储物袋');expect(document.querySelector('.quick-dock')?.textContent).toContain('功法');
 expect(document.querySelector('.quick-dock')?.textContent.includes('师门与委托')).toBe(route==='sect');
 const caseButton = button('入道功法木匣');
 expect(caseButton.querySelector('img')?.getAttribute('src')).toBe('/art/initiation/manual-desk.webp');
 expect(document.querySelector('.learning-scene .manual-student')).toBeTruthy();
 await click('季衡');
 expect(document.querySelector('.manual-gifts')?.querySelectorAll('.gift-option')).toHaveLength(3);
 expect(caseButton.querySelector('.hotspot-mark')).toBeNull();
 await click('入道功法木匣');
 expect(document.querySelector('.learning-scene h2')?.textContent).toContain('听松药坪');
 expect(document.body.textContent).toContain('无需灵石');
 expect(document.body.textContent).toContain('只需补 2 株灵草');
 await click('学会并主修 · 长春诀');
 const saved=vi.mocked(save).mock.calls.at(-1)?.[0];expect(saved?.journey.main).toBe('spring');expect(saved?.stones).toBe(24);
 const skip=[...document.querySelectorAll('button')].find(item=>item.textContent?.includes('跳过演出 · 去药坪试招'));
 if(skip) {skip.click();await flush();}
 const saves=vi.mocked(save).mock.calls.length;
 await click('借一株草，试守回气');
 const guard=[...document.querySelectorAll<HTMLButtonElement>('.practice-moves button')].find(item=>item.textContent?.trim()==='守势')!;
 guard.click();await flush();
 expect(document.querySelector('.exchange-reading')?.textContent).toContain('借来的灵草只供药坪试演');
 await click('收起灵草，空手再守');
 expect(document.querySelector('.exchange-reading')?.textContent).toContain('袖中没有灵草');
 expect(vi.mocked(save).mock.calls).toHaveLength(saves);
});
it('lets a newcomer defer joining before practicing and earn the independent kit without seeking admission',async()=>{
 await mount(rescued());
 expect(document.querySelector('[aria-label="药坪求学与引荐"]')).toBeNull();
 const saves = vi.mocked(save).mock.calls.length;
 await click('快进本段');
 expect(document.querySelector('.spoken-visible')?.textContent).toContain('找郁青补图');
 expect(vi.mocked(save)).toHaveBeenCalledTimes(saves);
 await click('暂不拜师');
 const choices=()=>Array.from(document.querySelectorAll('[aria-label="药坪求学与引荐"] button'),b=>b.textContent);
 expect(choices()[0]).toContain('把左绳绕过石桩');
 await click('把右绳绕过石桩');
 expect(document.body.textContent).toContain('没有损失物资');
 await click('把左绳绕过石桩');
 expect(choices()[0]).toContain('与药队立约');
 await click('与药队立约');
 const saved=vi.mocked(save).mock.calls.at(-1)?.[0];
 expect(saved?.qiJourney.narrative.initiation.admission).toBe('deferred');
 expect(saved?.qiJourney.narrative.initiation.kit).toBe('independent');
 expect(saved?.journey.branch).toBe('none');
 expect(saved?.stones).toBe(24);
 expect(document.querySelector('.quick-dock')?.textContent).toContain('功法');
});

it.each(['翻看青线药囊', '去山道看历练'])('贯通小周天后可直接%s，不多扣一月', async choice => {
 let state=createGame('青檀','wood',42,'insightful','male');
 for(let i=0;i<240;i++) {
   const next=dispatch(state,{...foundationStep(state),id:`pouch-${i}`});
   if(next.qiJourney.cultivation.middle)break;
   expect(next).not.toBe(state);
   state=next;
 }
 expect(state.qiJourney.cultivation.work).toMatchObject({kind:'circulation',progress:4});
 await mount(state);
 await click('整股行气');
 const skip=[...document.querySelectorAll('button')].find(item=>item.textContent?.includes('跳过演出 · 查看结果'));
 if(skip) {skip.click();await flush();}
 expect(document.querySelector(".advancement-actions")?.textContent).toContain("一根引百草");
 expect(document.querySelector(".advancement-actions")?.textContent).toContain("初试不耗月与物资");
 expect(document.querySelector(".advancement-actions")?.textContent).not.toContain("灵草 1");
 await click(choice);
 expect(vi.mocked(save).mock.calls).toHaveLength(1);
 expect(vi.mocked(save).mock.calls[0]?.[0].month).toBe(state.month);
 if (choice === '去山道看历练') {
   expect(document.querySelector('[aria-label="晋升成长路线"]')?.textContent).toContain("一根引百草");
   await click("捻动草尖");
   expect(document.querySelector('[aria-label="山道历练现场"]')?.textContent).toContain('远处那簇草也跟着低了头');
   expect(document.querySelector('.market-steward')).toBeNull();
   expect(vi.mocked(save).mock.calls).toHaveLength(1);
   return;
 }
 expect(document.querySelector('img[data-item="proof-pouch"]')?.getAttribute('src')).toContain('ferry-herb-pouch.webp');
 const inventory=document.querySelector('[aria-label="药囊记载"]');
 expect(inventory?.textContent).toContain('青檀贯通小周天');
 expect(button('纪事物').getAttribute('aria-pressed')).toBe('true');
});

it('keeps Ji Heng present at admission and on the first night-watch roster',async()=>{
 await mount(rescued());
 for (const [id, name] of [['teacher', '温蘅'], ['swordsman', '季衡']]) {
   expect(document.querySelector(`[data-hotspot="${id}"] img[alt="${name}"]`)).not.toBeNull();
 }
 expect(document.querySelector('.npc-speech')?.textContent).toContain('救人的事，药工同我说了');
 await click('季衡 · 护路绳阵');
 expect(document.querySelector('.npc-speech')?.textContent).toContain('听听哪根绳在响');
 for(const text of ['拿出引荐纸','把左绳绕过石桩','请执事评议','听取门规','向季衡行礼','师门与委托'])await click(text);
 const court=document.querySelector('[aria-label="剑院场景"]');
 expect(court?.querySelector('img[alt="季衡"]')).not.toBeNull();
 expect(court?.textContent).toContain('山口有我');
 const watch=button('守护夜路');
 expect(watch.disabled).toBe(false);
 expect(watch.compareDocumentPosition(button('回山受录内门')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
 await click('守护夜路');
 expect(document.body.textContent).toContain('听松夜路');
});

it('读档后查灯灰仍可凭山岳之骨救人，未调查时阵门不提供此法', async()=>{
 let s=createGame('初来','sword',42,'sturdy','male');
 for(const action of ['entry:unload','entry:steady','origin:kin'] as const)
   s=dispatch(s,{type:'qiJourney',action,id:'test-'+s.seen.length});
 for(const action of ['inspect','packAtFerry','depart','depart','shortcut'] as const)
   s=dispatch(s,{type:'adventure',action,id:'test-'+s.seen.length});
 await mount(s);
 expect(document.querySelector('.scene-objective')?.textContent).toContain('山岳之骨');
 await click('崩裂的阵门');
 expect(document.querySelector('.object-actions')?.textContent??'').not.toContain('伏肩劲');
 document.querySelector<HTMLButtonElement>('[data-object="mortar"]')!.click();
 await flush();
 await click('借灯斜照石缝');
 await click('崩裂的阵门');
 expect(button('以伏肩劲').textContent).toContain('根基 +2');
 expect(button('以伏肩劲').textContent).toContain('药谷护篓');
 await click('以伏肩劲');
 expect(vi.mocked(save).mock.calls.at(-1)?.[0].adventure).toMatchObject({step:'home',method:'ward'});
 expect(document.querySelector('.settled-response')?.textContent).toContain('沉肩');
});
