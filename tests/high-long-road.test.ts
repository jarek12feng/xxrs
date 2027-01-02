import { toDecision } from "./walk-old-places";
import { beforeAtlas } from "./before-atlas";
import { beforeAll, it, expect } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { solutions } from "../docs/verification/paths-1229/solve";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { counter } from "../docs/verification/counter";
import { highView } from "../src/high-realms/rules";
import { skySites, secretAt } from "../src/nascent-journey/sky-road";
const at: Record<string, State> = {};
const actions = (s: State) =>
  highView(s)
    .list.filter((a) => !a.blocked)
    .map((a) => a.id);
function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, { type: "volume", step, id: "long-" + step, action });
    if (n === s || !validState(n))
      throw Error(
        [
          action,
          s.high!.scene,
          s.high!.trip?.place,
          actions(s),
          n === s ? "blocked" : "invalid",
        ].join("/"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(n)));
  }
  return s;
}
function solve(s: State) {
  const d = s.high!.drafts!.at(-1)!;
  s = act(s, ...solutions(d)[0]!.map((n) => "set" + n));
  if (highView(s).list.find((a) => a.id === "verify")?.blocked)
    s = act(s, "fund");
  return act(s, "verify");
}
function win(s: State, id: string) {
  let n = act(s, ...Array(4 - s.high!.focus).fill("focus"), id);
  if (id === "threshold") {
    expect(highView(n).frame.tell).toContain("拂袖断阶将至");
    n = act(n, "auto");
    expect(n.high!.duel!.effect).toBe("discern");
    expect(n.qiJourney.volume!.last).toContain("拂袖断阶·蓄势卸力");
  }
  while (n.high!.duel) n = act(n, counter(highView(n).list));
  return n;
}
const fund = (s: State) =>
  act(s, ...Array(s.realm === 3 ? 5 : 1).fill("work36"));
beforeAll(() => {
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      if (!s.high!.duel) at[s.high!.scene] ??= s;
    },
    {
      ford: ["sail"],
      oldBlade: ["leaveSword"],
      separateTide: ["ownWay"],
      stele: ["readWithSu", "work4"],
    },
  );
  run(
    "blade",
    3571,
    "friend",
    (s) => {
      if (s.high!.scene === "gate") at.lead ??= s;
    },
    {
      ford: ["sail"],
      oldBlade: ["leaveSword"],
      separateTide: ["ownWay"],
      stele: ["readWithSu", "work4"],
      windLetter: ["giveBladeStone"],
    },
    // Win the marrow before offering the stone. If 照晚 takes the marrow
    // she no longer needs the stone and the gift never becomes available.
    (s, page) =>
      !s.high!.duel && !s.high!.focus && page.list.some((a) => a.id === "marrow")
        ? page.list.some((a) => a.id === "focus" && !a.blocked)
          ? "focus"
          : "work4"
        : undefined,
  );
});
it("第四舟红缆、赔罪书与药签分别记账，听钟后不再争独传", () => {
  let s = act(fund(at.bell!), "listen", "cord");
  s = win(s, "bell");
  expect(s.high!.marks).toContain("echoArt");
  while (s.high!.scene === "bed") {
    if (s.high!.duel) s = act(s, counter(highView(s).list));
    else s = act(s, actions(s)[0]!);
  }
  expect(actions(s)).not.toContain("he");
  s = act(
    s,
    "hearHe",
    "snow",
    "followHeavy",
    "seekFang",
    "leave",
    "enter",
    "deliver",
  );
  expect(highView(s).frame.story).toContain("红绳");
  const n = act(s, "signPact");
  expect(n.stones - s.stones).toBe(3600);
  expect(n.high!.marks).toEqual(
    expect.arrayContaining(["paidLetter", "drugPact"]),
  );
  const a = win(fund(n), "pool");
  expect(actions(a)).toContain("divide");
  const kept = act(a, "divide");
  expect(actions(kept)).not.toContain("divide");
  expect(act(a, "breakPact", "withdraw").high!.marks).not.toContain(
    "drugStolen",
  );
});
it("只取一地即可合念，战帖不冻结世界月份", () => {
  let s = act(
    at.tea!,
    "early",
    "forgeLand",
    "co",
    "toNorth",
    "pass",
    "join",
    "grow",
    "recall",
  );
  expect(s.high!.power).toBe(600);
  expect(s.high!.marks).not.toContain("spring");
  s = act(at.tea!, "early", ...Array(38).fill("work4"), "stele");
  expect(actions(s)).not.toContain("atlas");
  expect(actions(s)).toContain("trace");
});
it("杀师后保全三峰也能托付阵旗，废功则拒绝", () => {
  for (const verdict of ["judge", "strip"]) {
    let mission = "",
      saved: State | undefined;
    const options: Record<string, string[]> = {
      emerge: ["apprentice", "work4"],
      disciple: ["kill"],
      reckoning: ["refuse"],
      verdict: [verdict],
      keys: ["requestFord", "domain", "marrow", "grow"],
      note: ["requestFord", "grow"],
      gate: ["requestFord", "knock"],
    };
    const r = run(
      "blade",
      56231,
      "friend",
      (s, id) => {
        if (id === "apprentice")
          options.emerge = ["lesson", "sponsor", "split"];
        if (id === "requestFord") saved = s;
        mission = s.high!.lives?.student?.mission ?? "";
      },
      options,
    );
    expect(saved?.high?.marks).toContain("heDead");
    expect(mission === "refused").toBe(verdict === "strip");
    expect(r.end).toBe("ascend");
  }
});
it("旧档不为北台添一笔三峰废功，拒绝互斥经历", () => {
  const s = structuredClone(at.assembly!);
  delete s.estate;
  const old = migrateSave({ ...beforeAtlas(s), version: 174 });
  expect(old.high!.marks).toEqual(s.high!.marks);
  const b = structuredClone(at.verdict!);
  const v = b.high!;
  delete v.council;
  delete v.opening;
  delete v.bladeTrial;
  v.marks = v.marks.filter(
    (m) =>
      ![
        "suOriginal",
        "sharedStars",
        "northDone",
        "helpedQin",
        "snowTrail",
        "heardTrial",
        "paidLetter",
      ].includes(m),
  );
  v.marks.push("heDead", "scar");
  delete b.estate;
  const n = migrateSave({ ...beforeAtlas(b), version: 174 });
  expect(n.high!.marks).not.toContain("scar");
  n.high!.marks.push("carved", "cable");
  expect(validState(n)).toBe(false);
});
it("按潮期解阵、穿过鳞蛟、取髓半年炼化且不能重复", () => {
  let s = solve(act(fund(at.seals!), "paths", "visit-undercurrent", "study"));
  if (actions(s).includes("awaitTide")) s = act(s, "awaitTide");
  s = win(
    act(s, actions(s).includes("sound") ? "sound" : "cutIn"),
    "jadeGuard",
  );
  expect(s.spirit.jade).toBe("found");
  const n = act(s, "absorb");
  expect(n.month - s.month).toBe(6);
  expect(n.spirit.jade).toBe("refined");
  expect(actions(act(n, "paths"))).not.toContain("visit-undercurrent");
});
it.each(skySites)("天外 %s 循迹解印后仍须过本地险境", (k) => {
  const site = secretAt(k);
  let s = solve(
    act(
      fund(at.gate!),
      "paths",
      "visit-" + k,
      ...site.path.map((i) => "sign" + i),
      "study",
    ),
  );
  if (k !== "hangingStone") {
    expect(s.high!.marks).not.toContain("sky-" + k);
    const id = actions(s)[0]!;
    if (k === "headwater") s = act(s, id);
    else {
      const ret = act(s, id, "withdraw", "back", "paths", "visit-" + k);
      expect(actions(ret)).toContain(id);
      s = win(ret, id);
    }
  }
  expect(s.high!.marks).toContain("sky-" + k);
});
function infiltrate(s: State, key: string) {
  const p = act(s, "recover-" + key);
  expect(actions(p)).toContain("study");
  const q = solve(act(p, "study"));
  const [x, y] = highView(q)
    .frame.story.match(/下回各在(\d+)、(\d+)月/)!
    .slice(1)
    .map(Number);
  const [a, d] = (
    {
      furnace: [3, 5],
      valley: [4, 5],
      steles: [3, 7],
      trialBank: [5, 6],
      gate: [4, 7],
    } as Record<string, [number, number]>
  )[key]!;
  const candidates = highView(q).list.filter((m) => m.id.startsWith("slip"));
  const valid = candidates.filter(
    (m) => (m.months - x!) % a === 0 && (m.months - y!) % d === 0,
  );
  expect(valid).toHaveLength(1);
  const miss = act(q, candidates.find((m) => m !== valid[0])!.id);
  expect(miss.injury).toBe(q.injury + 1);
  expect(actions(miss)).toContain("recover-" + key);
  const withdraw = act(q, "seize-" + key, "withdraw");
  expect(actions(withdraw)).toContain("recover-" + key);
  return act(q, valid[0]!.id);
}
it("旧地所学能打开夺宝行动，交付后不能重复取宝", () => {
  let s = fund(at.gate!);
  for (const [lesson, site, treasure] of [
    ["shed", "valley", "vein"],
    ["lamp", "gate", "sharp"],
    ["snow", "steles", "atlas"],
    ["ruler", "trialBank", "thunder"],
  ] as const) {
    const b = structuredClone(s);
    const v = b.high!;
    delete v.council;
    v.marks = v.marks.filter(
      (k) =>
        ![
          treasure,
          "suOriginal",
          "gaveStone",
          "medicineFruit",
          "share",
          "settledPage",
          "leasedSpring",
          "qinThunder",
          "firstSu",
        ].includes(k),
    );
    if (site === "trialBank" && !v.marks.includes("scarLight"))
      v.marks.push("scarLight");
    expect(actions(b)).not.toContain("recover-" + site);
    const z = act(b, "paths", "visit-" + lesson, "inspect", "measure");
    s = solve(act(z, "try" + z.high!.trip!.side, "study"));
    s = infiltrate(s, site);
    expect(s.high!.marks).toContain(treasure);
    expect(actions(s)).not.toContain("recover-" + site);
  }
});
it("回星墟救出两面星盘才有侧盘可用，天炉让火不重领", () => {
  const b = fund(at.lead!);
  delete b.qiJourney.volume!.mantra;
  const v = b.high!;
  delete v.council;
  v.marks = v.marks.filter((m) => !["iron", "flame", "splitFire"].includes(m));
  const half = win(solve(act(b, "paths", "visit-starRuins", "study")), "disk");
  expect(actions(act(half, "takeDisk"))).not.toContain("recover-furnace");
  let twin = act(half, "twin", "auto", "auto");
  for (const roll of [0, 1, 2]) {
    const hidden = structuredClone(twin);
    hidden.high!.duel!.roll = roll;
    const p = highView(hidden);
    expect(p.frame.tell).toMatch(/侧盘脱轴.*气机未明/);
    expect(p.list.find((a) => a.id === "auto")?.advice).toBeFalsy();
    const settled = act(hidden, "auto");
    expect(settled.high!.duel!.effect).toBe("strike");
    expect(settled.qiJourney.volume!.last).toContain("侧盘脱轴·化去余劲");
  }
  while (twin.high!.duel) twin = act(twin, "auto");
  expect(twin.high!.marks).toContain("twinPlate");
  const n = infiltrate(twin, "furnace");
  expect(n.high!.marks).toContain("oldCrystal");
  expect(actions(n)).not.toContain("recover-furnace");
});
it("失去双盘不可潜入冰窑，未得神石也不能凭空送照晚先行", () => {
  const b = fund(at.gate!);
  expect(actions(b)).not.toContain("lead");
  delete b.high!.council;
  delete b.qiJourney.volume!.mantra;
  b.high!.marks = b.high!.marks.filter(
    (m) => !["iron", "flame", "splitFire"].includes(m),
  );
  const half = win(solve(act(b, "paths", "visit-starRuins", "study")), "disk");
  let lost = act(half, "twin");
  while (lost.high!.duel) lost = act(lost, "guard");
  expect(lost.high!.marks).toContain("lostPlate");
  expect(actions(lost)).not.toContain("recover-furnace");
});
it("归潮拓本可提前寻髓，不授予沉钟进度", () => {
  const b = act(
    win(
      solve(act(fund(at.assembly!), "paths", "visit-palace", "study")),
      "frost",
    ),
    "returnPage",
  );
  let n = solve(act(fund(b), "paths", "visit-undercurrent", "study"));
  if (actions(n).includes("awaitTide")) n = act(n, "awaitTide");
  n = win(act(n, "cutIn"), "jadeGuard");
  expect(act(n, "absorb").spirit.jade).toBe("refined");
  expect(n.conclave.depth).toBe(b.conclave.depth);
});
it("同渡之约仍需各自过关，两人各有成败", () => {
  const r = run("breath", 63211, "friend", undefined, {
    ford: ["sail"],
    oldBlade: ["leaveSword"],
    stele: ["readWithSu", "work4"],
    separateTide: ["ownWay"],
    forgeHome: ["moveForge", "work4"],
    keys: ["grow", "share", "seekSecond", "marrow"],
    gate: ["pairGate", "knock", "work4"],
    lightning: ["temperTogether", "forge"],
  });
  expect(r.marks).toContain("qinShared");
  expect(r.marks).toContain("qinCross");
  const other = run("blade", 1937, "fair", undefined, {
    truthSky: ["jointSky", "work4"],
    otherGate: ["waitYears"],
  });
  expect(other.marks).toContain("loneStep");
  expect(other.marks).not.toContain("suCross");
  expect(other.end).toBe("ascend");
});
it("开禁按月份易手，买方实付，闭关和按月等候结果相同", () => {
  const s = act(at.tea!, "early", ...Array(16).fill("work4"));
  const owner = s.high!.council!.seats.furnace!;
  expect(owner.sales).toBe(0);
  const bulk = act(s, ...Array(9).fill("work4"));
  const monthly = act(s, ...Array(36).fill("work1"));
  const c = bulk.high!.council!,
    t = c.seats.furnace!;
  expect(c).toEqual(monthly.high!.council);
  expect(t.sales).toBe(1);
  expect(t.owner).not.toBe(owner.owner);
  expect(t.price).toBeGreaterThan(owner.price);
  expect(c.cash.reduce((a, b) => a + b, 0)).toBe(
    s.high!.council!.cash.reduce((a, b) => a + b, 0) +
      36 * (510 + 580 + 650) -
      (c.seats.valley ? 20000 : 0),
  );
  const expired = act(bulk, "forgeLand", "trace", "council");
  const buy = act(expired, "buySeat");
  expect(buy.high!.marks).toContain("iron");
  expect(
    buy.high!.council!.cash[t.owner]! - expired.high!.council!.cash[t.owner]!,
  ).toBe(expired.stones - buy.stones);
  expect(actions(act(buy, "council"))).not.toContain("buySeat");
});
it("借印只付一次，拒绝后另一宗须出资移阵，退让不交出本命宝物", () => {
  // 这条行程尚有未答复的借印帖。另一条长关后，宗门已自行议妥。
  let entry!: State;
  run(
    "blade",
    1937,
    "friend",
    (s) => {
      if (s.high!.scene === "gate") entry ??= s;
    },
    {
      ford: ["sail"],
      oldBlade: ["leaveSword"],
      separateTide: ["ownWay"],
      stele: ["readWithSu", "work4"],
    },
  );
  const s = act(fund(entry), "council"),
    v = s.high!,
    k = v.council!.visit!;
  expect(actions(s)).toContain("allow");
  const loan = act(s, "allow");
  expect(loan.stones - s.stones).toBe(16000);
  expect(actions(loan)).not.toContain("allow");
  const out = act(s, "deny", "fold");
  const claimant = out.high!.council!.dispute!.claimant;
  const before = act(out, "work4", "work4", "work1", "work1", "work1");
  expect(actions(before)).not.toContain("pressGate");
  const blocked = act(before, "work1");
  expect(actions(blocked)).toContain("pressGate");
  expect(blocked.high!.council!.cash[claimant]).toBe(
    before.high!.council!.cash[claimant]! + [510, 580, 650][claimant]! - 32000,
  );
  const after = act(blocked, "pressGate", "withdraw", "letPass");
  expect(after.month).toBe(blocked.month + 6);
  expect(after.high!.council!.seats[k]!.owner).toBe(3);
  expect(actions(after)).not.toContain("pressGate");
});
it("从旧档继续才开会帖，不补造早年竞买、渡劫与门下传承", () => {
  const previous = structuredClone(at.keys!);
  delete previous.high!.council;
  previous.high!.marks = previous.high!.marks.filter((m) => m !== "suOriginal");
  delete previous.estate;
  const old = migrateSave({ ...beforeAtlas(previous), version: 175 });
  expect(old.high!.council).toBeUndefined();
  const next = act(old, "work1");
  expect(next.high!.council).toBeTruthy();
  expect(
    Object.values(next.high!.council!.seats).every(
      (t) => t.sales === 0 && t.at === next.month,
    ),
  ).toBe(true);
  next.high!.council!.cash[0] = -1;
  expect(validState(next)).toBe(false);
});
it("照晚先行按关应战，逐合观看中途重读一致；接应不跳过其余关", () => {
  expect(at.lead!.high!.marks).toContain("bladePlan");
  const start = act(fund(at.lead!), "lead");
  expect(start.high!.marks).not.toContain("qinLed");
  expect(start.high!.passage?.mode).toBe("first");
  const turn = act(start, "watchTurn");
  expect(turn.high!.passage!.turn).toBe(1);
  expect(turn.high!.funds.qin).toBe(start.high!.funds.qin);
  const fast = act(start, "watchGate"),
    slow = act(turn, "watchGate");
  expect(slow.high).toEqual(fast.high);
  expect(slow.month).toBe(start.month);
  expect(slow.high!.marks).not.toContain("qinLed");
  const fail = structuredClone(start);
  fail.high!.passage!.step = 3;
  expect(validState(fail)).toBe(false);
});
it("最后一张帖可选择补写，留白也能归一", () => {
  const n = ["pour", "salute", "nextYear", "homeLetter", "renewVow"].reduce((s,id)=>toDecision(act(s,id)),toDecision(at.oldFerry!));
  expect(actions(n)).toContain("writeBack");
  const given = act(n, "writeBack");
  expect(actions(given)).not.toContain("leaveSpace");
  expect(act(toDecision(given), "sign").high!.power).toBe(2400);
  expect(act(toDecision(act(n, "leaveSpace")), "sign").high!.marks).toContain("quietChild");
});
it("同一炉的推演要靠她的积蓄，观劫不能反复用灯，胜报不催重试", () => {
  const rich = fund(at.lead!);
  const poor = structuredClone(rich);
  poor.high!.funds.qin = 24000;
  const a = act(rich, "lead"),
    b = act(poor, "lead");
  expect(a.high!.passage!.training).toBeGreaterThan(b.high!.passage!.training);
  expect(b.high!.funds.qin).toBe(0);
  expect(b.stones).toBe(poor.stones);
  const n = act(a, "lendLamp");
  expect(actions(n)).not.toContain("lendLamp");
  const step = act(n, "watchGate");
  expect(step.qiJourney.volume!.last).not.toContain("整备后再试");
  expect(actions(step)).not.toContain("lendLamp");
});
it("婉宁先渡也要拿神石、出阵资、过三关，失败不伪造飞升", () => {
  let start: State | undefined;
  run(
    "spring",
    46793,
    "fair",
    (s) => {
      if (s.high!.scene === "gate" && !start) start = s;
    },
    { truthSky: ["publish"] },
  );
  const s = structuredClone(start!);
  const v = s.high!;
  if (!v.marks.includes("sharp")) {
    v.marks = v.marks.filter((m) => m !== "gaveStone");
    v.marks.push("sharp");
    delete v.council;
  }
  const open = act(s, "suFirst");
  expect(open.high!.passage!.wife).toBe("su");
  expect(open.high!.marks).not.toContain("sharp");
  expect(open.high!.funds.su).toBeLessThan(v.funds.su);
  let n = open;
  for (let i = 0; i < 3 && n.high!.scene === "crossing"; i++) {
    expect(n.high!.marks).not.toContain("firstSu");
    n = act(n, "watchGate");
  }
  if (n.high!.scene === "otherGate") {
    n = act(n, "waitYears");
    expect(n.high!.marks).toContain("suStayed");
    expect(n.high!.marks).not.toContain("firstSu");
  } else expect(n.high!.marks).toContain("firstSu");
  expect(n.high!.scene).toBe("gate");
  expect(actions(n)).not.toContain("suFirst");
});
