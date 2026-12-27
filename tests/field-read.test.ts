import { varyRecordedRows } from "../tools/foundation-route-update";
import { readFileSync } from "node:fs";
import { expect, it, beforeAll } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { fieldRead, fieldTell } from "../src/field-signs/battle-read";
import { combatArts, type CombatArt, type Move } from "../src/combat";
import { conclaveRound } from "../src/conclave/rules";
import { pursue } from "../src/combat/pursuit";

const saves = new Map<number, State>();
beforeAll(() => {
  let s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  const lines = readFileSync(
    "docs/verification/response-1225/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n");
  const rows = varyRecordedRows(lines.map(line=>JSON.parse(line)));
  for (const [i, {intent,id}] of rows.entries()) {
    if ([417, 426, 438, 459].includes(i)) saves.set(i, s);
    const n = dispatch(s, { ...intent, id });
    if (n === s || !validState(n)) throw Error("命令 " + i);
    s = n;
  }
  expect(s.nascentJourney.ending?.outcome).toBe("ascend");
}, 30000);
function at(i: number) {
  return structuredClone(saves.get(i)!);
}
function play(s: State, c: Intent) {
  const n = dispatch(s, {
    ...c,
    id: [
      "read",
      s.conclave.wins,
      s.conclave.depth,
      s.conclave.duel?.turn,
      c.type === "conclave" ? c.action.kind : c.type,
    ].join("-"),
  });
  expect(n).not.toBe(s);
  expect(validState(n)).toBe(true);
  return n;
}
function moves(s: State, ...ids: (Move | CombatArt)[]) {
  for (const id of ids) {
    const art = Object.hasOwn(combatArts, id) ? (id as CombatArt) : undefined;
    const move = art ? combatArts[art].move : (id as Move);
    s = play(s, { type: "conclave", action: { kind: "move", move, art } });
  }
  return s;
}
function vault(
  style: "reading" | "assault" | "steady",
  route: "shelter" | "current",
) {
  const orders = {
    reading: ["discern", "discern", "discern", "guard", "strike", "discern"],
    assault: ["discern", "discern", "strike", "guard", "strike", "strike"],
    steady: ["discern", "sealAnchor", "guard", "guard", "swordRush", "guard"],
  } as const;
  let s = moves(at(417), ...orders[style]);
  for (const action of [
    { kind: "route", route },
    { kind: "prepare" },
    { kind: "enter" },
    { kind: "fight" },
  ] as const)
    s = play(s, { type: "conclave", action });
  return s;
}
function tell(s: State) {
  return fieldTell(s, s.conclave.duel, "vault");
}
it("同一人物在会谷的真实胜招和归潮水路共同决定设防时间、招路和反震", () => {
  const early = moves(vault("assault", "current"), "discern");
  const reading = moves(vault("reading", "current"), "discern");
  const quiet = moves(vault("assault", "shelter"), "discern");
  const late = moves(vault("steady", "current"), "discern");
  expect(tell(early)).toContain("会谷迎击");
  expect(tell(reading)).toContain("会谷探路");
  expect(tell(quiet)).toContain("背潮");
  expect(tell(late)).not.toContain("会谷");
  expect(tell(moves(late, "strike"))).toContain("会谷卸力");
  const cost = (s: State) => conclaveRound(s, "strike")!.incoming;
  expect([cost(early), cost(reading), cost(quiet)]).toEqual([2200, 1500, 1700]);
  expect(tell(moves(early, "strike"))).toContain("余劲追过了头");
  expect(tell(moves(reading, "strike"))).not.toContain("余劲追过了头");
});
it("同一引招可以冒险抢攻，也可御印留力再追剑，战果随实际施招结算", () => {
  const bait = moves(at(426), "discern", "strike");
  expect(migrateSave(JSON.parse(JSON.stringify(bait)))).toEqual(bait);
  const rush = moves(bait, "swordRush");
  expect(rush.conclave.duel?.hp).toBe(800);
  expect(moves(rush, "guard").injury).toBeGreaterThan(bait.injury);
  const charge = moves(bait, "strike", "guard");
  const turn = moves(bait, "sealAnchor", "swordRush");
  expect([charge.conclave.duel?.hp, turn.conclave.duel?.hp]).toEqual([
    1200, 3300,
  ]);
  const a = moves(charge, "strike"),
    b = moves(turn, "strike");
  expect(a.conclave.depth).toBe(1);
  expect(b.conclave.depth).toBe(1);
  expect(a.victoryArts).toBeUndefined();
  expect(b.victoryArts?.at(-1)).toEqual({
    main: "blade",
    tool: "tideSeal",
    origin: "vault",
  });
  expect([a.seed, a.month, b.seed, b.month]).toEqual([
    bait.seed,
    bait.month,
    bait.seed,
    bait.month,
  ]);
  expect(
    moves(
      migrateSave(structuredClone(bait)),
      "sealAnchor",
      "swordRush",
      "strike",
    ),
  ).toEqual(b);
});
it("离照见到熟印才抢封后继剑势，收回镇潮印仍会追认归潮旧招", () => {
  const s = at(459);
  const cast = play(s, {
    type: "lizhao",
    action: { kind: "move", move: "guard", art: "sealAnchor" },
  });
  const d = cast.lizhao.duel!;
  expect(fieldRead(cast, d, "furnace")).toMatchObject({
    main: "blade",
    shown: true,
    trained: true,
    watched: "strike",
    rush: false,
  });
  const stored = at(459);
  stored.treasures.artifacts = [];
  const opening = { ...stored.lizhao.duel!, turn: 1, cadence: "guard" };
  expect(fieldRead(stored, opening, "furnace")).toMatchObject({
    watched: "guard",
    trained: false,
  });
});
it("回流和迎浪下三门功法、三件法宝各自保留取舍，不能用未装备的器物吃追势", () => {
  const base = {
    main: "blade",
    phase: "chase",
    watched: "guard",
    tool: "tideSeal",
    rush: true,
    trained: true,
  } as const;
  const cast = (
    main: typeof base.main | "spring" | "breath",
    tool: "tideBlade" | "spiritPearl" | "tideSeal",
    art: CombatArt,
    rush = true,
  ) =>
    pursue(
      { ...base, main, tool, rush },
      combatArts[art].move,
      art,
      40,
      36,
      120,
      true,
    );
  expect(cast("blade", "tideSeal", "swordRush")).toMatchObject({
    damage: 66,
    incoming: 46,
  });
  expect(cast("spring", "tideSeal", "springBind")).toMatchObject({
    damage: 46,
    incoming: 10,
  });
  expect(cast("breath", "tideSeal", "qiWave")).toMatchObject({
    damage: 58,
    incoming: 18,
  });
  expect(cast("blade", "tideSeal", "sealAnchor")).toMatchObject({
    damage: 48,
    incoming: 10,
  });
  expect(cast("blade", "tideBlade", "tideCut")).toMatchObject({
    damage: 66,
    incoming: 44,
  });
  expect(cast("blade", "spiritPearl", "pearlReflect", false)).toMatchObject({
    damage: 48,
    incoming: 10,
  });
  expect(cast("blade", "tideSeal", "pearlReflect")).toBeUndefined();
});
it("v155在战旧档保留截招，不能夹带新战标记", () => {
  const start = beforeCrossing(at(426));
  delete start.conclave.duel!.rival;
  expect(() => migrateSave({ ...start, version: 155 })).toThrow();
  start.conclave.duel!.flanks = true;
  const prior = migrateSave({ ...start, version: 155 });
  const before = moves(prior, "discern");
  expect(fieldRead(before, before.conclave.duel!, "vault")).toBeUndefined();
  expect(conclaveRound(before, "strike")?.incoming).toBe(1500);
  const bad = at(438);
  Object.assign(bad.conclave.duel!, { flanks: "guess" });
  expect(validState(bad)).toBe(false);
});
it("同样的阵纹和四合招序，先前探路取胜会在微光下遇反震，仍可强穿或换功法", () => {
  const open = (style: "reading" | "assault") =>
    moves(
      vault(style, "current"),
      "discern",
      "offerBlood",
      "shedForce",
      "discern",
    );
  const lure = open("reading"),
    clear = open("assault");
  expect(tell(lure)).toContain("微光");
  expect(tell(clear)).toContain("微光");
  expect(tell(lure)).toContain("反震");
  expect(tell(clear)).not.toContain("反震");
  expect(tell(lure)).not.toContain("基础辨影");
  expect(conclaveRound(lure, "discern")?.incoming).toBe(2600);
  expect(conclaveRound(clear, "discern")?.incoming).toBe(800);
  expect(moves(lure, "discern").conclave.duel?.hp).toBe(1200);
  expect(moves(lure, "swordRush").conclave.depth).toBe(1);
});
