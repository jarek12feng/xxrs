import { beforeAtlas } from "./before-atlas";
import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { solutions } from "../docs/verification/paths-1229/solve";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";

const at: Record<string, State> = {};
const actions = (s: State) =>
  highView(s)
    .list.filter((a) => !a.blocked)
    .map((a) => a.id);
function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, { type: "volume", step, id: "road-" + step, action });
    if (n === s || !validState(n))
      throw Error(
        [
          s.high!.scene,
          action,
          n === s ? "blocked" : "invalid",
          actions(s),
        ].join("/"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(n)))!;
  }
  return s;
}
function solve(s: State) {
  const d = s.high!.drafts!.at(-1)!;
  const steps = solutions(d)[0]!.map((i) => "set" + i);
  s = act(s, ...steps);
  if (!actions(s).includes("verify")) s = act(s, "fund");
  return act(s, "verify");
}
beforeAll(() => {
  const r = run(
    "breath",
    64223,
    "friend",
    (s, id) => {
      const v = s.high!;
      if (v.duel) {
        if (!actions(s).includes(id)) throw Error(id);
        return;
      }
      if (id === "council") throw Error(id);
      if (v.trip || id === "paths") return;
      at[v.scene] ??= s;
      if (v.scene === "keys" && v.power === 1200) at.net = s;
    },
    {
      peaks: ["cut"],
      ridgeEnd: ["friend", "bye"],
      petition: ["silence", "deny"],
      one: ["grow", "visitHome", "renewVow", "foldPaper", "sign"],
      lands: ["forgeLand", "stele", "join", "resume", "valley"],
      stele: ["raceMap", "shadowMap", "trace"],
      separateTide: ["ownWay"],
      oldBlade: ["pullFlag"],
    },
  );
  expect(r.end).toBe("ascend");
  expect(r.bond).toBe("none");
  expect(r.marks).toEqual(
    expect.arrayContaining(["shame", "oldFeud", "fordRule", "walkedHome"]),
  );
  for (const place of ["oldHome","oldFerry","oldCourt","oldHall","oldRoad"])
    expect(at[place]?.high?.power).toBe(2399);
}, 30000);
it("不点游历，既可校侧尺，也可以舍下铜尺；两条路都到诸宗会", () => {
  let s = act(at.ford, "follow-ruler", "inspect", "measure");
  s = act(s, "try" + s.high!.trip!.side, "study");
  s = solve(s);
  expect(s.high!.marks).toContain("lesson-ruler");
  expect(act(s, "sail").high!.scene).toBe("witness");
  const skipped = act(at.ford, "sail");
  expect(skipped.high!.marks).not.toContain("fordRule");
  expect(skipped.high!.marks).not.toContain("lesson-ruler");
});
it("网底的雷髓要先破印；收念保留旧印，按潮期潜入后不能再夺", () => {
  let s = act(at.net, "underNet");
  expect(actions(s)).not.toContain("seize-trialBank");
  s = solve(act(s, "study"));
  const line = highView(s).frame.story.match(/各在(\d+)、(\d+)月后/)!;
  const choice = actions(s).find(
    (id) =>
      id.startsWith("slip") &&
      (+id.slice(4) - Number(line[1])) % 5 === 0 &&
      (+id.slice(4) - Number(line[2])) % 6 === 0,
  )!;
  expect(choice).toBeTruthy();
  const left = act(s, "back");
  expect(left.high!.marks).not.toContain("thunder");
  expect(actions(left)).toContain("recover-trialBank");
  const got = act(s, choice);
  expect(got.qiJourney.volume!.last).toContain("古渡的尺痕逆行三步");
  const measured = structuredClone(s);
  measured.high!.marks = measured.high!.marks.flatMap((m) =>
    m === "fordRule" ? ["unsealed-ruler", "lesson-ruler"] : [m],
  );
  expect(validState(measured)).toBe(true);
  expect(act(measured, choice).qiJourney.volume!.last).toContain("两岸的刻痕");
  expect(got.high!.marks).toContain("oldBolt");
  expect(actions(got)).not.toContain("recover-trialBank");
  expect(actions(got)).not.toContain("marrow");
  expect(act(got, "leaveNet").high!.scene).toBe("fourth");
});
it("对门外的印不答也有代价，借印只收一次押金", () => {
  const a = act(at.petition, "allow"),
    b = act(at.petition, "silence");
  expect(a.stones - at.petition.stones).toBe(16000);
  expect(actions(a)).not.toContain("allow");
  expect(b.high!.council!.dispute?.ignored).toBe(true);
  expect(at.gate.high!.council!.dispute?.moved).toBeTruthy();
  expect(actions(at.gate)).toContain("pressGate");
  const arch = at.summit;
  const old = highView(arch).list.find((x) => x.id === "stone")!.foe!;
  const paid = act(arch, "work36", "settlePost");
  expect(
    highView(paid).list.find((x) => x.id === "stone")!.foe!.hp,
  ).toBeLessThan(old.hp);
  expect(actions(paid)).not.toContain("settlePost");
});
it("碑阴只拓副本，不能给原图立第二道守契", () => {
  const b = act(at.stele, "work12", "work12");
  expect(b.high!.marks).toContain("suOriginal");
  const c = act(b, "readWithSu");
  expect(c.high!.marks).toEqual(
    expect.arrayContaining(["sharedStars", "atlas", "suOriginal"]),
  );
  expect(c.high!.funds.su - b.high!.funds.su).toBe(b.stones - c.stones);
  expect(c.high!.council!.seats.steles).toBeUndefined();
  expect(actions(c)).not.toContain("stele");
});
it("同道亲观和各走各路，苏婉宁的阵石与自渡战果相同，不能叫夫君", () => {
  const b = at.separateTide;
  const alone = act(b, "ownWay");
  let watch = act(b, "seeTide");
  expect(highView(watch).frame.story).not.toContain("夫君");
  for (let i = 0; i < 4 && watch.high!.passage; i++)
    watch = act(
      watch,
      watch.high!.scene === "otherGate" ? "waitYears" : "watchGate",
    );
  expect(watch.high!.marks).toEqual(alone.high!.marks);
  expect(watch.high!.funds.su).toBe(alone.high!.funds.su);
  expect(watch.high!.funds.su).toBeLessThan(b.high!.funds.su);
  expect(watch.high!.scene).toBe("gate");
});
it("旧档不补上古渡经历，伪造提前渡劫或旧版新经历拒绝读入", () => {
  const previous = { ...beforeAtlas(at.assembly), version: 176 };
  delete previous.estate;
  expect(migrateSave(previous)!.high!.marks).toEqual(at.assembly.high!.marks);
  expect(() => migrateSave({ ...beforeAtlas(at.petition), version: 176 })).toThrow();
  const bad = structuredClone(at.net);
  bad.high!.marks.push("suAhead");
  expect(validState(bad)).toBe(false);
});
it("旧约按实情兑现，已经在石涧合鞘的刀不再讨第二次", () => {
  const b = structuredClone(at.oldBlade);
  const f = b.qiJourney.volume!.flags;
  f.forgiven = true;
  delete f.duanDead;
  delete f.duanPaid;
  delete f.due;
  delete f.betray;
  delete b.second!.flags.duanClosed;
  expect(actions(b)).toContain("callKnife");
  b.second!.flags.duanClosed = true;
  expect(actions(b)).not.toContain("callKnife");
  f.cut = true;
  delete f.luPaid;
  expect(actions(b)).not.toContain("callFord");
});
it("守信归卷与公开阵纹的去向不同，封经不泄露收针法", () => {
  let base: State | undefined;
  run(
    "blade",
    7553,
    "friend",
    (s) => {
      if (s.high!.scene === "verdict") base ??= s;
    },
    { oldBlade: ["callKnife", "handSword"], stele: ["readWithSu", "work4"] },
  );
  const sealed = act(base!, "sealTestimony"),
    posted = act(base!, "hearing");
  expect(sealed.high!.marks).not.toContain("sharedDraft");
  expect(posted.high!.marks).toContain("sharedDraft");
  expect(sealed.high!.council!.expelled).toBe(true);
  expect(actions(sealed)).not.toContain("hearing");
  expect(actions(posted)).not.toContain("sealTestimony");
});

it("古渡认尺才可落款，公图借流争席和护舟，私图另开三月水路", () => {
  let s = act(at.ford, "follow-ruler", "inspect", "measure");
  s = solve(act(s, "try" + s.high!.trip!.side, "study"));
  expect(actions(at.ford)).not.toContain("shareSounding");
  const share = act(s, "shareSounding"),
    keep = act(s, "sail");
  expect(share.high!.marks).toContain("fordShared");
  expect(keep.high!.marks).toContain("fordKept");
  expect(share.outerSea.pact).toBe(at.ford.outerSea.pact);
  expect(actions(share)).not.toContain("shareSounding");
  expect(
    validState({
      ...share,
      high: { ...share.high!, marks: [...share.high!.marks, "fordKept"] },
    }),
  ).toBe(false);
  expect(() => migrateSave({ ...beforeAtlas(keep), version: 180 })).toThrow();
  const shared = act(share, "watch", "refuse"),
    solo = act(keep, "watch", "refuse");
  expect(highView(shared).frame.story).toContain("台下的约");
  expect(actions(shared)).not.toContain("slipCurrent");
  const fast = act(solo, "slipCurrent");
  expect(fast.month - solo.month).toBe(3);
  expect(fast.high!.marks).toContain("spare");
  expect(highView(fast).frame.story).not.toContain("分开两道火索");
  const boat = act(shared, "wait");
  expect(boat.month - shared.month).toBe(18);
  expect(highView(boat).frame.story).toContain("分开两道火索");
  expect(highView(at.champion).frame.story).toContain("古渡第三痕");
  const enemy = act(shared, "contest", "guard");
  expect(enemy.qiJourney.volume!.last).toContain("第三痕");
  const defense = act(boat, "ambush", "guard");
  expect(defense.qiJourney.volume!.last).toContain("古渡公图");
});

it("古渡读水印后仍能续寻，送信和归灯各自只结一次",()=>{
  const s=act(at.assembly,"paths","visit-letter","readLetter");
  expect(s.journey.maps.sea).toBe(0);
  const entered=act(s,"paths","visit-letter","findLu","prints","lift","leaveTrail");
  expect(entered.high!.trip).toBeUndefined();
  const beacon=act(migrateSave(entered),"paths","visit-letter","findLu","toRidge","ridge","align","chartSea","castOff","beacon");
  const end=act(migrateSave(beacon),"deliver","backInk","gardenTrail","leaf","holdLine","relight");
  expect(end.journey.maps.sea).toBe(3);
  expect(end.high!.trip).toBeUndefined();
  expect(actions(act(end,"paths"))).not.toContain("visit-letter");
});
it("药庐可翻旧帖、奉茶，失救则只能拈香，古渡可对照印位",()=>{
  const book=act(at.needle,"unfold");
  expect(actions(book)).not.toContain("unfold");
  const choice=act(book,"look");
  expect(actions(choice)).toContain("stay");
  const ash=at.ash;
  const offer=ash.high!.marks.includes("wen")?"pourWen":"incenseWen";
  const served=act(ash,offer);
  expect(actions(served)).not.toContain(offer);
  const sea=act(served,"trace","compareWrit");
  expect(sea.second!.flags.readWrit).toBe(true);
  expect(actions(sea)).not.toContain("compareWrit");
});
