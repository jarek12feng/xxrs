import { beforeInsights } from "./before-atlas";
import { expect, test, beforeAll } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { view } from "../src/second-volume/rules";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { profiles } from "../src/relationships/people";
import { favorBlock } from "../src/economy/peers/contests";

function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, {
      type: "volume",
      id: "reply-" + step,
      action,
      step,
    });
    if (next === s || !validState(next)) throw Error("invalid: " + action);
    s = migrateSave(JSON.parse(JSON.stringify(next)))!;
  }
  return s;
}
function choices(s: State) {
  return s.high ? highView(s).list : view(s).list;
}
function card(s: State, k: string) {
  return profiles(s, choices(s)).find((x) => x.id === k)!;
}
let core: State,
  sky: State,
  pearl: State,
  keys: State,
  lastKey: State,
  letter: State,
  practice: State;

beforeAll(() => {
  let deferred: State | undefined;
  journey(
    "spring",
    31897,
    "give",
    (s, action) => {
      if (core) return;
      if (s.second!.scene === "heart" && action === "yes")
        deferred = act(s, "later");
      else if (deferred) deferred = act(deferred, action);
      if (deferred?.second?.scene === "core") core = deferred;
    },
    false,
    false,
    false,
    "late",
  );
  run(
    "spring",
    31897,
    "late",
    (s) => {
      const p = highView(s);
      if (p.v.scene === "truthSky" && !sky) sky = s;
      const ready = (id: string) =>
        p.list.some((a) => a.id === id && !a.blocked);
      if (ready("postTide") && !pearl) pearl = s;
      if (ready("heReply") && !letter) letter = s;
      if (ready("pairPractice") && ready("grow") && !practice) practice = s;
    },
    { promise: ["apart"] },
    (_, p) =>
      p.list.some((a) => a.id === "riverVow") ? "riverVow" : undefined,
  );
  run(
    "spring",
    31897,
    "friend",
    (s) => {
      if (s.high!.scene === "keys" && s.high!.marks.includes("keyWait")) {
        if (s.high!.power === 600 && !keys) keys = s;
        if (s.high!.power === 1200 && !lastKey) lastKey = s;
      }
    },
    { ridgeEnd: ["ask", "friend"], contract: ["no"] },
  );
}, 30000);

test("灯下补答与同道回信互斥，读回不会重邀", () => {
  expect(card(core, "su").reply.map((x) => x.id)).toContain("lampYes");
  const yes = act(core, "lampYes"),
    friend = act(core, "lampFriend");
  expect(yes.foundationJourney.bond).toBe("promised");
  expect(friend.social.answers.pledge).toBe("friends");
  for (const n of [yes, friend])
    expect(choices(n).some((a) => a.id.startsWith("lamp"))).toBe(false);
});
test("第四渡归来可结契、解约或各走一岸，不改月份和渡法", () => {
  const together = act(sky, "riverVow"),
    apart = act(sky, "riverWait"),
    end = act(sky, "riverPart");
  expect(together.high!.bond).toBe("su");
  expect(card(together, "su").title).toContain("道侣");
  expect(together.high!.marks).not.toContain("jointSky");
  expect(apart.social.bonded).toBe(true);
  expect(end.ties?.choice).toBe("release");
  for (const n of [together, apart, end]) {
    expect(n.month).toBe(sky.month);
    expect(choices(n).some((a) => a.id === "riverVow")).toBe(false);
  }
});
test("炉钥可以带过闭关，二次回应不能循环或双契", () => {
  for (const s of [keys, lastKey]) {
    expect(card(s, "qin").reply.map((x) => x.id)).toContain("returnKey");
    const back = act(s, "returnKey");
    expect(choices(back).some((a) => a.id === "no")).toBe(false);
    const married = act(back, "marry"),
      friend = act(back, "knifeFriend");
    expect(married.high!.bond).toBe("qin");
    expect(friend.high!.marks).toContain("qinFriend");
    expect(choices(friend).some((a) => a.id === "returnKey")).toBe(false);
  }
});
test("改期要付钱，只准一次，过期不能补签", () => {
  const later = act(pearl, "postTide");
  expect(later.stones).toBe(pearl.stones - 1200);
  expect(later.high!.diveBy).toBe(pearl.high!.diveBy! + 6);
  expect(choices(later).some((a) => a.id === "postTide")).toBe(false);
  const expiry = structuredClone(pearl);
  expiry.high!.diveBy = expiry.month - 1;
  expect(choices(expiry).some((a) => a.id === "postTide")).toBe(false);
  const near = structuredClone(pearl);
  near.high!.diveBy = near.month + 23;
  expect(choices(near).find((x) => x.id === "inherit")?.hint).toContain(
    "将误归潮之约",
  );
});
test("剑帖可退，共修到出关才结算，两者都不反复刷取", () => {
  const accept = act(letter, "heReply"),
    pass = act(letter, "hePass");
  expect(accept.high!.focus).toBe(letter.high!.focus + 1);
  expect(pass.high!.focus).toBe(letter.high!.focus);
  expect(card(pass, "he").reply.some((x) => x.id === "heReply")).toBe(false);
  const pair = act(practice, "pairPractice"),
    alone = act(practice, "soloPractice");
  expect(pair.high!.focus).toBe(practice.high!.focus);
  const joined = act(pair, "grow"),
    solo = act(alone, "grow");
  expect(joined.month).toBe(solo.month);
  expect(joined.high!.focus).toBe(Math.min(4, solo.high!.focus + 1));
  expect(joined.high!.marks).toContain("returnTea");
  expect(joined.qiJourney.volume!.last).toContain("茶盏");
  expect(card(joined, "su").reply.some((x) => x.id === "pairPractice")).toBe(
    false,
  );
});
test("人情按伤期、财力和阵盘判定，实付后不能再请", () => {
  const s = structuredClone(letter),
    h = s.estate!.peers!.people.he!;
  h.relation = 2;
  h.wound = s.month + 1;
  expect(favorBlock(s, "he")).toBe("尚在养伤");
  h.wound = 0;
  h.upper = 0;
  expect(favorBlock(s, "he")).toContain("上品");
  h.upper = 1;
  s.high!.focus = 3;
  expect(favorBlock(s, "he")).toContain("阵盘");
  s.high!.focus = 0;
  expect(card(s, "he").reply.some((a) => a.id === "favor-he")).toBe(true);
  const next = act(s, "favor-he");
  expect(next.high!.focus).toBe(2);
  expect(next.estate!.peers!.people.he!.upper).toBe(0);
  expect(favorBlock(next, "he")).toBe("旧帖已清");
});
test("旧档不代答，拒收伪造婚契和跨版本回信", () => {
  const old = structuredClone(sky);
  Reflect.deleteProperty(old.qiJourney.volume!, "house");
  for(const route of Object.values(old.high!.routes ?? {})) delete route!.race;
  const restored = migrateSave({ ...beforeInsights(old), version: 188 })!;
  expect(card(restored, "su").reply.some((x) => x.id === "riverVow")).toBe(
    true,
  );
  const forged = structuredClone(sky);
  forged.high!.marks.push("sharedFire");
  expect(validState(forged)).toBe(false);
  old.high!.marks.push("separateShores");
  expect(() => migrateSave({ ...beforeInsights(old), version: 188 })).toThrow();
});

test("婚契不抹掉争宝的经过，助阵与共修彼此独立", () => {
  const married = act(keys, "returnKey", "marry");
  const peers = married.estate!.peers!;
  const qin = peers.people.qin!;
  qin.relation = -1;
  peers.deals.fire = {
    rival: "qin",
    way: "won",
    month: married.month,
    price: 0,
    partner: "",
  };
  const c = card(married, "qin");
  expect(c.title).toContain("道侣");
  expect(c.news).toContain("天炉紫焰那一场");
  expect(c.reply.some((a) => a.id === "favor-qin")).toBe(false);
  qin.relation = 1;
  expect(card(married, "qin").news).not.toContain("交情尚浅");
});

test("错过雷网或寿尽时，不再出现逾期的回炉、合契与共修", () => {
  const late = structuredClone(lastKey);
  late.month = late.high!.thunderBy! + 1;
  expect(choices(late).some((a) => a.id === "returnKey")).toBe(false);
  const after = act(keys, "returnKey");
  after.month = 12 * 954;
  expect(choices(after).some((a) => a.id === "marry")).toBe(false);
  expect(choices(after).some((a) => a.id === "closeForge")).toBe(true);
  const lost = structuredClone(practice);
  lost.month = (lost.social.metMonth ?? 0) + 12000;
  expect(choices(lost).some((a) => a.id === "pairPractice")).toBe(false);
  const absent = structuredClone(sky);
  absent.month = lost.month;
  expect(choices(absent).some((a) => a.id === "riverVow")).toBe(false);
});
test("同一次闭关跨过两份约期，两个风险都显示", () => {
  const both = structuredClone(pearl);
  both.estate!.due = both.high!.diveBy = both.month + 12;
  const hint = choices(both).find((a) => a.id === "inherit")!.hint;
  expect(hint).toContain("将误归潮之约");
  expect(hint).toContain("将误听雪炉期");
});
