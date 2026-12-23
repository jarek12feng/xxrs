import { foundationStep } from "../tools/foundation-playthrough";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type State, type Intent } from "../src/core";
import { openingScene } from "../src/scene2d/opening";
import { ferryCraft, openingLead } from "../src/opening-combat/early-craft";
import type { AdventureAction } from "../src/adventure";

function send(s: State, cmd: Intent) {
  const command = { ...cmd, id: "opening-" + s.log.length + "-" + cmd.type };
  const result = dispatch(s, command);
  expect(validState(result)).toBe(true);
  expect(dispatch(migrateSave(JSON.parse(JSON.stringify(s))), command)).toEqual(result);
  expect(result.month).toBe(s.month);
  expect(result.seed).toBe(s.seed);
  return result;
}
const act = (s: State, action: AdventureAction) => send(s, {type: "adventure", action});
function start(path: State["path"], aptitude: State["aptitude"]) {
  let s = createGame("初来", path, 42, aptitude, "male");
  for (const action of ["entry:unload", "entry:steady", "origin:kin"] as const)
    s = send(s, { type: "qiJourney", action });
  expect(act(s, "packAtFerry")).toBe(s);
  return act(s, "inspect");
}

it("试过归绳后，已经拾取的断翎不再作为待寻机缘提示", () => {
  const s = act(start("sword", "perceptive"), "packAtFerry");
  expect(openingLead(s)).toContain("断翎");
  expect(ferryCraft.sword.reply(s)).toContain("断翎");
  s.qiJourney.traces = ["wakeShard"];
  expect(openingLead(s)).toBe("");
  expect(ferryCraft.sword.reply(s)).toContain("水竟往两边分开了");
});

it.each([["wood","medicine"], ["sword","guide"]] as const)("%s 渡口所长须先查药篓，可跳过备药练绳也可在药庐改法", (path, method) => {
  const s = start(path, "sturdy");
  const equipped = act(s, "packAtFerry");
  expect(equipped.adventure).toMatchObject({method, ready: true});
  expect(equipped.qiJourney.traces).toBeUndefined();
  expect(act(equipped,"packAtFerry")).toBe(equipped);
  const hut = act(equipped,"depart");
  expect(act(hut, "ward").adventure).toMatchObject({method: "ward", ready: false});
  const shrine = act(act(hut,"depart"),"findPass");
  expect(shrine.adventure).toMatchObject({step: "shrine", method, ready: true});
  expect(act(shrine,"rescueByClue")).toBe(shrine);
  expect(act(shrine,"challenge").adventure.step).toBe("home");
});

it.each([
  ["insightful", "entry:moss", "medicine", "study", 1],
  ["perceptive", "entry:splitCone", "guide", "sense", 1],
  ["sturdy", "entry:mortar", "ward", "foundation", 2],
] as const)("%s 亲自调查后能从失手中救人，仅按最后施救方式结算", (aptitude, trace, method, stat, gain) => {
  const s = start("wood", aptitude);
  const forest = act(act(act(s,"packAtFerry"),"depart"),"depart");
  const missed = act(forest, "shortcut");
  expect(act(missed,"rescueByClue")).toBe(missed);
  const shrine = trace === "entry:mortar" ? send(missed,{type:"qiJourney",action:trace})
    : act(send(forest,{type:"qiJourney",action:trace}),"shortcut");
  const scene = openingScene(shrine.adventure, shrine.path, shrine);
  expect(scene.objects.find(o => o.id === "gate")?.options.map(o => o.action)).toContain("rescueByClue");
  const home = act(shrine,"rescueByClue");
  expect(home.adventure).toMatchObject({step:"home", method, attempts:1});
  expect(home[stat]).toBe(s[stat]);
  expect(act(home,"rescueByClue")).toBe(home);
  const done = act(home,"return");
  expect(done[stat]).toBe(s[stat]+gain);
  expect(act(done,"return")).toBe(done);
});

it.each([
  ["insightful", "entry:moss", "wander"],
  ["perceptive", "entry:splitCone", "sect"],
  ["sturdy", "entry:mortar", "medicine"],
] as const)("%s 的山祠旧法只带进对应的首次历练，退回重试不叠加", (aptitude, trace, route) => {
  const forest = act(act(act(start("wood", aptitude),"packAtFerry"),"depart"),"depart");
  const shrine = trace === "entry:mortar"
    ? send(act(forest,"findPass"),{type:"qiJourney", action:trace})
    : act(send(forest,{type:"qiJourney",action:trace}),"findPass");
  const done = act(act(shrine,"rescueByClue"),"return");
  let s = done;
  for (let i = 0; i < 300; i++) {
    const action = foundationStep(s, true, route);
    if (action.type === "qiJourney" && action.action === `prep:${route}:trial`) break;
    const next = dispatch(s, { ...action, id: "journey-" + i });
    if (next === s || !validState(next)) throw Error(JSON.stringify(action));
    s = next;
  }
  expect(s.qiJourney.preparations[0]![route]).toBe(2);
  const trial = (game:State, id:string) => dispatch(game,{id,type:"qiJourney",action:`prep:${route}:trial`});

  const plain = structuredClone(s);
  delete plain.qiJourney.traces;
  expect(trial(plain,"plain").qiJourney.trialProgress).toBe(0);
  const fight = trial(s,"first");
  expect(fight.qiJourney.trialProgress).toBe(1);
  expect(fight.qiJourney.trial).toBe(route);
  expect(validState(fight)).toBe(true);
  const retreat = dispatch(migrateSave(fight),{id:"retreat",type:"qiJourney",action:"withdraw"});
  expect(retreat.qiJourney.trial).toBeNull();
  expect(trial(retreat,"retry").qiJourney.trialProgress).toBe(1);
});

it("渡口揉叶不点火，辨真流后截纹学会伏肩劲，读档不重复授艺",()=>{
  const atForest = act(act(act(start("wood","insightful"),"packAtFerry"),"depart"),"depart");
  const gate = act(atForest,"findPass");
  const fight = act(gate,"confront");
  const last = act(act(fight,"guard"),"discern");
  const home = act(last,"strike");
  expect(home.adventure.step).toBe("home");
  expect(home.qiJourney.traces).toContain("mortar");
  expect(home.log.find(line => line.text.includes("伏肩劲"))?.text).toContain("守祠者");
  expect(home.log.some(line => line.text.includes("灯焰被震"))).toBe(false);
  expect(act(home,"strike")).toBe(home);
  expect(act(gate,"challenge").qiJourney.traces ?? []).not.toContain("mortar");
});
