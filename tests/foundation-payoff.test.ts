import { counter } from "../docs/verification/counter";
import { expect, it } from "vitest";
import { journey } from "../docs/verification/second-volume-1228/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { view } from "../src/second-volume/rules";
import { fieldTreasures } from "../src/second-volume/field-treasures";
import { existsSync } from "node:fs";

function option(s: State, id: string) {
  return view(s).list.find((a) => a.id === id);
}
function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, { type: "volume", action, id: "payoff-" + step, step });
    expect(next, action).not.toBe(s);
    expect(validState(next), action).toBe(true);
    s = next;
  }
  return s;
}
function reload(s: State) {
  return migrateSave(JSON.parse(JSON.stringify(s)));
}
function run(main: string, seed: number) {
  const checkpoints: Record<string, State> = {};
  journey(main, seed, "fair", (s) => {
    const v = s.second!;
    if (v.duel) return;
    if (v.scene === v.route) checkpoints.scout ??= s;
    if (v.scene === "core" && option(s, "fundCore")) checkpoints.core ??= s;
    if (v.scene === "meet" || v.scene === "ring") checkpoints[v.scene] ??= s;
  });
  return checkpoints;
}

it.each(["blade", "spring", "breath"])("%s 亲试新器，辨前两合，离开后不能带走该处准备", (main) => {
  const { scout: s, core } = run(main, 1231);
  const [[action, name, art]] = fieldTreasures(s);
  expect(action).toBe("claim");
  expect(existsSync("public" + art + ".webp")).toBe(true);
  expect(name).toBe(main === "blade" ? "寒髓晶" : main === "spring" ? "药心" : "归元阵髓");
  const scattered = structuredClone(s);
  scattered.second!.flags.lost = true;
  expect(fieldTreasures(scattered)).toHaveLength(0);
  const equipped = s.journey.equipped!;
  expect(s.journey.relics[equipped]).toBe(2);
  expect(option(s, "relicScout")!.hint).toContain(option(s, "scout")!.hint.split(" · ").at(-2)!);
  expect(option(act(s, "gear" + equipped), "relicScout")).toBeUndefined();
  const seen = reload(act(s, "relicScout"));
  expect([seen.stones, seen.month, seen.seed]).toEqual([s.stones, s.month, s.seed]);
  expect(option(seen, "relicScout")).toBeUndefined();
  expect(option(seen, "claim")!.hint).toContain("前两合已看清");
  expect(act(seen, "back").second!.flags.spot).toBeUndefined();
  const duel = act(seen, "claim");
  expect(duel.second!.duel!.foe).toBe(s.second!.route);
  expect(option(duel, "auto")!.advice).toBeTruthy();
  const second = act(duel, "auto");
  expect(second.qiJourney.volume!.last).toContain("先辨来势");
  expect(option(second, "auto")!.blocked).toBeTruthy();
  expect(act(second, counter(view(second).list)).qiJourney.volume!.last).toContain("先辨来势");

  const budget = option(core, "fundCore")!;
  expect(option(core, "rent")!.blocked).not.toContain("疏引地脉");
  const hired = structuredClone(core);
  hired.study = 1;
  if (hired.materials) hired.materials.foundation = 0;
  expect(option(hired, "fundCore")!.text).toContain("丹师酬金");
  expect(option(hired, "gatherBrew")!.hint).toContain("还差 2 株");
  const now = reload(act(core, "fundCore"));
  expect(now.month - core.month).toBe(budget.months);
  expect(now.second!.work - core.second!.work).toBe(budget.months);
  expect(now.second!.cash.hall - core.second!.cash.hall).toBe(
    (Math.floor(now.month / 3) - Math.floor(core.month / 3)) * 300 - (now.stones - core.stones),
  );
  expect(now.goldenCore).toEqual(core.goldenCore);
  expect(option(now, "fundCore")).toBeUndefined();
  const gathered = option(now, "gatherBrew") ? act(now, "gatherBrew") : now;
  const site = budget.text.includes("修穴") ? "repair" : "rent";
  expect(act(gathered, "self", site).goldenCore.pills).toBe(1);
  const old = structuredClone(core);
  old.second!.cash.hall = 0;
  expect(option(old, "fundCore")!.blocked).toContain("尚未回款");
  old.second!.cash.hall = core.second!.cash.hall;
  old.limit = old.age + budget.months;
  expect(option(old, "fundCore")!.blocked).toContain("余寿不足");
});

it.each([[3571, "meet"], [18, "ring"]] as const)("地缝真败后再遇罗砺 %i，胜后只得一缕火种，原擂次照常", (seed, scene) => {
  const s = run("blade", seed)[scene];
  expect(s.second!.lost.fire).toBe(1);
  const noDefeat = structuredClone(s);
  delete noDefeat.second!.lost.fire;
  expect(option(noDefeat, "reclaimFire")).toBeUndefined();
  const duel = reload(act(s, "reclaimFire"));
  expect(duel.second!.duel!.foe).toBe("guard");
  const left = act(duel, "withdraw");
  expect(left.second!.flags.flame).toBeUndefined();
  expect(left.second!.scene).toBe(scene === "meet" ? "meet" : "award");
  let lost = duel;
  while (lost.second!.duel) lost = act(lost, "guard");
  expect(lost.second!.flags.flame).toBeUndefined();
  expect(lost.injury - s.injury).toBe(scene === "meet" ? 1 : 0);
  expect(option(reload(lost), "reclaimFire")).toBeUndefined();
  if (scene === "meet") expect(option(lost, "join")).toBeTruthy();
  else expect(lost.second!.place).toBe(4);
  let won = duel;
  while (won.second!.duel) won = act(won, "auto");
  won = reload(won);
  expect(won.second!.flags.flame).toBe(true);
  expect(won.second!.flags.spent).toBe(true);
  expect(won.qiJourney.volume!.last).toContain("主焰归我");
  expect(option(won, "reclaimFire")).toBeUndefined();
  expect(won.second!.round).toBe(scene === "meet" ? 0 : 1);
  const next = scene === "meet" ? act(won, "join") : won;
  if (scene === "meet") expect(option(next, "bout")!.foe).toBe("pei");
  expect(act(next, "bout", "strike").qiJourney.volume!.last).toContain("地火淬剑");
});
