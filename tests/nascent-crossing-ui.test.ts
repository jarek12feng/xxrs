// @vitest-environment happy-dom
import { beforeAll, afterEach, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import { dispatch, migrateSave, actionError, type State, type Intent } from "../src/core";
import { journeySound } from "../src/journey-sound";
import { gameAudioScene } from "../src/audio-scene";
import { provideSceneScore } from "../src/presentation/scene-score";
import NascentPanel from "../src/nascent-soul/NascentPanel.vue";
import { nascentCrossingCheckpoint } from "../tools/nascent-crossing-checkpoint";
let initial: State, app: App;
beforeAll(() => {
  initial = nascentCrossingCheckpoint();
}, 60000);
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
function mount() {
  const state = shallowRef(structuredClone(initial));
  let serial = 0;
  app = createApp({
    render: () =>
      h(NascentPanel, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          state.value = dispatch(state.value, {
            ...intent,
            id: `cross-ui-${++serial}`,
          });
        },
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  return state;
}
async function click(text: string) {
  const b = [...document.querySelectorAll("button")].find((x) =>
      x.textContent?.includes(text) || x.getAttribute('aria-label')?.includes(text),
  );
  expect(b, text).toBeTruthy();
  expect(b!.disabled, text).toBe(false);
  b!.click();
  await nextTick();
}
it.each([
  ["sever","主潮 ·","元婴镇主潮","木片","截后浪落锚"],
  ["return","侧岸 ·","神识转向侧岸","芦絮","借根下水落锚"],
] as const)("青嶂 %s 水势由现场护持显出，读档保留舟位与水路，收势可照常走", async (approach,spot,guard,sign,line) => {
  const s = mount();
  Object.assign(s.value.expedition,{accepted:true,attempts:3,cleared:3,arrayApproach:approach});
  s.value = migrateSave(structuredClone(s.value));
  await click("通往古渡潮隙");
  await click("赴古渡潮隙");
  const month = s.value.month;
  expect(document.body.textContent).toContain("青嶂取签");
  await click(spot);
  expect(document.body.textContent).not.toContain(line);
  await click(guard);
  expect(document.querySelector(".tide-reading")?.textContent).toContain(sign);
  expect(document.querySelector(".crew-reply")?.textContent).toContain(sign);
  expect(document.body.textContent).toContain(line);
  expect(s.value.month).toBe(month);
  const held = structuredClone(s.value);
  document.querySelector<HTMLElement>("details.choice-group summary")!.click();
  await click("收回神识");
  expect(document.body.textContent).not.toContain(line);
  s.value = migrateSave(held);
  await nextTick();
  await click(line);
  expect(s.value.month).toBe(month + 1);
  expect(document.querySelector(".shore-marker")).toBeTruthy();
  expect(document.body.textContent).not.toContain(line);
});
it("现场对象分别操作主潮、舟队和侧岸；护持范围与中段舟位随实际保存状态变化", async () => {
  const s = mount();
  await click("通往古渡潮隙");
  await click("赴古渡潮隙");
  const hero = document.querySelector<HTMLImageElement>(".after-hero")!;
  expect(hero.style.transform).toBe("scaleX(1)");
  expect(hero.src).toContain("nascent-idle.webp");
  const month = s.value.month;
  await click("主潮 ·");
  await click("元婴镇主潮");
  expect(document.querySelector('[data-hotspot="current"]')?.textContent).toContain("浪头已低");
  expect(s.value.month).toBe(month);
  expect(document.querySelector(".main-ward")).toBeTruthy();
  expect(document.querySelector(".crew-reply")?.textContent).toContain("主潮已低");
  expect(document.querySelector<HTMLImageElement>(".after-hero")!.src).toContain("nascent-guard.webp");
  expect(document.querySelector(".shore-ward")).toBeNull();
  await click("祭出界锚");
  expect(document.querySelector(".at-eddy")).toBeTruthy();
  expect(document.querySelector(".shore-marker")).toBeNull();
  const beforeRelease = s.value;
  await click("收回神识");
  expect(document.querySelector('[data-hotspot="current"]')?.textContent).toContain("界锚已过");
  expect(journeySound(beforeRelease, s.value, { type: "nascentSoul", action: { kind: "crossing", move: "release" } })).toBe("rest");
  s.value = migrateSave(JSON.parse(JSON.stringify(s.value)));
  await nextTick();
  expect(document.querySelector(".at-eddy")).toBeTruthy();
  expect(document.querySelector(".main-ward")).toBeNull();
  expect(document.querySelector<HTMLImageElement>(".after-hero")!.src).toContain("nascent-idle.webp");
  await click("侧岸 ·");
  await click("神识转向侧岸");
  expect(document.querySelector(".shore-ward")).toBeTruthy();
  expect(document.body.textContent).toContain("侧岸回流已分开");
  expect(document.querySelector(".choice-group .choices button")?.textContent).toContain("锁定真岸");
  await click("锁定真岸");
  expect(document.querySelector('[data-hotspot="current"]')?.textContent).toContain("两岸已定");
  expect(s.value.nascentSoul.ability).toBe("done");
  expect(document.querySelector(".crew-reply")?.textContent).toContain("刻痕合上");
  expect(actionError(s.value, "cultivate")).toBe("");
  expect(document.querySelector<HTMLImageElement>(".after-hero")!.src).toContain("nascent-idle.webp");
  expect(document.querySelector(".shore-marker")).toBeTruthy();
  expect(document.querySelector<HTMLImageElement>(".shore-marker")?.alt).toContain("展开航图");
  expect(document.querySelector(".crossed")).toBeTruthy();
  s.value = migrateSave(JSON.parse(JSON.stringify(s.value)));
  await nextTick();
  const landed = s.value;
  await click("回礼庭见来客");
  expect(document.querySelector(".boundary-anchor")).toBeNull();
  for (const [name, opening, choice, reply] of [
    ["澄渊宗轮值使者", "两岸已经贯通", "请使者指出靠岸的水线", "回流贴着岸打转"],
    ["衡璇院轮值使者", "已描进这册测绘簿", "对照测绘簿上的彼岸路标", "照席间所议留白"],
  ]) {
    const guest = document.querySelector<HTMLButtonElement>(`[aria-label="与${name}交谈"]`);
    expect(guest, name).toBeTruthy();
    guest!.click();
    await nextTick();
    const dialogue = document.querySelector(".occasion-speech")!;
    expect(dialogue.textContent).toContain(opening);
    await click(choice!);
    expect(dialogue.textContent).toContain(reply);
    await click("回到现场");
  }
  await click("回潮隙看界锚");
  expect(document.querySelector(".shore-marker")).toBeTruthy();
  expect(s.value).toBe(landed);
});
it("镇潮印使主潮保持平稳，护持移向侧岸后可连续引航；观察热点本身不结算", async () => {
  const s = mount();
  if (!s.value.treasures.artifacts.includes("tideSeal"))
    s.value = dispatch(s.value, {
      type: "treasure",
      id: "equip-ui",
      action: { kind: "deploy", item: "tideSeal" },
    });
  await nextTick();
  await click("通往古渡潮隙");
  await click("赴古渡潮隙");
  const snapshot = structuredClone(s.value);
  await click("主潮 ·");
  expect(s.value).toEqual(snapshot);
  await click("镇潮印固定潮头");
  expect(document.querySelector('[data-hotspot="current"]')?.textContent).toContain("印下浪平");
  expect(document.querySelector(".fixed-seal")).toBeTruthy();
  await click("侧岸 ·");
  await click("神识转向侧岸");
  expect(document.querySelector(".main-ward")).toBeTruthy();
  expect(document.querySelector(".shore-ward")).toBeTruthy();
  await click("印随念转");
  expect(s.value.nascentSoul.ability).toBe("done");
  expect(document.querySelector(".fixed-seal")).toBeNull();
});

it('礼庭交谈将背景压低信号传出，关闭或卸载恢复',async()=>{
 const game=structuredClone(initial), events:boolean[]=[];
 game.nascentSoul.emerged=true;game.nascentSoul.ability='none';game.nascentSoul.celebration='formal';game.nascentSoul.guests=['澄渊宗轮值使者'];
 app=createApp({render:()=>h(NascentPanel,{game,busy:false,onConversation:(active:boolean)=>events.push(active)})});
 app.mount(document.body.appendChild(document.createElement('div')));await nextTick();
 const talk=document.querySelector<HTMLButtonElement>('[aria-label="与澄渊宗轮值使者交谈"]')!;
 expect(talk).toBeTruthy();talk.click();await nextTick();
 expect(events.at(-1)).toBe(true);
 await click('回到现场');expect(events.at(-1)).toBe(false);
 talk.click();await nextTick();expect(events.at(-1)).toBe(true);
 app.unmount();expect(events.at(-1)).toBe(false);
});

it('正式观礼随礼庭显隐换曲，简礼和潮隙保留原声场', async()=>{
  const state=shallowRef(structuredClone(initial));
  const n=state.value.nascentSoul;
  n.emerged=true;
  n.ability='none';
  n.celebration='simple';
  n.guests=['澄渊宗轮值使者'];
  let score!: ReturnType<typeof provideSceneScore>;
  app=createApp({
    setup(){ score=provideSceneScore(); },
    render:()=>h(NascentPanel,{game:state.value,busy:false}),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  const scene=()=>gameAudioScene(state.value,'','','nascent',false,score.value?.music);
  expect(scene().music).toBe('vista');
  state.value={...state.value,nascentSoul:{...n,celebration:'formal'}};
  await nextTick();
  expect(scene()).toEqual({music:'grand-assembly',ambient:'wind-chimes'});
  state.value={...state.value,nascentSoul:{...state.value.nascentSoul,ability:'done'}};
  await nextTick();
  expect(scene()).toEqual({music:'vista',ambient:'waterside'});
  await click('回礼庭见来客');
  expect(scene().music).toBe('grand-assembly');
  await click('回潮隙看界锚');
  expect(scene().music).toBe('vista');
});

it('舟边专心引航，暂缓的礼仪可回庭再议，往返保留泊处与年月', async () => {
  const s = mount();
  s.value = { ...s.value, nascentSoul: { ...s.value.nascentSoul, celebration: 'deferred', guests: [] } };
  await nextTick();
  await click('庭前礼案与通往潮隙的路');
  await click('赴古渡潮隙');
  const month = s.value.month;
  expect(document.querySelector('.office-choice')).toBeNull();
  await click('回礼庭再议观礼');
  expect(document.querySelector('.boundary-anchor')).toBeNull();
  expect(document.querySelector('.office-choice')).toBeTruthy();
  await click('回潮隙看界锚');
  expect(document.querySelector('.boundary-anchor')).toBeTruthy();
  expect(s.value.month).toBe(month);
  expect(s.value.nascentSoul.crossing.position).toBe('near');

  await click('分念同镇');
  expect(document.querySelectorAll('.spirit-paths path')).toHaveLength(2);
  await click('祭出界锚');
  await click('锁定真岸');
  expect(document.querySelector('.spirit-paths')).toBeNull();
  const shoreMonth = s.value.month;
  await click('回礼庭再议观礼');
  const accept = document.querySelector<HTMLInputElement>('.office-choice input[value="accepted"]')!;
  accept.click();
  await nextTick();
  expect(document.querySelector('.office-choice input:checked')).toBe(accept);
  await click('行简礼');
  expect(s.value.nascentSoul.celebration).toBe('simple');
  expect(s.value.nascentSoul.office).toBe('accepted');
  expect(s.value.nascentSoul.last).toContain('界锚仍定在真岸');
  await click('回潮隙看界锚');
  await click('回礼庭见来客');
  expect(document.querySelector('[aria-label="与衡璇院轮值使者交谈"]')).toBeTruthy();
  expect(s.value.nascentSoul.crossing.position).toBe('shore');
  expect(s.value.month).toBe(shoreMonth);
});
