import { expect, it } from "vitest";
import { migrateSave, validState, type State } from "../src/core";
import { activeCombatScale, type Move } from "../src/combat";
import { foundationBattleCue, foundationBattleHint } from "../src/foundation-journey/battle-cues";
import { foundationTurn } from "../src/foundation-journey/combat";
import { foundationArtContext } from "../src/foundation-journey/combat-arts";
import { frontierSurge } from "../src/foundation-journey/frontier-current";
import { bearingTooth } from "../src/foundation-journey/old-core";
import { expectedMove } from "../src/foundation-journey/tactics";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";

function arrive(choice: "swift" | "careful" = "careful", main: "blade" | "spring" | "breath" = "spring", study = false) {
  const p = journeyPlayer(journeyCheckpoint("male", false, main === "blade" ? "sword" : "wood", main));
  p.state.qiJourney.people.constructLesson = true;
  if (study) {
    p.state.qiJourney.people.core = true;
    p.state.qiJourney.people.smith = true;
    p.act({kind:"wakeCore",reward:"training",tooth:bearingTooth(p.state)});
    expect(p.state.qiJourney.people.smithReward).toBe("training");
  }
  p.act({kind:"travel",destination:"ferry"});
  p.fight("well");
  p.act({kind:"inherit",technique:main});
  p.fight("application");
  p.cultivate(200);
  p.fight("exit");
  p.act({kind:"ferryOutcome",outcome:"escort"});
  p.act({kind:"travel",destination:"frontier"});
  p.send({type:"advance",activity:"work",months:12});
  p.act({kind:"routePrepare",route:"frontier",method:"service"});
  p.act({kind:"routeChoose",route:"frontier",choice});
  p.cultivate(240);
  p.act({kind:"battle",battle:"frontier"});
  expect(p.state.foundationJourney.duel?.id).toBe("frontier");
  return p.state;
}
const spring = arrive();
const step = (s:State,move:Move) => journeyPlayer(s).act({kind:"move",move});

it("回流第一合有两处落脚，同一战前状态可走原有稳路或以护身逼它抬脚",()=>{
  expect(frontierSurge(spring)).toBe("fork");
  expect(foundationBattleCue(spring)).not.toMatch(/守势化劲|凝神辨影|破绽反击/);
  for (const move of ["guard","discern"] as const) expect(foundationTurn(spring,move)?.exchange.correct).toBe(true);
  expect(foundationTurn(spring,"strike")?.exchange.correct).toBe(false);
  const pressed = step(spring,"discern"), lifted = step(spring,"guard");
  expect(expectedMove(pressed)).toBe("guard");
  expect(foundationBattleCue(pressed)).toContain("两壁绷紧");
  expect(expectedMove(step(pressed,"guard"))).toBe("strike");
  expect(lifted.foundationJourney.duel!.enemy).toBeGreaterThan(pressed.foundationJourney.duel!.enemy);
  expect(lifted.foundationJourney.duel!.hp).toBeGreaterThan(pressed.foundationJourney.duel!.hp);
  expect(expectedMove(lifted)).toBe("strike");
  expect(foundationBattleCue(lifted)).toContain("玉环里露出一截足枢");
  expect(foundationArtContext(lifted)?.tell).toBe("strike");
  expect(lifted.month).toBe(spring.month);
  expect(lifted.stones).toBe(spring.stones);
});

it("抢入足枢后再进会吃回震，辨清倒影可接住下一合；读档、推演和实扣一致",()=>{
  const lifted = step(spring,"guard");
  const folded = step(lifted,"strike");
  expect(frontierSurge(folded)).toBe("fold");
  expect(foundationBattleCue(folded)).toContain("蜷爪");
  const reloaded = migrateSave(JSON.parse(JSON.stringify(folded)));
  const chase = foundationTurn(folded,"strike")!, read = foundationTurn(folded,"discern")!;
  expect(chase.damage).toBeGreaterThan(read.damage);
  expect(chase.incoming).toBeGreaterThan(read.incoming);
  expect(chase.exchange.note).not.toContain("阵核闭合");
  expect(foundationTurn(reloaded,"discern")).toEqual(read);
  const next = step(reloaded,"discern");
  expect(next.foundationJourney.duel?.hp).toBe(folded.foundationJourney.duel!.hp-read.incoming);
  expect(next.foundationJourney.duel?.enemy).toBe(folded.foundationJourney.duel!.enemy-read.damage);
  expect(frontierSurge(next)).toBeUndefined();
  expect(validState(next)).toBe(true);
});

it("修桩可减回震，裂隙有更高伤害与风险；裴铸亲授卸力只在抢入时有用",()=>{
  const repaired = step(spring,"guard"), slit = step(arrive("swift"),"guard");
  const trained = step(arrive("swift","spring",true),"guard");
  const a = foundationTurn(repaired,"strike")!, b = foundationTurn(slit,"strike")!, c = foundationTurn(trained,"strike")!;
  expect(foundationBattleCue(repaired)).toContain("铜楔");
  expect(foundationBattleCue(slit)).toContain("止步刻痕");
  expect(foundationBattleHint(trained)).toContain("裴铸");
  const later = { ...trained, age: 120 * 12 };
  expect(foundationBattleHint(later)).toContain("器坊");
  expect(foundationTurn(later, "strike")?.exchange.note).not.toContain("裴铸");
  expect(foundationBattleHint(slit)).not.toContain("裴铸");
  expect(b.damage-a.damage).toBe(4*activeCombatScale(spring));
  expect(b.incoming).toBeGreaterThan(a.incoming);
  expect(c.exchange.note).toContain("古傀卸力法");
  expect(c.incoming).toBeLessThan(b.incoming);
  expect(foundationTurn(trained,"discern")?.exchange.note).not.toContain("古傀卸力法");
});

it("炼气辨枢能在抬足时另拆铜齿；守后气刃和剑经循隙同样遵守来势",()=>{
  const learned = step(arrive("careful","breath"),"guard");
  const novice = structuredClone(learned);
  novice.qiJourney.people.constructLesson = false;
  const blade = step(arrive("careful","blade"),"guard");
  const cut = foundationTurn(learned,"discern","qiWave")!, blind = foundationTurn(novice,"discern","qiWave")!;
  expect(cut.exchange.correct).toBe(true);
  expect(blind.exchange.correct).toBe(false);
  expect(cut.incoming).toBeLessThan(blind.incoming);
  expect(cut.exchange.note).toContain("铜齿");
  expect(foundationBattleCue(novice)).not.toContain("铜齿");
  expect(foundationTurn(blade,"strike")?.exchange.effects).toContain("blade-counter");
  const old = structuredClone(learned);
  old.foundationJourney.duel!.ruleset = 1;
  expect(frontierSurge(old)).toBeUndefined();
  expect(expectedMove(old)).toBe("guard");
  expect(foundationTurn(old,"discern")?.exchange.note).not.toContain("铜齿");
});
