// @vitest-environment happy-dom
import { keepsake } from "../src/timeline/keepsakes";
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, type State } from "../src/core";
import { acquaintances } from "../src/timeline/people";
import { retreatNews } from "../src/timeline/retreat-years";
import PeopleLedger from "../src/timeline/PeopleLedger.vue";
import { firstRosterEnds } from "../src/timeline/first-roster";
import { companionPresent } from "../src/friend-journey/presence";
import { socialConversation } from "../src/social-conversation";
import {
  familyDelivery,
  keeperLetterScene,
  explorationClosure,
} from "../src/exploration/closure";
import { luPostCopy } from "../src/nascent-journey/people-history";
import { luchiView } from "../src/characters";
import { bridgeInvite, until } from "./pei-crossing-path";
import ordinary from "../docs/occasion-integration-20261116/normal-save-month3563.json";

function at(month: number) {
  const s = createGame("林砚", "wood", 42, "sturdy", "male");
  s.month = month;
  s.age += month;
  return s;
}
const row = (s: State, name: string) =>
  acquaintances(s).find((r) => r.name === name);

it("离乡五十二年十一个月，点开故人今昔能看见阿禾，旧档仍按实际年龄，翻页不动存档", async () => {
  const s = at(52 * 12 + 11);
  s.proofChronicle = { entries: [{ fact: "pouch", month: 1, realm: 0 }] };
  s.adventure.step = "done";
  s.qiJourney.narrative.initiation.practice = "passed";
  const old = structuredClone(s);
  const game = shallowRef(s);
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(PeopleLedger, { game: game.value }),
  });
  app.mount(host);
  try {
    const panel = host.querySelector("details")!;
    panel.open = true;
    panel.dispatchEvent(new Event("toggle"));
    await nextTick();
    expect(host.textContent).toContain("与你同年 · 66岁");
    expect(host.textContent).toContain("父亲");
    host.querySelectorAll("button").item(2).click();
    await nextTick();
    expect(host.textContent).toContain("温蘅 · 雪线旧识");
    expect(s).toEqual(old);
    game.value = {
      ...s,
      month: firstRosterEnds,
      age: s.age + firstRosterEnds - s.month,
    };
    await nextTick();
    expect(host.textContent).toContain("药案已交掌药人");
    expect(row(game.value, "季衡")?.status).toContain("接灯");
  } finally {
    app.unmount();
  }
});

it("同一个修士的近讯界限按已确认的境界延长，过期不能凭空交谈或判死", () => {
  const s = migrateSave(ordinary);
  expect(companionPresent(s)).toBe(false);
  expect(socialConversation(s)).toEqual([]);
  expect(dispatch(s, { type: "background", id: "unknown-news" })).toBe(s);
  const known = dispatch(s, {
    type: "goldenStory",
    action: { kind: "companion" },
    id: "verify-letter",
  });
  expect(row(known, "苏婉宁")?.trace).toContain("金丹");
  known.foundationJourney.whereabouts = "home";
  known.foundationJourney.reunion = true;
  known.month = known.social.metMonth! + (500 - 24) * 12 - 1;
  expect(row(known, "苏婉宁")?.status).toContain("499岁");
  expect(socialConversation(known).join("")).toMatch(/好几双手|磨墨|后辈/);
  known.month++;
  expect(row(known, "苏婉宁")?.status).toBe("近讯未至");
  expect(socialConversation(known)).toEqual([]);
});

it("母亲的口信与守灯人的亲笔按重访时日区分。迟到时保留确切的代收期限", () => {
  const s = at(720);
  s.adventure.step = "done";
  s.journey.maps.sea = 3;
  s.nascentJourney.people = { postDeliveredAt: s.month };
  expect(familyDelivery(s)).toContain("旧笺");
  expect(keeperLetterScene(s).context).toContain("旧簿");
  expect(explorationClosure(s, "sea")?.body).not.toContain("母亲读");
  s.nascentJourney.people.luReply = "answered";
  expect(luPostCopy(s).speech).toContain("旧笺");
  s.adventure.mist.partner = "luchi";
  s.adventure.mist.stage = "home";
  s.adventure.mist.settled = true;
  s.month += 12;
  expect(luPostCopy(s).speech).toContain("旧笺");
  expect(row(s, "陆迟")?.status).toContain("末月");
  expect(luchiView(s).whereabouts).toContain("当值");
  s.month++;
  expect(row(s, "陆迟")?.status).toContain("接手");
  expect(luchiView(s).known).toContain("写信那年");
  expect(luchiView(s).whereabouts).toContain("旧址");
});

it("药庄按筑基实记交接，郁青交尺后不重新当值，会谷讲席有独立换班日", () => {
  const s = at(2399);
  s.adventure.road.met = true;
  s.adventure.road.map = true;
  s.adventure.road.surveyed = true;
  s.foundationJourney.sister = "reunited";
  s.nascentJourney.people = { sisterReunitedAt: 2375 };
  s.proofChronicle = {
    entries: [{ fact: "foundation", realm: 1, month: 1680 }],
  };
  s.foundationJourney.sides.estate.step = 2;
  s.conclave.introduced = true;
  expect(row(s, "许芦")?.trace).toContain("徒弟");
  expect(row(s, "郁青")?.status).toContain("交班");
  expect(row(s, "沈观微")?.status).toContain("会谷");
  s.month++;
  for (const name of ["郁青", "阙明棠", "许芦", "沈观微"])
    expect(row(s, name)?.status).toMatch(/交班|接手|接席/);
});

it("贺崇退场优先于旧战帖，阙行舟分果可续六十年", () => {
  const s = at(380 * 12);
  s.secretPact.trial = "complete";
  s.nascentJourney.people = { trail: "tracks" };
  s.nascentJourney.war = {
    origin: "thunder",
    at: s.month,
    claims: {},
    losses: {},
    feud: "slain",
  };
  expect(row(s, "贺崇")?.status).toContain("已陨");
  expect(row(s, "阙行舟")?.status).toBe("寿尽");
  s.nascentJourney.war.feud = "defeated";
  expect(row(s, "贺崇")?.status).toContain("封关");
  s.nascentJourney.valley.outcome = "shared";
  expect(row(s, "阙行舟")?.status).not.toBe("寿尽");
  s.month += 60 * 12;
  expect(row(s, "阙行舟")?.status).toBe("寿尽");
});

it("实走断桥失约后可查裴逐风留下的船样，巩砚交旗不会重开收徒", () => {
  const s = bridgeInvite();
  const late = until(s, s.month + 30);
  expect(row(late, "裴逐风")?.trace).toContain("迟了一步");
  expect(row({ ...late, month: 900 }, "巩砚")?.status).toContain("旗杆");
});

it("出关看近讯，名录先翻到来信人，郁家的线索随无名渡交班而变", async () => {
  const s = at(41 * 12);
  s.proofChronicle = { entries: [{ fact: "pouch", month: 1, realm: 0 }] };
  expect(retreatNews(s, 1)).toContainEqual({ person: "阿禾", text: expect.stringContaining("父亲已故") });
  s.realm = 1;
  s.adventure.road.met = true;
  s.foundationJourney.sister = "promised";
  s.foundationJourney.ferry = 4;
  const host = document.createElement("div");
  const app = createApp({ render: () => h(PeopleLedger, { game: s, recent: ["郁青"] }) });
  app.mount(host);
  try {
    const panel = host.querySelector("details")!;
    panel.open = true;
    panel.dispatchEvent(new Event("toggle"));
    await nextTick();
    expect(host.querySelector("article")?.textContent).toContain("无名渡侧院");
    expect(host.querySelector("[aria-pressed=true]")?.textContent).toContain("郁青");
    expect(row({ ...s, month: 120 * 12 }, "郁青")?.trace).toContain("守案药师");
  } finally {
    app.unmount();
  }
});

it("只在交班时收到渡尺近讯，旧图要有本人护车经历才可比对", () => {
  const s=createGame("柳同","wood",517,"sturdy","male");
  s.month=120*12;
  expect(retreatNews(s,12).some(r=>r.person==="郁青")).toBe(false);
  s.adventure.road.met=true;
  expect(retreatNews(s,12).find(r=>r.person==="郁青")?.text).toContain("渡尺");
  expect(keepsake(s,"郁青")).toBeUndefined();
  s.expedition.cleared=1;
  s.expedition.cargo="scattered";
  expect(keepsake({...s,month:s.month-1},"郁青")).toBeUndefined();
  expect(keepsake(s,"郁青")?.text).toContain("小药包");
  s.expedition.cargo="guarded";
  expect(keepsake(s,"郁青")?.text).toContain("拇指");
  s.month++;
  expect(retreatNews(s,1).some(r=>r.person==="郁青")).toBe(false);
});
