// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, migrateSave, type Intent } from "../src/core";
import atPost from "../docs/nascent-people-20261120/father-at-post.json";
import atRuler from "../docs/nascent-people-20261120/yu-at-ruler.json";
import afterCrossing from "../docs/nascent-after-20261116/normal-save-month3533.json";
import beforeCharter from "../docs/nascent-voyage-20261120/normal-late.json";
import returnedPlate from "../docs/nascent-people-20261120/restored-plate.json";
import returnedSkiff from "../docs/nascent-people-20261120/restored-skiff.json";
import valleyTracks from "../docs/nascent-people-20261120/tracks.json";
import landedTrial from "../docs/ridge-backwater-20261120/ordinary-crossing.json";
import forgeArrival from "../docs/wenlan-cloud-forge-20261120/before-forge.json";
import afterHandoff from "../docs/su-voyage-20261120/ridge-ready.json";
import loadedLock from "../docs/wenlan-lock-convoy-20261120/lock-bottle.json";
import beaconUnity from "../docs/project-anchor-20261120/unity-beacon.json";
import privateReturn from "../docs/nascent-final-audit-20261120/stay-locks.json";
import publicReturn from "../docs/nascent-final-audit-20261120/public-chart.json";
import orchardWorks from "../docs/old-sites-20261120/lamp-platform.json";
import homeDesk from "../docs/su-voyage-20261120/joined-at-desk.json";
import gateDesk from "../docs/nascent-people-20261120/gate-allies.json";
import gateDispute from "../docs/nascent-people-20261120/gate-refused.json";
import gateBequest from "../docs/nascent-people-20261120/gate-bequest.json";
import inlandOldJourney from "../docs/nascent-people-20261120/promised-sister.json";
import NascentJourneyPanel from "../src/nascent-journey/NascentJourneyPanel.vue";

it("在青嶂接回空舟后仍可从水尺重看两岸刻度", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const game = migrateSave(landedTrial);
  expect(game.nascentJourney.voyage.returned).toBe(true);
  const app = createApp(NascentJourneyPanel, {game});
  app.mount(host);
  try {
    const mark = host.querySelector<HTMLButtonElement>('[data-hotspot="far-gauge"]');
    expect(mark).toBeTruthy();
    mark!.click();
    await nextTick();
    expect(host.querySelector(".tide-reading")?.textContent).toContain("青嶂接舟尺");
    expect(host.querySelector('[data-journey-action="readFar"]')).toBeNull();
  } finally {
    app.unmount();
    host.remove();
  }
});

it.each([[gateDesk, "空瓶"], [gateDispute, "刀口"], [gateBequest, "最后一笔水数"]] as const)("重回旧闸时，阙行舟一事能按存档重读", async (save, detail) => {
  const host = document.body.appendChild(document.createElement("div"));
  const intents: Intent[] = [];
  const app = createApp(NascentJourneyPanel, {game: migrateSave(save), onAct: (intent: Intent) => intents.push(intent)});
  app.mount(host);
  try {
    const record = host.querySelector<HTMLButtonElement>('[data-hotspot="que-gate"]');
    expect(record).toBeTruthy();
    record!.click();
    await nextTick();
    expect(host.querySelector(".tide-reading")?.textContent).toContain(detail);
    expect(host.querySelector(".npc-speech")).toBeNull();
    expect(host.querySelector('[data-journey-action="openQueBequest"]')).toBeNull();
    expect(intents).toEqual([]);
  } finally {
    app.unmount();
    host.remove();
  }
});

it.each([["静室", homeDesk], ["旧闸", gateDesk]] as const)("%s的去留案可重看，回到原地仍对准书案", async (_, save) => {
  const host = document.body.appendChild(document.createElement("div"));
  const intents: Intent[] = [];
  const app = createApp(NascentJourneyPanel, { game: migrateSave(save), onAct: (intent: Intent) => intents.push(intent) });
  app.mount(host);
  try {
    const desk = () => host.querySelector<HTMLButtonElement>('[data-hotspot="ending-desk"]')!;
    for (let visit = 0; visit < 2; visit++) {
      desk().click();
      await nextTick();
      expect(document.activeElement?.getAttribute("data-hotspot")).toBe("ending-focus");
      host.querySelector<HTMLButtonElement>(".out-of-ending")!.click();
      await nextTick();
      expect(document.activeElement).toBe(desk());
    }
    expect(intents).toEqual([]);
  } finally { app.unmount(); host.remove(); }
});

it("内陆来讯与静室旧缆分清初来、已登舟和留存拓本", async () => {
  const first = migrateSave(afterCrossing);
  const inland = dispatch(first, { type: "outerSea", action: { kind: "home" }, id: "read-quay-letter-inland" });
  expect(inland.outerSea.location).toBe("home");
  const step = (s: typeof first, kind: "visitFerry" | "returnHome" | "rubNames") => dispatch(s, { type: "nascentJourney", action: { kind }, id: "quay-return-" + kind });
  const landed = step(first, "visitFerry");
  const states = [
    [inland, "搁浅", true], [first, "搁浅", false],
    [step(landed, "returnHome"), "旧测杆", false],
    [step(step(landed, "rubNames"), "returnHome"), "签押拓本", false],
    [migrateSave(inlandOldJourney), "签押拓本", true],
  ] as const;
  const game = shallowRef(first);
  const intents: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, { game: game.value, onAct: (intent: Intent) => intents.push(intent) }) });
  app.mount(host);
  try {
    for (const [state, clue, remote] of states) {
      game.value = migrateSave(state);
      await nextTick();
      host.querySelector<HTMLButtonElement>('[data-hotspot="dispatch"]')!.click();
      await nextTick();
      const message = host.querySelector(".narrative-inspector")?.textContent ?? "";
      expect(message).toContain(clue);
      if (state.nascentJourney.boat.landed) expect(message).not.toContain("搁浅");
      expect(message.includes("循外海旧航路")).toBe(remote);
    }
    expect(intents).toEqual([]);
  } finally { app.unmount(); host.remove(); }
});

it("蜕皮泉留蜕后复看药棚、温草与旧试法，泉口不重挂警牌", async () => {
  const before = migrateSave(valleyTracks);
  const move = (s: typeof before, kind: "old-shed-inspect" | "old-shed-measure" | "old-shed-first" | "old-shed-second" | "leaveSnakeSkin") =>
    dispatch(s, { type: "nascentJourney", action: { kind }, id: "shed-return-" + kind });
  const measured = move(move(before, "old-shed-inspect"), "old-shed-measure");
  const learned = move(measured, measured.nascentJourney.oldSites!.readings.shed!.side === 0 ? "old-shed-first" : "old-shed-second");
  const game = shallowRef(before);
  const host = document.body.appendChild(document.createElement("div"));
  const intents: Intent[] = [];
  const app = createApp({ render: () => h(NascentJourneyPanel, { game: game.value, onAct: (intent: Intent) => intents.push(intent) }) });
  app.mount(host);
  const open = async (id: string) => {
    host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
    await nextTick();
  };
  try {
    await open("old-landmark");
    expect(host.textContent).toContain("警牌");
    await open("old-exit");
    game.value = migrateSave(move(learned, "leaveSnakeSkin"));
    await nextTick();
    expect(host.querySelector('[data-hotspot="old-landmark"]')?.textContent).toContain("测温草");
    await open("old-landmark");
    expect(host.textContent).not.toContain("仍竖着");
    expect(host.querySelectorAll('[data-hotspot="old-object"] .drying-line > i')).toHaveLength(3);
    for (const [id, text] of [["old-object","三张"], ["old-reference","测温草"], ["old-trial","药篓"]] as const) {
      await open(id);
      expect(host.querySelector(".narrative-inspector")?.textContent).toContain(text);
      expect(host.querySelector("[data-journey-action]")).toBeNull();
    }
    expect(intents).toEqual([]);
  } finally { app.unmount(); host.remove(); }
});

it("回归舟可在原部位重看残刃、签押和家书，已做过的动作不再出现", async () => {
  let game = migrateSave(afterCrossing);
  for (const kind of ["visitFerry","examineBlade","sheathBlade","rubNames","readLetter","returnHome","visitFerry"] as const) {
    game = dispatch(game, { type: "nascentJourney", action: { kind }, id: `reread-${kind}-${game.nascentJourney.boat.landed}` });
  }
  const host = document.body.appendChild(document.createElement("div"));
  const intents: Intent[] = [];
  const app = createApp(NascentJourneyPanel, { game: migrateSave(game), onAct: (intent: Intent) => intents.push(intent) });
  app.mount(host);
  try {
    for (const [id, trace, oldAction] of [["prow","旧痕","examineBlade"],["names","归者一人","rubNames"],["cabin","梨树","readLetter"]]) {
      const object = host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`);
      expect(object, id).toBeTruthy();
      object!.click();
      await nextTick();
      expect(host.querySelector(".narrative-inspector")?.textContent).toContain(trace);
      expect(host.querySelector(`[data-journey-action="${oldAction}"]`)).toBeNull();
    }
    expect(intents).toEqual([]);
  } finally { app.unmount(); host.remove(); }
});

it.each([
  ["听松歪桩", () => dispatch(migrateSave(beforeCharter), { type: "nascentJourney", action: { kind: "visitSwordyard" }, id: "walk-to-swordyard" })],
  ["蜕皮泉", () => migrateSave(valleyTracks)],
  ["倒影峰", () => migrateSave(atRuler)],
  ["春梨院", () => migrateSave(orchardWorks)],
  ["无名侧尺", () => migrateSave(atPost)],
] as const)("%s进场可直接查看实物，沿原路返回后可重进", async (_, start) => {
  const game = start();
  const intents: Intent[] = [];
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(NascentJourneyPanel, { game, onAct: (intent: Intent) => intents.push(intent) });
  const point = (id: string) => host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
  app.mount(host);
  try {
    point("old-landmark").focus();
    point("old-landmark").click();
    await nextTick();
    expect(document.activeElement?.getAttribute("data-hotspot")).toBe("old-object");
    point("old-object").click();
    await nextTick();
    expect(host.querySelector(".narrative-inspector")).toBeTruthy();
    point("old-exit").click();
    await nextTick();
    expect(document.activeElement?.getAttribute("data-hotspot")).toBe("old-landmark");
    expect(intents).toEqual([]);
  } finally {
    app.unmount();
    host.remove();
  }
});

it.each([
  ["远测私图", privateReturn, "她亲自走回的线", false],
  ["药驿公图", publicReturn, "学徒独自接回药船", true],
] as const)("留界回舟后的%s可从古渡现场复读", async (title, save, reading, apprentice) => {
  const game = migrateSave(save);
  const host = document.body.appendChild(document.createElement("div"));
  const actions: Intent[] = [];
  const app = createApp(NascentJourneyPanel, { game, busy: false, onAct: (intent: Intent) => actions.push(intent) });
  app.mount(host);
  try {
    const point = host.querySelector<HTMLButtonElement>('[data-hotspot="su-after"]');
    expect(point?.textContent).toContain(title);
    point!.click();
    await nextTick();
    expect(host.querySelector(".tide-reading")?.textContent).toContain(reading);
    expect(!!host.querySelector('.return-water .apprentice')).toBe(apprentice);
    expect(host.querySelector('[data-journey-action]')).toBeNull();
    expect(actions).toEqual([]);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("末舟测绳与春种去向仍能在下闸现场读档查看", async () => {
  const before = migrateSave(loadedLock);
  const sound = dispatch(before, { type: "nascentJourney", action: { kind: "soundKeel" }, id: "test-keel" });
  const unload = dispatch(sound, { type: "nascentJourney", action: { kind: "dropSeed" }, id: "test-seed" });
  const handoff = dispatch(unload, { type: "nascentJourney", action: { kind: "leaveHelm" }, id: "test-handoff" });
  const game = shallowRef(before);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, { game: game.value, busy: false }) });
  const open = async (id: string) => {
    host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
    await nextTick();
    return host.querySelector(".tide-reading")?.textContent;
  };
  app.mount(host);
  try {
    expect(await open("freight")).toBeUndefined();
    for (const [save, point, reading] of [
      [sound, "freight", "四格的麻结拖过滩底"],
      [unload, "public-bell", "割开的袋绳"],
      [handoff, "public-bell", "下一班已经过闸"],
    ] as const) {
      game.value = migrateSave(JSON.parse(JSON.stringify(save)));
      await nextTick();
      expect(await open(point)).toContain(reading);
      expect(game.value.herbs).toBe(before.herbs);
    }
    expect(host.querySelector(".tide-reading")?.textContent).toContain("割开的袋绳");
    expect(host.querySelector('[data-journey-action="leaveHelm"]')).toBeNull();
  } finally {
    app.unmount();
    host.remove();
  }
});

it("天炉收念后可暂别，返渡前和再次出发时都能辨认立碑处", async () => {
  const game = shallowRef(migrateSave(beaconUnity));
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, {
    game: game.value,
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: "leave-unity" }); },
  }) });
  const point = (id: string) => host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
  const action = (id: string) => host.querySelector<HTMLButtonElement>(`[data-journey-action="${id}"]`)!;
  app.mount(host);
  try {
    point("bridge").click();
    await nextTick();
    expect(host.textContent).toContain("尚未立碑");
    action("returnFerry").click();
    await nextTick();
    expect(game.value.nascentJourney.location).toBe("ferry");
    point("works-road").click();
    await nextTick();
    expect(action("flyFurnace").parentElement?.textContent).toContain("炉沿界石旁立碑");
    expect(game.value.nascentJourney.pilgrimage.monument).toBe(false);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("远照承压完成后，旧档的炉台仍能查看学徒接回的银叶", async () => {
  const game = migrateSave(beaconUnity);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp(NascentJourneyPanel, { game, busy: false });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="star-foil"]')!.click();
    await nextTick();
    expect(host.querySelector(".tide-reading")?.textContent).toContain("学徒只照暗星就把它接了回来");
    expect(host.querySelector(".tide-reading")?.textContent).not.toContain("后来借走归锚的人");
    expect(host.querySelector('[data-journey-action="leaveAnchor"]')).toBeNull();
  } finally {
    app.unmount();
    host.remove();
  }
});

it("测路人只在借锚前当面问话，等到她回闸才可复读归图", async () => {
  const game = shallowRef(migrateSave(beaconUnity));
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, { game: game.value, busy: false }) });
  app.mount(host);
  let count = 0;
  const act = async (kind: "raiseMonument" | "lendStarAnchor" | "returnFerry" | "visitGate" | "seeTravelerReturn") => {
    const next = dispatch(game.value, { type: "nascentJourney", id: `beacon-traveler-${count++}`, action: { kind } });
    expect(next).not.toBe(game.value);
    game.value = migrateSave(next);
    await nextTick();
  };
  const point = (id: string) => host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`);
  try {
    expect(point("beacon-traveler")).toBeNull();
    await act("raiseMonument");
    expect(point("star-foil")?.querySelector(".hotspot-mark")).toBeNull();
    expect(point("beacon-traveler")?.querySelector("img")).toBeTruthy();
    expect(point("beacon-traveler")?.querySelector(".hotspot-mark")).toBeNull();
    expect(host.querySelector('.completion-field .wayfarer')).toBeNull();
    point("beacon-traveler")!.click();
    await nextTick();
    expect(host.querySelector('.npc-speech')?.textContent).toContain("我抄了半天");
    expect(host.querySelector('[data-journey-action="lendStarAnchor"]')).toBeTruthy();
    await act("lendStarAnchor");
    expect(point("beacon-traveler")).toBeNull();
    await act("returnFerry");
    await act("visitGate");
    expect(point("beacon-traveler")).toBeNull();
    expect(point("back-chart")?.querySelector(".hotspot-mark")).toBeNull();
    point("back-chart")!.click();
    await nextTick();
    expect(host.querySelector('[data-journey-action="seeTravelerReturn"]')).toBeTruthy();
    expect(host.querySelector('.tide-reading')?.textContent).not.toContain("测路人亲绘的归图");
    await act("seeTravelerReturn");
    expect(game.value.nascentJourney.note).toContain("主灯一灭，我差点掉头");
    expect(host.querySelector('.completion-field .wayfarer')?.getAttribute('alt')).toBe('从副标归来的测路人');
    point("back-chart")!.click();
    await nextTick();
    expect(host.querySelector('.tide-reading')?.textContent).toContain("测路人亲绘的归图");
    expect(host.querySelector('[data-journey-action="seeTravelerReturn"]')).toBeNull();
  } finally {
    app.unmount();
    host.remove();
  }
});

it("接班完成后续档仍可查轮值簿和归程图，不重复试掌", async () => {
  const game = migrateSave(afterHandoff);
  const host = document.body.appendChild(document.createElement("div"));
  const intents: Intent[] = [];
  const app = createApp({ render: () => h(NascentJourneyPanel, {
    game, onAct: (intent: Intent) => intents.push(intent),
  }) });
  app.mount(host);
  try {
    expect(host.querySelector('[data-hotspot="su-watch"] .hotspot-mark')).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-hotspot="su-watch"]')!.click();
    await nextTick();
    expect(host.querySelector(".tide-reading")?.textContent).toContain("学徒独自接回药船");
    expect(host.querySelector("[data-journey-action]")).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-hotspot="su-signal"]')!.click();
    await nextTick();
    expect(host.querySelector(".npc-speech")?.textContent).toContain("钟一响我差点又去拿篙");
    expect(host.querySelector(".tide-reading")?.textContent).toContain("青嶂一格");
    expect(intents).toEqual([]);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("炉盘相合后可点阙行舟谈分火，分炉后只谈收念", async () => {
  const game = shallowRef(dispatch(migrateSave(forgeArrival), {
    type: "nascentJourney", action: { kind: "turnSea" }, id: "forge-talk-align",
  }));
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, {
    game: game.value,
    onAct: (intent: Intent) => { game.value = dispatch(game.value, { ...intent, id: "forge-talk-share" }); },
  }) });
  app.mount(host);
  try {
    const person = () => host.querySelector<HTMLButtonElement>('[data-hotspot="que-forge"]')!;
    const aligned = game.value;
    person().click();
    await nextTick();
    expect(host.querySelector(".npc-speech")?.textContent).toContain("这一炉火怎么分");
    expect(game.value).toBe(aligned);
    host.querySelector<HTMLButtonElement>('[data-journey-action="shareFlame"]')!.click();
    await nextTick();
    game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
    await nextTick();
    person().click();
    await nextTick();
    expect(host.querySelector(".npc-speech")?.textContent).toContain("你先把神念收回来");
    expect(host.querySelector('[data-journey-action="shareFlame"]')).toBeNull();
    expect(game.value.nascentJourney.furnace.outcome).toBe("shared");
    game.value = dispatch(game.value, { type: "nascentJourney", action: { kind: "recall" }, id: "forge-return-rope" });
    await nextTick();
    expect(person().querySelector(".forge-rope")).toBeTruthy();
    person().click();
    await nextTick();
    expect(host.querySelector(".npc-speech")).toBeNull();
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain("并流的刻线");
  } finally {
    app.unmount();
    host.remove();
  }
});

it("读回山梁脚印后只显示当前能做的换引，结果可以回泉边查看", async () => {
  const state = shallowRef(migrateSave(valleyTracks));
  const before = state.value;
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({ render: () => h(NascentJourneyPanel, {
    game: state.value,
    onAct: (intent: Intent) => { state.value = dispatch(state.value, { ...intent, id: "mountain-trail-exchange-ui" }); },
  }) });
  app.mount(host);
  try {
    expect(host.textContent).toContain("熟药已被阙行舟摘走");
    host.querySelector<HTMLButtonElement>('[data-hotspot="remedy-trader"]')!.click();
    await nextTick();
    expect(host.querySelector(".npc-speech")?.textContent).toContain("我这瓶口还没封");
    expect(state.value).toBe(before);
    expect(host.querySelector('[data-journey-action="shareRemedy"]')).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-journey-action="offerTrailMedicine"]')!.click();
    await nextTick();
    expect(state.value.nascentJourney.people?.trail).toBe("exchanged");
    expect(state.value.month).toBe(before.month);
    expect(host.querySelector('[data-hotspot="remedy-trader"]')).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-hotspot="root-bed"]')!.click();
    await nextTick();
    expect(host.querySelector(".tide-reading")?.textContent).toContain("你得了药引");
  } finally {
    app.unmount();
    host.remove();
  }
});

it.each([
  [returnedPlate, "wen-plate", "闸房全尺抄本", "停轴先后的刻度连上了"],
  [returnedSkiff, "shen-boat", "副舟水签", "第二签补回了浮标卷走那一刻的时辰"],
] as const)("归还旧物后可在现场重读见证", async (save, id, label, result) => {
  const game = migrateSave(save);
  const host = document.body.appendChild(document.createElement("div"));
  const intents: Intent[] = [];
  const app = createApp({ render: () => h(NascentJourneyPanel, {
    game, onAct: (intent: Intent) => intents.push(intent),
  }) });
  app.mount(host);
  try {
    const hotspot = host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`);
    expect(hotspot?.textContent).toContain(label);
    expect(hotspot?.querySelector(".hotspot-mark")).toBeNull();
    hotspot!.click();
    await nextTick();
    expect(host.querySelector(".tide-reading")?.textContent).toContain(result);
    expect(host.querySelector(".npc-speech")).toBeNull();
    expect(host.querySelector("[data-journey-action]")).toBeNull();
    expect(intents).toEqual([]);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("古渡借盘借舟直接点在场人，开口前后的记录按实际借约变化", async () => {
  const state = shallowRef(dispatch(migrateSave(beforeCharter), {
    type: "nascentJourney", id: "charter-ui-arrival", action: { kind: "visitFerry" },
  }));
  const host = document.body.appendChild(document.createElement("div"));
  let serial = 0;
  const app = createApp({ render: () => h(NascentJourneyPanel, {
    game: state.value,
    onAct: (intent: Intent) => { state.value = dispatch(state.value, { ...intent, id: `charter-ui-${++serial}` }); },
  }) });
  app.mount(host);
  try {
    const before = state.value;
    for (const [id, role, speech, move, label] of [
      ["wen-plate", "衡璇执事", "末行虽淡", "borrowRawPlate", "衡璇借盘簿"],
      ["shen-boat", "澄渊船工", "对岸还有挑担的没过来", "reserveEbb", "澄渊船班簿"],
    ]) {
      const target = `[data-hotspot="${id}"]`;
      const actor = host.querySelector<HTMLButtonElement>(`button.scene-actor${target}`)!;
      expect(actor.getAttribute("aria-label")).toBe(role);
      expect(host.querySelectorAll(target)).toHaveLength(1);
      expect(actor.querySelector(".hotspot-mark")).toBeNull();
      const atTalk = state.value;
      actor.click();
      await nextTick();
      expect(host.querySelector(".npc-speech")?.textContent).toContain(speech);
      expect(state.value).toBe(atTalk);
      host.querySelector<HTMLButtonElement>(`[data-journey-action="${move}"]`)!.click();
      await nextTick();
      expect(host.querySelector(target)?.textContent).toContain(label);
      expect(host.querySelector(`${target} .hotspot-mark`)).toBeNull();
      expect(host.querySelector(".npc-speech")).toBeNull();
    }
    expect(state.value.month).toBe(before.month + 1);
    expect(state.value.nascentJourney.people).toMatchObject({ plate: "loan", skiff: "reserved" });
  } finally {
    app.unmount();
    host.remove();
  }
});

it("在古渡回过信后，再点同一条托信记录也会当场翻给玩家看", async () => {
  const state = shallowRef(migrateSave(atPost));
  const host = document.body.appendChild(document.createElement("div"));
  let serial = 0;
  const app = createApp({
    render: () => h(NascentJourneyPanel, {
      game: state.value,
      onAct: (intent: Intent) => {
        state.value = dispatch(state.value, { ...intent, id: `回函界面-${++serial}` });
      },
    }),
  });
  async function click(selector: string, label?: string) {
    const button = host.querySelector<HTMLButtonElement>(selector);
    expect(button, selector).toBeTruthy();
    expect(button!.disabled).toBe(false);
    if (label) expect(button!.textContent).toContain(label);
    button!.click();
    await nextTick();
  }
  app.mount(host);
  try {
    expect(host.querySelector('button.scene-actor[data-hotspot="lu-post"] img')?.getAttribute("src")).toBe("/art/characters/market-steward.webp");
    const beforeTalk = state.value;
    await click('[data-hotspot="lu-post"]');
    expect(host.querySelector('.npc-speech')?.textContent).toContain("裁信刀");
    expect(state.value).toBe(beforeTalk);
    await click('[data-journey-action="readLuPost"]');
    expect(host.querySelector(".witness-readout")?.textContent).toContain("取出旧信和转寄单");
    await click('[data-journey-action="answerLuPost"]');
    expect(host.querySelector('[data-hotspot="lu-post"]')?.getAttribute("aria-description")).toBe("托信已记");
    expect(host.querySelector(".journey-receipt")?.textContent).toContain("只请他转给能收到的人");
    expect(host.querySelector(".journey-receipt")?.textContent).toContain("青嶂关掌尺棚");
    for (let read = 0; read < 2; read++) {
      await click('[data-hotspot="lu-post"]');
      expect(host.querySelector('[data-journey-action="answerLuPost"]')).toBeNull();
      expect(host.querySelector('[data-journey-action="closeLuPost"]')).toBeNull();
      await click('[data-journey-action="readLuPost"]', "请掌簿人核对托信记录");
      expect(host.querySelector(".witness-readout")?.textContent).toContain("您托的回话就在这儿");
    }
    state.value = { ...state.value, month: state.value.month + 13 };
    await nextTick();
    const clerk = host.querySelector('button.scene-actor[data-hotspot="lu-post"]');
    expect(clerk?.textContent).toContain("掌簿人");
    expect(clerk?.querySelector("img")?.getAttribute("src")).not.toBe("/art/characters/luchi.webp");
    await click('[data-hotspot="lu-post"]');
    expect(host.querySelector('.npc-speech')?.textContent).toContain("前辈，您的回话在代寄栏");
  } finally {
    app.unmount();
    host.remove();
  }
});

it("船首残刃可拔起和按回，重载沿用保存的刃身与岸灯状态", async () => {
  const state = shallowRef(dispatch(migrateSave(afterCrossing), {
    id: "残刃-抵船", type: "nascentJourney", action: { kind: "visitFerry" },
  }));
  const month = state.value.month;
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () => h(NascentJourneyPanel, {
      game: state.value,
      onAct: (intent: Intent) => {
        state.value = dispatch(state.value, { ...intent, id: `残刃-${state.value.seen.length}` });
      },
    }),
  });
  const click = async (selector: string) => {
    const button = host.querySelector<HTMLButtonElement>(selector);
    expect(button, selector).not.toBeNull();
    expect(button!.disabled).toBe(false);
    button!.click();
    await nextTick();
  };
  const blade = () => host.querySelector(".prow-blade");
  app.mount(host);
  try {
    expect(blade()?.getAttribute("data-lifted")).toBe("false");
    expect(blade()?.querySelector(".steel")?.getAttribute("src")).toBe("/art/nascent-journey/returned-ship.webp");
    await click('[data-hotspot="prow"]');
    await click('[data-journey-action="examineBlade"]');
    expect(blade()?.getAttribute("data-lifted")).toBe("true");
    expect(host.querySelector(".shore-lights.dark")).not.toBeNull();
    expect(host.querySelector(".blade-light")).toBeNull();
    state.value = migrateSave(JSON.parse(JSON.stringify(state.value)));
    await nextTick();
    expect(blade()?.getAttribute("data-lifted")).toBe("true");
    await click('[data-hotspot="prow"]');
    await click('[data-journey-action="sheathBlade"]');
    expect(blade()?.getAttribute("data-lifted")).toBe("false");
    expect(host.querySelector(".shore-lights.dark")).toBeNull();
    expect(state.value.month).toBe(month);
  } finally {
    app.unmount();
    host.remove();
  }
});

it("同掌尺人说话不改档，两次翻阅同一张来签都有现场答复", async () => {
  const state = shallowRef(migrateSave(atRuler));
  const host = document.body.appendChild(document.createElement("div"));
  let serial = 0;
  const app = createApp({
    render: () => h(NascentJourneyPanel, {
      game: state.value,
      onAct: (intent: Intent) => {
        state.value = dispatch(state.value, { ...intent, id: `再查尺簿-${++serial}` });
      },
    }),
  });
  app.mount(host);
  try {
    for (let i = 0; i < 2; i++) {
      const before = state.value;
      host.querySelector<HTMLButtonElement>('[data-hotspot="yu-scale"]')!.click();
      await nextTick();
      expect(host.querySelector(".npc-speech")?.textContent).toContain("您翻过的那张签");
      expect(state.value).toBe(before);
      host.querySelector<HTMLButtonElement>('[data-journey-action="readYuRuler"]')!.click();
      await nextTick();
      expect(host.querySelector(".witness-readout")?.textContent).toContain("郁晚舟");
      expect(state.value.month).toBe(before.month);
      expect(state.value.nascentJourney.people?.memories).toEqual(before.nascentJourney.people?.memories);
    }
  } finally {
    app.unmount();
    host.remove();
  }
});
