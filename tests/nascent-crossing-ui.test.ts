// @vitest-environment happy-dom
import { beforeAll, afterEach, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef, type App } from "vue";
import { dispatch, migrateSave, actionError, type State, type Intent } from "../src/core";
import { journeySound } from "../src/journey-sound";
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
    x.textContent?.includes(text),
  );
  expect(b, text).toBeTruthy();
  expect(b!.disabled, text).toBe(false);
  b!.click();
  await nextTick();
}
it("现场对象分别操作主潮、舟队和侧岸；护持范围与中段舟位随实际保存状态变化", async () => {
  const s = mount();
  await click("庭前礼案与来客");
  await click("赴古渡潮隙");
  const hero = document.querySelector<HTMLImageElement>(".after-hero")!;
  expect(hero.style.transform).toBe("scaleX(-1)");
  expect(hero.src).toContain("nascent-idle.webp");
  const month = s.value.month;
  await click("主潮 ·");
  await click("集中护住主潮");
  expect(s.value.month).toBe(month);
  expect(document.querySelector(".main-ward")).toBeTruthy();
  expect(document.querySelector(".crew-reply")?.textContent).toContain("主潮已低");
  expect(document.querySelector<HTMLImageElement>(".after-hero")!.src).toContain("nascent-guard.webp");
  expect(document.querySelector(".shore-ward")).toBeNull();
  await click("引舟越过主潮");
  expect(document.querySelector(".at-eddy")).toBeTruthy();
  expect(document.querySelector(".shore-marker")).toBeNull();
  const beforeRelease = s.value;
  await click("收势等候");
  expect(journeySound(beforeRelease, s.value, { type: "nascentSoul", action: { kind: "crossing", move: "release" } })).toBe("rest");
  s.value = migrateSave(JSON.parse(JSON.stringify(s.value)));
  await nextTick();
  expect(document.querySelector(".at-eddy")).toBeTruthy();
  expect(document.querySelector(".main-ward")).toBeNull();
  expect(document.querySelector<HTMLImageElement>(".after-hero")!.src).toContain("nascent-idle.webp");
  await click("侧岸 ·");
  await click("将护持转到侧岸");
  expect(document.querySelector(".shore-ward")).toBeTruthy();
  expect(document.body.textContent).toContain("侧岸回流已被护持分开");
  expect(document.querySelector(".choice-group .choices button")?.textContent).toContain("引舟靠岸");
  await click("引舟靠岸");
  expect(s.value.nascentSoul.ability).toBe("done");
  expect(document.querySelector(".crew-reply")?.textContent).toContain("先系牢舟");
  expect(actionError(s.value, "cultivate")).toBe("");
  expect(document.querySelector<HTMLImageElement>(".after-hero")!.src).toContain("nascent-idle.webp");
  expect(document.querySelector(".shore-marker")).toBeTruthy();
  expect(document.querySelector<HTMLImageElement>(".shore-marker")?.alt).toContain("展开航图");
  expect(document.querySelector(".crossed")).toBeTruthy();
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
  await click("庭前礼案与来客");
  await click("赴古渡潮隙");
  const snapshot = structuredClone(s.value);
  await click("主潮 ·");
  expect(s.value).toEqual(snapshot);
  await click("镇潮印固定潮头");
  expect(document.querySelector(".fixed-seal")).toBeTruthy();
  await click("侧岸 ·");
  await click("将护持转到侧岸");
  expect(document.querySelector(".main-ward")).toBeTruthy();
  expect(document.querySelector(".shore-ward")).toBeTruthy();
  await click("连续引航两段");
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

it('舟边专心引航，暂缓的礼仪可回庭再议，往返保留泊处与年月', async () => {
  const s = mount();
  s.value = { ...s.value, nascentSoul: { ...s.value.nascentSoul, celebration: 'deferred', guests: [] } };
  await nextTick();
  await click('庭前礼案与来客');
  await click('赴古渡潮隙');
  const month = s.value.month;
  expect(document.querySelector('.office-choice')).toBeNull();
  await click('回礼庭再议观礼');
  expect(document.querySelector('.survey-boat')).toBeNull();
  expect(document.querySelector('.office-choice')).toBeTruthy();
  await click('回潮隙看舟队');
  expect(document.querySelector('.survey-boat')).toBeTruthy();
  expect(s.value.month).toBe(month);
  expect(s.value.nascentSoul.crossing.position).toBe('near');
});
