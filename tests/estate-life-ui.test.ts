// @vitest-environment happy-dom
import { it, expect, afterEach } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { dispatch, type Intent } from "../src/core";
import { estateRevisitCheckpoint } from "../tools/world-revisits-checkpoint";
import { estateSnowCheckpoint } from "../tools/estate-snow-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
async function click(text: string) {
  const b = Array.from(document.querySelectorAll("button")).find((b) =>
    b.textContent?.includes(text),
  );
  expect(b, text).toBeTruthy();
  expect(b!.disabled).toBe(false);
  b!.click();
  await nextTick();
  await nextTick();
}
it("场内进入只读；护运、奖励、求教持久命令驱动，忙碌阻止重复操作", async () => {
  const game = shallowRef(estateRevisitCheckpoint()),
    busy = shallowRef(false);
  let id = 0;
  app = createApp({
    render: () =>
      h(FoundationPanel, {
        game: game.value,
        busy: busy.value,
        onAct: (i: Intent) => {
          game.value = dispatch(game.value, { ...i, id: `estate-ui-${++id}` });
        },
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  const before = structuredClone(game.value);
  // The foreground desk owns the hit area, independently of either worker's sprite.
  const desk = document.querySelector<HTMLButtonElement>('[data-hotspot="estate-life"]')!;
  expect(desk.getAttribute("aria-label")).toBe("炼药与验印");
  expect(desk.querySelector(".field-desk img")).toBeTruthy();
  expect(desk.closest(".world-figures")).toBeNull();
  await click("炼药与验印");
  expect(game.value).toEqual(before);
  expect(document.querySelector(".estate-refinement")?.textContent ?? "").toContain(
    "第二重印纹清晰可辨",
  );
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
  expect(document.body.textContent).toContain("灵蕴草 24 株或灵石 480");
  await click("查药签上的逆印");
  await click("真元照印");
  await click("真元照印");
  const short = Array.from(document.querySelectorAll("button")).find((b) =>
    b.textContent?.includes("真元照印"),
  )!;
  expect(short.disabled).toBe(true);
  await click("循水脉回溯");
  await click("领取灵石 480");
  await click("携记录向岑霁求教");
  expect(game.value.estateLife.packing).toBe(true);
  expect(game.value.stones).toBe(before.stones + 480);
  expect(game.value.month).toBe(before.month + 5);
  expect(document.body.textContent).toContain("已领悟");
  busy.value = true;
  await nextTick();
  expect(
    Array.from(document.querySelectorAll(".estate-life button")).every(
      (b) => (b as HTMLButtonElement).disabled,
    ),
  ).toBe(true);
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
});
it("药庄补给入口沿用工坊命令，缺料禁用，买齐后可自炼；帮助默认收起", async () => {
  const initial = estateRevisitCheckpoint();
  initial.foundationJourney.growth.refined = false;
  initial.foundationJourney.growth.routes.snow.prepared = false;
  initial.foundationJourney.won = initial.foundationJourney.won.filter(
    (x) => x !== "deer",
  );
  initial.herbs = 0;
  initial.stones = 40;
  const game = shallowRef(initial);
  let id = 0;
  app = createApp({
    render: () =>
      h(FoundationPanel, {
        game: game.value,
        busy: false,
        onAct: (i: Intent) => {
          game.value = dispatch(game.value, {
            ...i,
            id: `snow-supply-ui-${++id}`,
          });
        },
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await click("炼药与验印");
  expect(document.querySelector(".estate-refinement")).toBeNull();
  const help = document.querySelector(".snow-supply") as HTMLDetailsElement;
  expect(help.open).toBe(false);
  help.querySelector("summary")!.click();
  await nextTick();
  expect(help.open).toBe(true);
  const craft = () =>
    Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("自炼护脉丹"),
    )!;
  expect(craft().disabled).toBe(true);
  await click("购灵草4");
  const before = structuredClone(game.value);
  await click("自炼护脉丹");
  expect(game.value.workshop.ward).toBe(before.workshop.ward + 1);
  expect(game.value.month).toBe(before.month + 1);
  expect(game.value.estateLife.completed).toEqual(before.estateLife.completed);
  expect(game.value.foundationJourney.growth.routes.snow.prepared).toBe(false);
});

it("自行在雪线凝练后返庄，岑霁认出收劲的变化，求教仍凭真实交接", async () => {
  const player = journeyPlayer(estateSnowCheckpoint(false));
  player.act({ kind: "routeProcess", route: "snow", method: "self" });
  player.act({ kind: "travel", destination: "estate" });
  const game = player.state;
  expect(game.foundationJourney.growth.refined).toBe(true);
  expect(game.foundationJourney.growth.routes.estate.processed).toBe(false);
  const before = structuredClone(game);
  const intents: Intent[] = [];
  app = createApp({
    render: () => h(FoundationPanel, {
      game,
      busy: false,
      onAct: (intent: Intent) => intents.push(intent),
    }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));

  await click("炼药与验印");

  const panel = document.querySelector(".estate-life")!;
  expect(panel.querySelector(".estate-refinement")?.textContent ?? "").toContain("第二重印纹清晰可辨");
  expect(panel.querySelector(".settled-shelf")).toBeNull();
  expect(panel.querySelector(".learned")).toBeNull();
  const teach = [...panel.querySelectorAll("button")].find(
    (button) => button.textContent?.includes("携记录向岑霁求教"),
  );
  expect(teach?.disabled).toBe(true);
  await click("查药签上的逆印");
  expect(intents).toEqual([{ type: "estateLife", action: "escort" }]);
  expect(game).toEqual(before);
});

it("寒髓所得默认可见、细则折叠，现场处理通过父组件命令结算并收起重复入口", async () => {
  const { migrateSave, validState } = await import("../src/core");
  const game = shallowRef(estateSnowCheckpoint());
  let id=0;
  app=createApp({render:()=>h(FoundationPanel,{
    game:game.value,busy:false,onAct:(intent:Intent)=>{
      game.value=dispatch(game.value,{...intent,id:`snow-payoff-ui-${++id}`});
    }
  })});
  app.mount(document.body.appendChild(document.createElement("div")));
  await click("雪线采髓处");
  expect(document.querySelector(".snow-reward")?.textContent).toContain("尚待处理");
  expect((document.querySelector(".snow-supply") as HTMLDetailsElement).open).toBe(false);
  const before=structuredClone(game.value);
  await click("自行处理寒髓晶");
  expect(game.value.herbs).toBe(before.herbs-4);
  expect(game.value.month).toBe(before.month+2);
  expect(game.value.foundationJourney.growth.routes.snow.processed).toBe(true);
  expect(validState(game.value)).toBe(true);
  game.value=migrateSave(JSON.parse(JSON.stringify(game.value)));
  await nextTick();
  await click("雪线采髓处");
  expect(document.querySelector(".snow-reward")?.textContent).toContain("寒髓已入灵元");
  expect(document.querySelector(".snow-reward button")).toBeNull();
});
