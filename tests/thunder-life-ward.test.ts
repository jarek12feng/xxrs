import { chooseThunderMove } from "../tools/nascent-thunder-policy";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentQuote, type NascentAction } from "../src/nascent-soul/rules";
import { nascentInteractions } from "../src/nascent-soul/view";
import { nascentSetbackFeedback } from "../src/nascent-soul/setback-feedback";
import { thunderRound } from "../src/nascent-soul/thunder";
import { activeLifeWard, hasLifeWard } from "../src/nascent-soul/thunder-shell";
import ready from "../docs/promotion-save-play-20261116/nascent-ready.json";

const ward = {kind: "lifeWard", confirm: true} as const;
function take(s: State, action: NascentAction, id = action.kind + "-" + s.month + "-" + s.nascentSoul.thunder.last?.serial) {
  return dispatch(s, {id, type: "nascentSoul", action});
}
function start(s: State) {
  let n = take(s, {kind: "begin"});
  for (const move of ["channel", "observe", "unite"] as const)
    n = take(n, {kind: "step", move});
  expect(n.nascentSoul.thunder.battle?.kind).toBe("tribulation");
  return migrateSave(JSON.parse(JSON.stringify(n)));
}
function finish(s: State, move: "guard" | "strike" | "discern" | "forecast") {
  for (let i = 0; i < 36 && s.nascentSoul.thunder.battle; i++)
    s = take(s, {kind: "thunderMove", move:move==="forecast" ? chooseThunderMove(s) : move});
  expect(s.nascentSoul.thunder.battle).toBeNull();
  return s;
}

it("备妥后须本人确认，立契仅扣寿限且不服丹，寿元不足或已立契时拒绝", () => {
  const s = migrateSave(ready);
  expect(hasLifeWard(s)).toBe(false);
  expect(take(s, {kind:"lifeWard"} as NascentAction)).toBe(s);
  const early = structuredClone(s);
  early.nascentSoul.thunder.practiced = false;
  expect(take(early, ward)).toBe(early);
  const short = {...s, limit:s.age + 720 + 30};
  expect(take(short, ward)).toBe(short);
  expect(nascentQuote(short, ward).error).toContain("31个月");
  expect(nascentQuote(short, {kind:"begin"}).error).toBe("");
  expect(take({...short, limit:short.limit+1}, ward).limit).toBe(s.age+31);
  const n = take(s, ward);
  expect(n).toEqual(take(s, ward));
  expect(take(n, ward, "again")).toBe(n);
  expect([n.seed, n.age, n.month, n.limit]).toEqual([s.seed, s.age, s.month, s.limit - 720]);
  expect(n.nascentSoul.pills).toBe(s.nascentSoul.pills);
  expect(activeLifeWard(n)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
  expect(validState({...n, limit:s.limit})).toBe(false);
  expect(() => migrateSave({...n, version:126})).toThrow();
  for (const bad of [null, false, {}, {...n.nascentSoul.thunder.lifeWard, spentAt:s.month},
    {...n.nascentSoul.thunder.lifeWard, at:s.month+1}]) {
    const invalid = structuredClone(n);
    Object.assign(invalid.nascentSoul.thunder, {lifeWard:bad});
    expect(validState(invalid)).toBe(false);
  }
});

it("同一套服丹、三段行功与迎雷，未立契身死，立契保命伤退且读档不能再用", () => {
  const s = migrateSave(ready);
  expect(finish(start(s), "strike").status).toBe("dead");
  const n = start(take(s, ward));
  expect(n.month).toBe(s.month + 30);
  expect(take(n, ward, "on-platform")).toBe(n);
  const retired = finish(n, "strike");
  expect(retired).toMatchObject({ status:"alive", realm:2, month:n.month, limit:n.limit, injury:3,
    nascentSoul: {failures:1, pills:0, thunder:{practiced:true, cleared:false,
      lifeWard:{at:s.month, spentAt:n.month}, last:{outcome:"loss"}}} });
  expect(retired.nascentSoul.last).toContain("寿契燃尽");
  expect(nascentSetbackFeedback(retired)?.title).toContain("保命退关");
  const loaded = migrateSave(JSON.parse(JSON.stringify(retired)));
  expect(activeLifeWard(loaded)).toBe(false);
  expect(take(loaded, ward, "second")).toBe(loaded);
  expect(nascentQuote(loaded, ward).error).toContain("一生只能");
  let retry = loaded;
  for (let i = 0; i < 3; i++) retry = take(retry, {kind:"recover"});
  retry = dispatch(retry, {id:"fund",type:"advance",activity:"work",months:4});
  retry = take(retry, {kind:"renewMarrow"});
  retry = dispatch(retry, {id:"stock",type:"buyMaterials",tier:2,count:4});
  retry = take(retry, {kind:"brew",method:"self",fire:"steady"});
  expect(retry.nascentSoul.pills).toBe(1);
  expect(take(retry, ward)).toBe(retry);
  expect(finish(start(retry), "strike").status).toBe("dead");
});

it("主动撤回、十二合退劫和换法试雷均保留寿契，顺利结婴仍只增五百年", () => {
  const paid = take(migrateSave(ready), ward);
  const n = start(paid);
  const changed = take(paid, {kind:"studyMethod",method:"continuity"});
  expect(validState(changed)).toBe(true);
  const practice = take(changed, {kind:"practiceThunder"});
  expect(practice.nascentSoul.thunder.battle?.kind).toBe("practice");
  practice.nascentSoul.thunder.battle!.hp = 1;
  expect(activeLifeWard(take(practice, {kind:"thunderMove",move:"strike"}))).toBe(true);
  const won = finish(n, "forecast");
  expect(won.realm).toBe(3);
  expect(won.limit).toBe(paid.limit+6000);
  for (const result of [take(n, {kind:"withdraw"}), finish(n, "guard"), won]) {
    expect(activeLifeWard(result)).toBe(true);
    expect(migrateSave(JSON.parse(JSON.stringify(result)))).toEqual(result);
  }
});

it("致命一击先碎蜕，下一击同归于尽才燃契退关，招前预演不消耗", () => {
  const n = start(take(migrateSave(ready), ward));
  n.fieldPractice = {
    golden: {form:"spring",opened:2000,progress:3,prepared:2003,started:2051,choice:"seek"},
  };
  n.nascentSoul.thunder.battle!.hp = 1;
  const strike = {kind:"thunderMove",move:"strike"} as const;
  const saved = take(n, strike);
  expect(saved.fieldPractice?.golden?.spent).toBe(true);
  expect(activeLifeWard(saved)).toBe(true);
  const b = saved.nascentSoul.thunder.battle!;
  b.hp = b.enemy = 1;
  b.wave = 2;
  const quote = thunderRound(saved, "strike");
  expect(quote).toMatchObject({outcome:"loss",exchange:{lifeWard:true}});
  const row = nascentInteractions(saved).find(r => r.action.kind === "thunderMove" && !r.action.art && r.action.move === "strike");
  expect(row?.warning).toContain("保命退关");
  expect(row?.warning).not.toContain("陨落");
  expect(activeLifeWard(saved)).toBe(true);
  const withdrawn = take(saved, strike);
  expect(withdrawn.status).toBe("alive");
  expect(withdrawn.realm).toBe(2);
  expect(activeLifeWard(withdrawn)).toBe(false);
  expect(validState(withdrawn)).toBe(true);
});
