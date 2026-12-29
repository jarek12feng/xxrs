import { varyRecordedRows } from "../tools/foundation-route-update";
// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { createApp, nextTick, effectScope, shallowRef, h } from "vue";
import WorldPanel from "../src/WorldPanel.vue";
import YearsApart from "../src/timeline/YearsApart.vue";
import { actionReceipt } from "../src/action-feedback";
import { useStoryTravel } from "../src/wayfaring/useStoryTravel";
import { beforeAll, expect, it } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  type Intent,
  type State,
} from "../src/core";
import CultivationOutlook from "../src/CultivationOutlook.vue";
import { messageStatus } from "../src/correspondence/rules";
import { messageLead } from "../src/correspondence/leads";
import { letterDesk } from "../src/correspondence/desk";
import CorrespondencePanel from "../src/correspondence/CorrespondencePanel.vue";
import RecognitionPanel from "../src/recognition/RecognitionPanel.vue";
import { recognitionQuote } from "../src/recognition/rules";
import { storyRoute } from "../src/wayfaring/story-routes";
import { tidePause } from "../src/tide-survey/retreat";
import { opening, riftTarget } from "../src/retreat-rift/rules";
import { lastExchange } from "../src/retreat-rift/review";
import { resume } from "../src/retreat-rift/rules";
import { retreatReturn } from "../src/nascent-journey/view";

const checkpoints = new Map<number, State>();
beforeAll(() => {
  const tape = varyRecordedRows(readFileSync(
    "docs/verification/single-1223/played.jsonl",
    "utf8",
  )
    .trim()
    .split("\n").map(row=>JSON.parse(row)));
  let s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  for (const [i, line] of tape.slice(0, 700).entries()) {
    const { intent, id } = line as { intent: Intent; id: string };
    s = dispatch(s, { ...intent, id });
    if ([61, 188, 290, 350, 400, 431, 502, 531, 532, 565, 591, 618, 662, 671, 680, 681, 682, 683, 685, 686, 700].includes(i + 1))
      checkpoints.set(i + 1, s);
  }
}, 30000);
function at(n: number) {
  return checkpoints.get(n)!;
}
it("追索离照雷痕五十四年，只读这段时间发生的变化", () => {
  const game = at(532), copy = structuredClone(game);
  const app = createApp(YearsApart, { game, months: game.month - at(531).month });
  const el = document.createElement("div");
  app.mount(el);
  try {
    expect(el.textContent).toContain("54年");
    expect(el.textContent).toContain("250岁");
    expect(el.querySelector("details")).toBeTruthy();
    expect(game).toEqual(copy);
  } finally { app.unmount(); }
});
it("劫云复盘只比较已经打过的上一手，读档重算不扣草、不替玩家出招", () => {
  expect(lastExchange(at(680))).toBeUndefined();
  expect(lastExchange(at(683))).toBeUndefined();
  const game = at(682);
  const copy = structuredClone(game);
  const review = lastExchange(game)!;
  expect(review.played).toBe("swordRush");
  expect(review.compare(review.played)?.line).toBe(resume(game)!.run.line);
  const alternate = step(at(681), {type:"rift", action:{step:"strike", index:8}});
  const result = review.compare("strike")!;
  expect(result.line).toBe(resume(alternate)!.run.line);
  expect(result.gear?.names.length).toBeGreaterThan(0);
  expect(review.compare("provoke")).toBeUndefined();
  expect(game).toEqual(copy);
});
it.each([[61,"辨清山口灵流"],[188,"放开筑基灵息"],[350,"以丹元护住全队"],[618,"拂去山口逆风"],[671,"分念照看山口"]] as const)(
  "同一人的旧药路 · 第 %i 步 · %s",async(index,label)=>{
    let s=at(index);
    if (s.realm<2) s=step(s,{type:"recognition",action:{kind:"appoint"}});
    if (s.outerSea.location!=="home") s=step(s,{type:"outerSea",action:{kind:"home"}});
    const sent: Intent[]=[];
    const app=createApp(RecognitionPanel,{game:s,busy:false,onAct:(i:Intent)=>sent.push(i)});
    const el=document.createElement("div");
    app.mount(el);
    try {
      const road=el.querySelector<HTMLElement>(".old-road")!;
      expect(road).toBeTruthy();
      expect(road.dataset.realm).toBe(String(s.realm));
      const mark=road.querySelector<HTMLButtonElement>(".cart-mark")!;
      expect(mark).toBeTruthy();
      mark.click(); await nextTick();
      expect(road.textContent).toContain("篓绳");
      expect(sent).toEqual([]);
      const skill=road.querySelector<HTMLButtonElement>(".road-skill")!;
      expect(skill.textContent).toContain(label);
      const action={kind:"undertake",tier:0,method:"skill"} as const;
      const offer=recognitionQuote(s,action);
      expect(skill.disabled).toBe(!!offer.error);
      if (index===618) expect(road.textContent).not.toContain("分念");
      if (s.realm>=2) expect(skill.textContent).toContain("不收酬谢");
      skill.click();
      expect(offer.error).toBe("");
      expect(sent).toEqual([{type:"recognition",action}]);
      const next=step(s,sent[0]!);
      expect(next.month).toBe(s.month+1);
      expect(next.stones-s.stones).toBe(offer.stones);
      expect(next.herbs).toBe(s.herbs);
      if (s.realm === 3) expect(actionReceipt(s, next, sent[0]!)?.escortPressure?.split).toBe(index === 671);
    } finally {app.unmount();}
  });
it("从师门传书回山，药路和山门同屏，仍能下翻看请托", async () => {
  const game = shallowRef(at(671));
  const app = createApp(() => h(WorldPanel, { game: game.value, busy: false, running: false, initialTab: "sect" }));
  const el = document.createElement("div");
  app.mount(el);
  try {
    expect(el.querySelector(".home-route")).toBeTruthy();
    game.value = step(game.value, {type:"outerSea", action:{kind:"home"}});
    await nextTick();
    expect(el.querySelector(".desktop-scene .old-road")).toBeTruthy();
    expect(el.textContent).toContain("山门请托");
  } finally { app.unmount(); }
});
it("来信只打开行程，未护渡不能从信上回山",()=>{
  for(const idx of [591,671]){
    const s=at(idx), routes:Intent[]=[];
    const app=createApp(RecognitionPanel,{game:s,busy:false,onHome:(i:Intent)=>routes.push(i)});
    const el=document.createElement("div");
    app.mount(el);
    try{
      expect(el.querySelector(".old-road")).toBeNull();
      const home=el.querySelector<HTMLButtonElement>(".home-route")!;
      expect(home).toBeTruthy();
      home.click();
      if (idx===591) expect(routes).toEqual([]);
      else {
        expect(routes).toEqual([{type:"outerSea",action:{kind:"home"}}]);
        const route=storyRoute(s,routes[0]!)!;
        expect(route.months).toBeGreaterThan(0);
        expect(route.note).not.toContain("金丹护体");
        expect(home.textContent).toContain("云外石台");
      }
    }finally{app.unmount();}
  }
});
it("药路已确认往返，保存成功后保留行走画面，走完再交差",async()=>{
  const game=shallowRef(step(at(671),{type:"outerSea",action:{kind:"home"}}));
  const scope=effectScope();
  const sent:Intent[]=[];
  const trip=scope.run(()=>useStoryTravel(()=>game.value,()=>false,i=>sent.push(i),true))!;
  try{
    trip.act({type:"recognition",action:{kind:"undertake",tier:0,method:"skill"}});
    expect(trip.route.value?.months).toBe(1);
    expect(sent).toHaveLength(1);
    trip.depart();
    expect(trip.route.value).toBeTruthy();
    expect(sent).toHaveLength(1);
    game.value=step(game.value,sent[0]!);
    await nextTick();
    expect(trip.arrived.value).toBe(true);
    expect(trip.route.value?.path).toEqual(["home", "site", "return"]);
    trip.close();
    expect(trip.route.value).toBeNull();
    expect(sent).toHaveLength(1);
  }finally{scope.stop();}
});
it("过期旧信只列隐去的32件，已回应仍可单查",async()=>{
  const el=document.createElement("div");
  const app=createApp(CorrespondencePanel,{game:at(565),busy:false});
  app.mount(el);
  try {
    const archive=[...el.querySelectorAll("button")].find(b=>b.textContent?.includes("翻看过期旧信"))!;
    expect(archive.textContent).toContain("32 件");
    archive.click();
    await nextTick();
    expect(el.textContent).toContain("1 / 8");
    expect(el.textContent).toContain("已回应与过期");
    expect(el.textContent).toContain("返回当前往来");
  } finally { app.unmount(); }
});
function step(s: State, intent: Intent) {
  const result = dispatch(s, { ...intent, id: "pace-" + s.seen.length });
  expect(result).not.toBe(s);
  expect(validState(result)).toBe(true);
  return result;
}
it("只把已送达、此刻还能追索的信列作线索，已读不等于办完，退赛后不再邀赛", () => {
  const ids = (n: number) =>
    letterDesk(at(n)).leads.map((row) => row.letter.id);
  expect(ids(290)).toContain("contest:1");
  expect(ids(400)).toContain("conclave-tournament:1");
  expect(ids(431)).not.toContain("conclave-tournament:1");
  const s = at(565),
    desk = letterDesk(s);
  const notice = s.correspondence.letters.find((l) =>
    l.id.startsWith("conclave:notice:"),
  )!;
  expect(messageStatus(s, notice)).toContain("两层已探明");
  const posts = s.correspondence.letters.find(
    (l) => l.id === "return-lamp:posts",
  )!;
  expect(messageStatus(s, posts)).toContain("双灯下的红影");
  const found = step(s, { type: "lamp", action: "east" });
  expect(messageStatus(found, posts)).toContain("岸边的陌生女子");
  expect(messageLead(found, posts)).toContain("已捞起");
  expect(desk.threads).toHaveLength(54);
  expect(desk.current).toHaveLength(22);
  expect(
    desk.leads.find((x) => x.letter.id === "tide:37:notice"),
  ).toMatchObject({ last: 4447, place: expect.stringContaining("深探") });
  const read = step(s, {
    type: "correspondence",
    action: { kind: "read", letter: "old-debt:shore" },
  });
  expect(
    letterDesk(read).leads.find((x) => x.letter.id === "old-debt:shore")?.letter
      .read,
  ).toBe(true);
  expect(read.month).toBe(s.month);
  expect(ids(662)).not.toContain("old-debt:shore");
});
it("候潮只能缩短清修，按原进境出关，探过一次后撤下提示", () => {
  const s = at(502);
  expect(tidePause(at(290), 60)).toBeUndefined();
  expect(tidePause(s, 10)).toBeUndefined();
  expect(tidePause(s, 60)).toMatchObject({
    kind: "wait",
    months: 11,
    gain: 3,
    misses: true,
  });
  const awake = step(s, { type: "advance", activity: "cultivate", months: 11 });
  expect(awake.month).toBe(2160);
  expect(awake.outerSea.cultivation - s.outerSea.cultivation).toBe(3);
  expect(tidePause(awake, 0)).toMatchObject({ kind: "open", left: 8 });
  const done = step(awake, { type: "tideSurvey", action: "careful" });
  expect(tidePause(done, 0)).toBeUndefined();
  expect(
    letterDesk(done).leads.some((l) => l.letter.id === "tide:18:notice"),
  ).toBe(false);
  const shallow = step(awake, {
    type: "advance",
    activity: "cultivate",
    months: 8,
  });
  expect(
    letterDesk(shallow).leads.find((l) => l.letter.id === "tide:18:notice"),
  ).toMatchObject({
    timing: "本月须动身",
    place: expect.stringContaining("浅探"),
  });
});
it("劫云收功后自选停点，清修与布阵都能停在同一婴元，取消仍按长关", async () => {
  expect(riftTarget(at(682))).toBeUndefined();
  const game = at(683);
  expect(riftTarget(game)).toMatchObject({ target: 1353, missing: 108 });
  const host = document.createElement("div"),
    commands: Intent[] = [];
  const app = createApp(CultivationOutlook, {
    game,
    automatic: true,
    compact: true,
    busy: false,
    onAct: (c: Intent) => commands.push(c),
  });
  app.mount(host);
  try {
    const check = host.querySelector<HTMLInputElement>(".rift-stop input")!;
    const start = host.querySelector<HTMLButtonElement>(".retreat-start")!;
    expect(check.checked).toBe(false);
    check.checked = !check.checked;
    check.dispatchEvent(new Event("change"));
    await nextTick();
    start.click();
    const array = host.querySelector<HTMLDetailsElement>(".array-plan")!;
    array.open = true;
    array.dispatchEvent(new Event("toggle"));
    await nextTick();
    array.querySelector<HTMLButtonElement>(".array-start")!.click();
    check.checked = !check.checked;
    check.dispatchEvent(new Event("change"));
    await nextTick();
    start.click();
    expect(commands.map((c) => c.type === "advance" && c.months)).toEqual([
      483, 355, 600,
    ]);
    for (const [i, c] of commands.slice(0, 2).entries()) {
      const after = step(game, c);
      expect(after.nascentJourney.growth.cultivation).toBe(1353);
      expect(game.stones - after.stones).toBe(i ? 1272320 : 0);
      expect(opening(after)?.fresh).toBe(true);
      expect(riftTarget(after)).toBeUndefined();
    }
  } finally {
    app.unmount();
  }
});
it("从船尾循信去梨园，查年轮不扣月，返程仍逐段走古渡和静室", () => {
  const ferry = at(662);
  const move = (
    s: State,
    kind:
      | "readLetter"
      | "visitOrchard"
      | "inspectTree"
      | "returnFerry"
      | "returnHome",
  ) => step(s, { type: "nascentJourney", action: { kind } });
  const read = move(ferry, "readLetter");
  expect(read.month).toBe(ferry.month);
  const tree = move(move(read, "visitOrchard"), "inspectTree");
  expect(tree.nascentJourney.boat.tree).toBe(true);
  expect(tree.month).toBe(5135);
  expect(retreatReturn(tree)).toEqual({ kind: "returnFerry", months: 2 });
  expect(retreatReturn(at(700))).toEqual({ kind: "returnFerry", months: 3 });
  const quay = move(tree, "returnFerry");
  expect(retreatReturn(quay)).toEqual({ kind: "returnHome", months: 0 });
  const room = move(quay, "returnHome");
  expect(room.month).toBe(5137);
  expect(retreatReturn(room)).toBeUndefined();
});
