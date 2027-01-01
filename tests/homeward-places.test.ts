import { orchardYears } from "../src/high-realms/orchard-years";
import { letterLeaves, letterIn } from "../src/high-realms/home-letter";
import { echoes } from "../src/gate-cinema/echoes";
import { toDecision } from "./walk-old-places";
import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { canBestow } from "../src/high-realms/bequest";
import { artifactIds } from "../src/equipment/control";
import { lostUse } from "../src/economy/fortune";

let home: State;
beforeAll(() => {
  run("blade", 38359, "friend", s => {
    if (s.high!.scene === "oldHome") home ??= s;
  });
}, 30000);

function send(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", step, action, id: "pilgrimage-" + step });
}

function play(s: State, ...ids: string[]) {
  for (const id of ids) {
    const next = send(toDecision(s), id);
    expect(next, id).not.toBe(s);
    expect(validState(next), id).toBe(true);
    expect(next.month).toBe(s.month);
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}

it("家书只能折进这一生的一幕，另一幕留到江上。旧版掌中春秋仍可原地继续",()=>{
  const pick=send(home,"road-orchWood");
  const lift=send(pick,"road-orchFlower");
  const paper=send(send(lift,"road-orchFamily"),"road-orchPaper");
  const [a,b]=letterLeaves(paper)[0]!;
  expect(a.id).toBe("pei");
  expect(b.id).toBe("gong");
  expect(send(paper,"road-orchInk_loss_gong")).toBe(paper);
  for(const key of ["pei_gong","gong_pei"]){
    const ink=send(paper,"road-orchInk_"+key);
    expect(validState(ink)).toBe(true);
    const placed=play(ink,"keepPear");
    expect(placed.high!.homeward).toMatchObject({reply:key,petal:"flowerFamily"});
    const river=toDecision(play(placed,"pour","salute","passArt","homeLetter"));
    const letter=letterIn(river,key)!;
    expect(river.high!.homeward!.path).toBeDefined();
    expect(letter.keep.id).toBe(key.split("_")[1]);
    const bad=structuredClone(placed);
    bad.high!.homeward!.reply="pei_pei";
    expect(validState(bad)).toBe(false);
  }
  const old=structuredClone(lift);
  old.high!.homeward!.path![0]="orchWood:years";
  const resumed=send(migrateSave({...old,version:198}),"road-orchHand");
  expect(highView(resumed).list.some(a=>a.id==="keepPear")).toBe(true);
  expect(play(resumed,"keepPear").high!.homeward!.reply).toBeUndefined();
});
it("合力补桥不算赢。灯下立约落败、让灯和没有早年记录的存档分开处理",()=>{
  const s=structuredClone(home);
  const f=s.qiJourney.volume!.flags;
  Object.assign(f,{lamp:true,pledge:true,press:true,vow:true});
  const pages=()=>letterLeaves(s).flat().map(a=>a.id);
  expect(pages()).toContain("loss");
  expect(pages()).not.toContain("gong");
  delete f.vow;
  expect(pages()).not.toContain("loss");
  expect(pages()).not.toContain("pei");
  delete f.pledge;
  expect(pages()).toContain("gong");
});
it("白发阿禾追问后能翻过纸背，留在袖中或给她看都能在江上再见",()=>{
  const s=structuredClone(home);
  Object.assign(s.qiJourney.volume!.flags,{lamp:true,press:true,vow:true});
  delete s.qiJourney.volume!.flags.pledge;
  const write=["Wood","Flower","Hand","Paper","Ink_gong_loss"].reduce((v,k)=>send(v,"road-orch"+k),s);
  const page=send(write,"road-orchTurn");
  expect(page).not.toBe(write);
  expect(validState(page)).toBe(true);
  for(const turned of [true,false]){
    const sent=play(migrateSave(structuredClone(turned?page:write)),"keepPear");
    expect(sent.high!.homeward!.reply).toBe(turned?"gong_loss_open":"gong_loss");
    const road = play(sent,"pour","salute","passArt","homeLetter");
    const water = send(road,"road-brookPalm");
    expect(highView(water).list.find(a=>a.id==="road-brookLetter")!.text).toContain(turned?"拆信":"灯下三剑");
    const shown=send(water,"road-brookLetter");
    expect(shown.qiJourney.volume!.last).toContain(turned?"阿禾":"裴逐风");
    const gate=play(shown,"boardAgain","leaveSpace","sign");
    expect(echoes(gate).lines[0]).toContain(turned?"另一面":"头车押帖");
    expect(gate.high!.power).toBe(2400);
  }
});

it("梨树、旧渡、北台、听松逐站留痕，回到江心前尚未归一", () => {
  const rooted = play(home, "nursePear", "pour");
  expect(rooted.high!.homeward).toMatchObject({ pear: "nursePear", cup: "pour" });
  expect(rooted.qiJourney.volume!.cue).toBe("water-drop");
  const cup = toDecision(play(home, "keepPear"));
  expect(highView(cup).frame.story).toContain("分念");
  expect(highView(cup).frame.actor).toBe("");
  expect(send(cup, "homeLetter")).toBe(cup);
  const hall = play(cup, "traceSword", "recordDuel");
  expect(send(hall, "bestow")).toBe(hall);
  for (const legacy of ["passArt", "nextYear", "finishBook"]) {
    const last = play(hall, legacy, "homeLetter");
    expect(last.high!.homeward).toMatchObject({
      pear: "keepPear", cup: "traceSword", sword: "recordDuel", legacy,
    });
    expect(last.high!.power).toBe(2399);
    expect(last.seed).toBe(home.seed);
  }
});

it("传宝可在解印前收回，传出后不可再御使、重炼或通过读档复制", () => {
  const hall = toDecision(play(home, "measure", "nameSword", "takeStroke"));
  const tool = artifactIds.find(k => canBestow(hall, k))!;
  expect(tool).toBeTruthy();
  const active = structuredClone(hall);
  active.treasures.artifacts = [tool];
  expect(validState(active)).toBe(true);
  const pending = play(active, "offer-" + tool);
  expect(pending.treasures.artifacts).toContain(tool);
  expect(send(pending, "nextYear")).toBe(pending);
  const back = play(pending, "keepRelic");
  expect(back.high!.homeward?.offer).toBeUndefined();
  expect(back.treasures.artifacts).toContain(tool);
  expect(send(back, "bestow")).toBe(back);
  const given = play(pending, "bestow", "homeLetter");
  expect(given.high!.homeward).toMatchObject({ legacy: "bestow", relic: tool });
  expect(given.high!.homeward?.offer).toBeUndefined();
  expect(given.treasures.artifacts).not.toContain(tool);
  expect(lostUse(given, tool)).toBe(true);
  const signed = play(given, "renewVow", "foldPaper", "sign");
  const gate = signed.high!.scene === "separateTide"
    ? play(signed, highView(signed).list.some(a => a.id === "ownWay") ? "ownWay" : "separateWays")
    : signed;
  expect(send(gate, "gear" + tool)).toBe(gate);
  expect(send(gate, "refine-" + tool + "0")).toBe(gate);
  expect(gate.treasures.artifacts).not.toContain(tool);
  const bad = structuredClone(given);
  bad.treasures.artifacts.push(tool);
  expect(validState(bad)).toBe(false);
  const bound = structuredClone(hall);
  bound.estate!.soul = tool;
  expect(canBestow(bound, tool)).toBe(false);
  expect(send(bound, "offer-" + tool)).toBe(bound);
});

it("年轮只照见本局的年月。选前不能离场，选后不能重选，回看不耗年月", () => {
  expect(send(home,"measure")).toBe(home);
  expect(send(home,"road-leave")).toBe(home);
  const years = orchardYears(home);
  for (const [fact,name] of [["foundation","筑基"],["golden","结丹"],["nascent","凝婴"]] as const) {
    const month = home.proofChronicle!.entries.find(e=>e.fact===fact)!.month;
    expect(years.find(y=>y.name===name)).toMatchObject({month,age:Math.floor((home.age - home.month + month)/12)});
  }
  expect(years.map(y=>y.stage)).toEqual(expect.arrayContaining(["ferry","family","grey","register"]));
  const tree = send(home,"road-orchWood");
  const herb = send(tree,"road-orchFather");
  const flower = send(tree,"road-orchFlower");
  expect(send(tree,"road-orchBook")).toBe(tree);
  const early = send(herb,"road-orchHand");
  const late = send(flower,"road-orchBook");
  const story = (s:State)=>highView(s).frame.story;
  expect(story(early)).toContain("白芷");
  expect(story(send(flower,"road-orchHand"))).toMatch(/杖头.*旧刻/);
  expect(story(late)).toContain("花瓣");
  for (const s of [early,late]){
    expect(validState(s)).toBe(true);
    const bad = structuredClone(s);
    bad.high!.homeward!.path!.splice(1,1);
    expect(validState(bad)).toBe(false);
    expect(()=>migrateSave(bad)).toThrow();
  }
  expect(send(migrateSave(JSON.parse(JSON.stringify(herb))), "road-orchHand")).toEqual(early);
  const previous = structuredClone(tree);
  previous.high!.homeward!.path = ["pearBag:bag","pearStitch:cloth","pearKneel:rings"];
  const resumed = migrateSave({...previous,version:197});
  expect(story(send(resumed,"road-pearFirst"))).toContain("筑基");
  expect(story(send(resumed,"road-pearThunder"))).toContain("凝成元婴");
  expect(validState(toDecision(resumed))).toBe(true);
  const pear = send(toDecision(late),"keepPear");
  expect(pear.high!.scene).toBe("oldHome");
  expect(pear.high!.homeward!.petal).toBe("flowerBook");
  const wrong = structuredClone(pear);
  wrong.high!.homeward!.petal="herbHand";
  expect(validState(wrong)).toBe(false);
  expect(story(pear)).toContain("袖口");
  expect(send(pear,"keepPear")).toBe(pear);
  expect(send(pear,"road-leave").high!.scene).toBe("oldFerry");
  const bundle = toDecision(pear,true);
  expect(bundle.high!.scene).toBe("oldFerry");
  expect(bundle.high!.homeward!.path!.some(x=>x.startsWith("staffSweep:"))).toBe(true);
  expect(bundle.high!.homeward!.path!.some(x=>x.startsWith("orch"))).toBe(false);
  const tea = send(bundle,"pour");
  expect(tea.high!.scene).toBe("oldFerry");
  expect(send(tea,"salute")).toBe(tea);
  expect(validState(tea)).toBe(true);
});

it("v196 的传宝待确认、答愿和落印前存档各自续接，不再消耗法宝", () => {
  const old = (s:State) => {
    const before = structuredClone(s);
    delete before.high!.homeward!.path;
    delete before.high!.homeward!.petal;
    delete before.high!.homeward!.reply;
    delete before.high!.homeward!.tea;
    return migrateSave({...before,version:196});
  };
  const hall = toDecision(play(home,"measure","pour","salute"));
  const tool = artifactIds.find(k=>canBestow(hall,k))!;
  const pending = old(send(hall,"offer-"+tool));
  expect(highView(pending).list.map(a=>a.id)).toEqual(["keepRelic","bestow"]);
  const back = send(pending,"keepRelic");
  expect(validState(back)).toBe(true);
  expect(highView(back).list.some(a=>a.id==="passArt")).toBe(true);
  const after = send(pending,"bestow");
  expect(validState(after)).toBe(true);
  expect(send(after,"bestow")).toBe(after);
  expect(after.high!.scene).toBe("oldHall");
  const water = play(after,"homeLetter");
  const answered = old(send(toDecision(water),"boardAgain"));
  expect(send(answered,"boardAgain")).toBe(answered);
  const child = old(send(toDecision(answered),"leaveSpace"));
  expect(highView(child).list.map(a=>a.id)).toEqual(["sign"]);
  const gate = send(child,"sign");
  expect(validState(gate)).toBe(true);
  expect(gate.high!.power).toBe(2400);
  expect(gate.high!.homeward!.path).toBeUndefined();
  expect(gate.high!.homeward!.relic).toBe(tool);
});
