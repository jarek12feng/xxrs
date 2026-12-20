// @vitest-environment happy-dom
import { it, expect, afterEach } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { dispatch, migrateSave, type Intent } from "../src/core";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { estateRevisitCheckpoint } from "../tools/world-revisits-checkpoint";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import SeaPanel from "../src/outer-sea/OuterSeaPanel.vue";
import { publishWorldMessage } from "../src/world-dispatch";
import { tideSchedule } from "../src/tide-survey";
import { departedSuSurveyFixture } from "./world-echoes-fixture";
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
it("古渡旧图为独立现场对象，选择只读、补给扣款且不跳转主场景", async () => {
  const game = shallowRef(conclaveCheckpoint());
  let id = 0;
  game.value=dispatch(game.value,{type:"advance",activity:"work",months:3,id:"revisit-fund"});
  app = createApp({
    render: () =>
      h(SeaPanel, {
        game: game.value,
        busy: false,
        onAct: (i: Intent) =>
          (game.value = dispatch(game.value, {
            ...i,
            id: `revisit-ui:${++id}`,
          })),
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  const before = structuredClone(game.value);
  await click("潮图留下的去路");
  expect(game.value).toEqual(before);
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
  expect(document.body.textContent).toContain("共享的潮图");
  const details = document.querySelector(".revisit-panel details")!;
  details.setAttribute("open", "");
  expect(details.textContent).toContain("48 中品");
  await click("向药船补灵草4");
  expect(game.value.herbs).toBe(before.herbs + 4);
  expect(game.value.stones).toBe(before.stones - 6);
  expect(game.value.outerSea.cleared).toBe(2);
  expect(details.textContent).toContain(`现有灵草 ${before.herbs + 4}`);
  expect(game.value.outerSea.last).toContain("6 下品");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
});

it("涨潮后点船看货，切到旧图不交易，开舱买料原位更新，船走后不留购买键", async () => {
  const game = shallowRef(conclaveCheckpoint());
  const { closes, edition } = tideSchedule(game.value.month);
  const iron = edition % 2 === 0;
  function workTo(target: number) {
    while (game.value.month < target) {
      const before = game.value;
      game.value = dispatch(before, { type: "advance", activity: "work",
        months: Math.min(12, target - before.month), id: "to-dock-" + before.month });
      expect(game.value.month).toBeGreaterThan(before.month);
    }
  }
  workTo(closes);
  const before = game.value;
  app = createApp({ render: () => h(SeaPanel, {
    game: game.value, busy: false, onAct: (intent: Intent) => {
      game.value = dispatch(game.value, { ...intent, id: "cargo-purchase" });
    },
  }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  expect(document.querySelector('[data-hotspot="revisit"] .catch-boat')).toBeTruthy();
  await click("潮图留下的去路");
  await click("旧图与药船");
  expect(document.querySelector(".boat-board")).toBeNull();
  await click("收潮船讯");
  expect(game.value).toBe(before);
  await click(iron ? "购玄铁料" : "购灵草");
  expect(game.value.stones).toBe(before.stones - (iron ? 12 : 10));
  expect(document.querySelector(".boat-board")?.textContent).toContain(
    iron ? "现有玄铁料 " + game.value.workshop.iron : "现有灵草 " + game.value.herbs);
  workTo(closes + 24);
  await nextTick();
  expect(document.querySelector(".catch-boat, .boat-board button")).toBeNull();
  expect(document.querySelector(".boat-board")?.textContent).toContain("运往别处");
});

it("药庄在旧工单上可交一次药材，买草不代交单，读档不会重领", async () => {
  const start = estateRevisitCheckpoint("careful");
  start.herbs = 0;
  const game = shallowRef(start);
  const sent: Intent[] = [];
  app = createApp({ render: () => h(FoundationPanel, {
    game: game.value, mode: "journey", busy: false,
    onAct: (intent: Intent) => {
      sent.push(intent);
      game.value = dispatch(game.value, { ...intent, id: "estate-old-order-" + sent.length });
    },
  }) });
  app.mount(document.body.appendChild(document.createElement("div")));
  await click("药床与旧工单");
  const panel = () => document.querySelector(".revisit-panel")!;
  const order = () => panel().querySelector<HTMLButtonElement>(".estate-order button");
  expect(order()?.disabled).toBe(true);
  expect(order()?.textContent).toContain("2 中品 20 下品");
  expect(order()?.textContent).toContain("1 月");
  expect(sent).toHaveLength(0);
  panel().querySelector<HTMLDetailsElement>("details:last-child")!.open = true;
  await click("按药庄旧单补灵草4");
  expect(game.value.month).toBe(start.month);
  expect(order()?.disabled).toBe(false);
  await click("交给岑霁");
  expect(sent).toHaveLength(2);
  expect(game.value.month).toBe(start.month + 1);
  expect(game.value.herbs).toBe(2);
  expect(game.value.stones).toBe(start.stones - 6 + 220);
  game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
  await nextTick();
  expect(order()).toBeNull();
  expect(panel().textContent).toContain("这季的药材已经交清");
});

it("侧廊测记送到后留在古渡，翻看测记可直接对照潮时且不推进世界", async () => {
  const beforeDelivery = departedSuSurveyFixture();
  const cycle = tideSchedule(beforeDelivery.month);
  beforeDelivery.month = cycle.closes;
  publishWorldMessage(beforeDelivery, {
    id: `su-survey:${cycle.edition}:finished`,
    kind: "su-survey-finished",
    channel: "personal",
    occurredAt: beforeDelivery.month,
    edition: cycle.edition,
    outcome: "alone",
  });
  const game = shallowRef(beforeDelivery);
  const sent: Intent[] = [];
  app = createApp({
    render: () => h(SeaPanel, {
      game: game.value, busy: false, onAct: (intent: Intent) => sent.push(intent),
    }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await click("潮图留下的去路");
  expect(document.querySelector(".survey-trace")).toBeNull();

  game.value = { ...game.value, month: game.value.month + 1 };
  await nextTick();
  const snapshot = structuredClone(game.value);
  expect(document.querySelector(".survey-trace img")).not.toBeNull();
  expect(document.querySelector(".survey-trace")?.textContent).toContain("深处那一栏还空着");
  await click("对照本期潮时");
  expect(document.querySelector('[aria-label="潮隙侧廊"]')).not.toBeNull();
  expect(sent).toEqual([]);
  expect(game.value).toEqual(snapshot);

  const { edition, opens } = tideSchedule(game.value.month);
  game.value = {
    ...game.value,
    month: opens + 3,
    tideSurvey: { edition, finished: opens + 3, outcome: "careful" },
  };
  const surveyed = structuredClone(game.value);
  await nextTick();
  await click("到图台查看测记");
  await click("查看下次退潮");
  expect(document.querySelector('[aria-label="潮隙侧廊"]')?.textContent).toContain("本次潮隙已经探过");
  expect(sent).toEqual([]);
  expect(game.value).toEqual(surveyed);
});

it("在旅亭看见许芦后来的药签，先前未交接时不提前展示", async () => {
  const estate = estateRevisitCheckpoint();
  const worker = journeyPlayer(estate);
  worker.act({ kind: "sideResolve", side: "estate", outcome: "split" });
  const beforeHandover = journeyPlayer(worker.state);
  beforeHandover.act({ kind: "travel", destination: "inn" });
  worker.act({ kind: "revisit", side: "estate" });
  worker.act({ kind: "travel", destination: "inn" });
  expect(worker.state.foundationJourney.location).toBe("inn");
  const game = shallowRef(beforeHandover.state);
  const emitted: Intent[] = [];
  app = createApp({
    render: () => h(FoundationPanel, {
      game: game.value, mode: "journey", busy: false,
      onAct: (intent: Intent) => emitted.push(intent),
    }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  await click("檐下三岔路牌");
  expect(document.querySelector(".inn-people-note")).toBeNull();
  game.value = worker.state;
  await nextTick();
  const before = structuredClone(game.value);
  expect(document.querySelector(".inn-people-note")?.textContent).toContain("许芦");
  expect(document.querySelector(".inn-people-note")?.textContent).toContain("新药站");
  expect(document.querySelector(".inn-people-note")?.textContent).not.toContain("阙氏药庄送");
  expect(emitted).toEqual([]);
  expect(game.value).toEqual(before);
});

it("雪线亲自试过引绳后，旅亭的留话接着这份经历且保留证人隐私", async () => {
  const traveler = journeyPlayer(estateRevisitCheckpoint());
  traveler.act({ kind: 'travel', destination: 'snow' });
  traveler.act({ kind: 'sideInvestigate', side: 'snow' });
  traveler.fight('snow');
  traveler.act({ kind: 'sideResolve', side: 'snow', outcome: 'protect' });
  const beforeTrial = journeyPlayer(traveler.state);
  beforeTrial.act({ kind: 'travel', destination: 'inn' });
  traveler.act({ kind: 'revisit', side: 'snow' });
  traveler.act({ kind: 'travel', destination: 'inn' });
  const game = shallowRef(beforeTrial.state);
  const emitted: Intent[] = [];
  app = createApp({ render: () => h(FoundationPanel, {
    game: game.value, mode: 'journey', busy: false,
    onAct: (intent: Intent) => emitted.push(intent),
  }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  await click('檐下三岔路牌');
  expect(document.querySelector('.inn-people-note')).toBeNull();
  game.value = migrateSave(JSON.parse(JSON.stringify(traveler.state)));
  await nextTick();
  const before = structuredClone(game.value);
  const note = document.querySelector('.inn-people-note')?.textContent;
  expect(note).toContain('温蘅');
  expect(note).toContain('备用引绳');
  expect(note).toContain('留话只记绳位');
  expect(emitted).toEqual([]);
  expect(game.value).toEqual(before);
});

it("药庄木尺随筑基年月换人，读档、重看与交单共享同一现场", async () => {
  const source = estateRevisitCheckpoint();
  const game = shallowRef(source);
  const sent: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  app = createApp({ render: () => h(FoundationPanel, {
    game: game.value, busy: false, onAct: (intent: Intent) => sent.push(intent),
  }) });
  app.mount(host);
  const marker = () => host.querySelector<HTMLButtonElement>('[data-hotspot="revisit"]');
  async function at(months: number) {
    const s = structuredClone(source);
    s.month = s.proofChronicle!.entries.find(e => e.fact === "foundation")!.month + months;
    game.value = s;
    await nextTick();
    expect(host.querySelectorAll('[data-hotspot="revisit"]')).toHaveLength(1);
    return marker()?.dataset.generation;
  }
  expect(await at(-1)).toBeUndefined();
  const landscape = () => Array.from(host.querySelectorAll<HTMLElement>(".scene-landscape")).at(-1)?.style.backgroundImage;
  const person = (id: string) => host.querySelector<HTMLElement>('.scene-actor[data-hotspot="' + id + '"]')!;
  const duty = () => ["encounter", "estate-worker"].map(id => {
    const actor = person(id);
    return [actor.style.left, actor.querySelector("svg")?.getAttribute("viewBox")];
  });
  expect(await at(0)).toBe("seedlings");
  expect(landscape()).toContain("herb-estate");
  const first = duty();
  await at(3);
  expect(duty()).not.toEqual(first);
  await at(0);
  expect(duty()).toEqual(first);
  expect(await at(59)).toBe("seedlings");
  expect(await at(60)).toBe("measure");
  expect(landscape()).toContain("estate-gallery");
  const spring = duty();
  expect(spring[0][0]).not.toBe(spring[1][0]);
  expect(await at(239)).toBe("measure");
  expect(await at(240)).toBe("teach");
  expect(landscape()).toContain("estate-hall");
  expect(person("estate-worker").querySelector('[data-motion="xu-roots"]')).toBeTruthy();
  expect(person("encounter").querySelector('[data-motion="cen-mortar"]')).toBeTruthy();
  expect(duty()[0]).not.toEqual(spring[0]);
  expect(duty()[1]).not.toEqual(spring[1]);
  const companion = host.querySelector<HTMLElement>(".companion-figure");
  expect(companion?.style.left).toBe("85%");
  expect(await at(719)).toBe("teach");
  expect(await at(720)).toBe("successors");
  expect(await at(1200)).toBe("successors");
  expect(landscape()).toContain("estate-ginkgo");
  // Old deeds stay resolvable, but a century-old dispute is no reason to
  // keep its original witnesses physically on duty.
  expect(person("estate-worker").getAttribute("aria-label")).toBe("许家药工");
  const snapshot = JSON.stringify(game.value);
  game.value = JSON.parse(snapshot);
  await nextTick();
  expect(marker()?.dataset.generation).toBe("successors");
  expect(person("encounter").getAttribute("aria-label")).toContain("岑霁");
  marker()!.click();
  await nextTick();
  expect(host.querySelector(".season-trace")?.textContent).toContain("旧尺");
  expect(host.querySelector(".estate-order button")).toBeTruthy();
  expect(JSON.stringify(game.value)).toBe(snapshot);
  expect(sent).toEqual([]);

  const player = journeyPlayer(structuredClone(source));
  player.act({ kind: "sideResolve", side: "estate", outcome: "shared" });
  player.act({ kind: "revisit", side: "estate" });
  const late = structuredClone(player.state);
  late.month = late.proofChronicle!.entries.find(e => e.fact === "foundation")!.month + 1200;
  game.value = late;
  await nextTick();
  expect(person("estate-worker").getAttribute("aria-label")).toBe("许家药工");
  expect(person("estate-worker").style.left).not.toBe(person("closure").style.left);
  expect(person("estate-worker").style.left).not.toBe(person("encounter").style.left);
});
