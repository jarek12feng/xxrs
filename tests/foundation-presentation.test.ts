import { focusedControlDescription } from "../src/equipment";
import { foundationBoard, journeyPresentation } from "../src/foundation-journey/view";
// @vitest-environment happy-dom
import { createApp, nextTick, reactive, h, shallowRef } from "vue";
import { expect, it } from "vitest";
import JourneyResult from "../src/foundation-journey/JourneyResult.vue";
import { foundationBattleCue, foundationBattleHint, foundationMoveSetup } from "../src/foundation-journey/battle-cues";
import { foundationExchange } from "../src/foundation-journey/combat";
import { foundationGoal } from "../src/foundation-journey/progression";
import { openRival } from "../src/combat/rivals";
import { challenges, isGuestBout } from "../src/foundation-journey/content";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { foundationSiteCheckpoint } from "../tools/foundation-sites-checkpoint";
import { moves } from "../src/expedition/content";
import { dispatch } from "../src/core";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { battleSettlementKey } from "../src/scene2d/combat/battle-settlement";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";

it("药泽引离撤出后在水渠原处确认结算", async () => {
  const state = foundationCombatFixture("salamander", "spring", "vial");
  state.foundationJourney.location = "estate";
  const game = shallowRef(state);
  const activeField = shallowRef<"story" | null>(null);
  const host = document.createElement("div");
  const app = createApp({render:() => h(FoundationPanel, {game:game.value, busy:!!activeField.value})});
  app.provide(battleSettlementKey, {current:shallowRef(null), activeField, continueBattle:() => {activeField.value = null;}});
  app.mount(host);
  try {
    const heading = () => host.querySelector(".narrative-heading h2")?.textContent;
    const landscape = () => host.querySelector<HTMLElement>(".scene-landscape")?.style.backgroundImage;
    const image = landscape();
    expect(heading()).toBe("晴川药庄 · 药泽水渠");
    expect(image).toBeTruthy();
    activeField.value = "story";
    game.value = dispatch(state, {type:"foundationJourney", action:{kind:"withdraw"}, id:"leave-estate-channel"});
    expect(game.value.foundationJourney.duel).toBeNull();
    await nextTick();
    expect(heading()).toBe("晴川药庄 · 药泽水渠");
    expect(landscape()).toBe(image);
    activeField.value = null;
    await nextTick();
    expect(heading()).toBe("晴川药庄");
  } finally { app.unmount(); }
});

it("keeps full receipts readable on demand and collapses a new outcome", async () => {
  const data = reactive({
    text: "筑基榜：第三 → 魁首。灵石 +30，清心丹 2 瓶已入袋。对手认下这一场。",
  });
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () => h(JourneyResult, { text: data.text }),
  });
  app.mount(host);
  try {
    expect(host.querySelector('[role="status"]')!.textContent).toBe(
      "筑基榜：第三 → 魁首。",
    );
    const details = host.querySelector("details")!;
    expect(details.open).toBe(false);
    details.open = true;
    expect(details.textContent).toContain("清心丹 2 瓶已入袋");
    expect(details.textContent).toContain("对手认下这一场");
    data.text = "已到无名渡。可以前往沉井。";
    await nextTick();
    expect(host.querySelector("details")!.open).toBe(false);
    expect(host.textContent).not.toContain("清心丹");
    data.text = "“我没写名字。”苏婉宁放下刻刀。你们重新商量。";
    await nextTick();
    expect(host.querySelector('[role="status"]')!.textContent).toBe("“我没写名字。”");
    data.text = "她说：“先辨药性。莫伤经脉。”随后递来药册。";
    await nextTick();
    expect(host.querySelector('[role="status"]')!.textContent).toBe("她说：“先辨药性。莫伤经脉。”");
    expect(host.querySelector("details p")!.textContent).toBe("随后递来药册。");
  } finally {
    app.unmount();
    host.remove();
  }
});
it("describes every real pattern step, retains opening guidance, and leaves combat and RNG untouched", () => {
  const s = journeyCheckpoint("male", true);
  for (const [id, enemy] of Object.entries(challenges)) {
    for (let turn = 0; turn < enemy.pattern.length * 2; turn++) {
      s.foundationJourney.duel = {
        ruleset: 2,
        id: id as keyof typeof challenges,
        ...(isGuestBout(id) ? openRival(s.version, enemy.foe) : {}),
        hp: 80,
        enemy: enemy.hp,
        turn,
        effect: "none",
        aid: false,
      };
      const before = structuredClone(s);
      const exchange = Object.keys(moves).map((move) =>
        foundationExchange(s, move as keyof typeof moves),
      );
      const cue = foundationBattleCue(s);
      expect(cue.length).toBeGreaterThan(10);
      expect(cue).not.toContain("初试提示");
      expect(foundationBattleHint(s).includes("初试提示")).toBe(id === "well" || id === "rank1");
      if (id !== "well" && id !== "rank1")
        for (const move of Object.values(moves))
          expect(cue).not.toContain(move);
      expect(s).toEqual(before);
      expect(
        Object.keys(moves).map((move) =>
          foundationExchange(s, move as keyof typeof moves),
        ),
      ).toEqual(exchange);
    }
  }
});

 it("move hints follow the saved combat unit without rescaling legacy encounters", () => {
  const s = journeyCheckpoint("male", true);
  s.journey.main = "spring";
  s.foundationJourney.duel = { ruleset: 2, id: "well", hp: 690, enemy: 1100, turn: 0, effect: "none", aid: false, combatScale: 10, enemyScale: 10, maxHp: 690, maxEnemy: 1100 };
  const before = structuredClone(s);
  expect(foundationMoveSetup(s, "guard")).toContain("伤害 +100");
  expect(foundationMoveSetup(s, "guard")).toContain("减伤 40");
  expect(foundationMoveSetup(s, "discern")).toContain("伤害 +60、承伤 −20");
  expect(s).toEqual(before);
  delete s.foundationJourney.duel.combatScale;
  expect(foundationMoveSetup(s, "guard")).toContain("伤害 +10");
  expect(foundationMoveSetup(s, "guard")).toContain("减伤 4，");
});

it.each(["阙明棠", "阙家掌柜"] as const)("已备取药但水渠未通时，现场保留能查旧账、看水闸的%s", (keeper) => {
  const s = keeper === "阙明棠" ? foundationSiteCheckpoint("estate", false) : journeyCheckpoint("male", true);
  const q = s.foundationJourney;
  q.location = "estate";
  q.growth.routes.estate.prepared = true;
  q.growth.routes.estate.choice = "swift";
  q.won = q.won.filter(id => id !== "estate" && id !== "salamander");
  expect(journeyPresentation(s).speaker).toBe(keeper);
  q.won.push("estate");
  expect(journeyPresentation(s).speaker).toBe("岑霁");
});

it("药心战后与炼化后不再把已得主材描述为仍被妖兽把守", () => {
  const s = journeyCheckpoint("male", true);
  s.foundationJourney.location = "estate";
  s.foundationJourney.growth.routes.estate.prepared = true;
  s.foundationJourney.growth.routes.estate.processed = false;
  if(!s.foundationJourney.won.includes("salamander"))s.foundationJourney.won.push("salamander");
  expect(journeyPresentation(s).body).toContain("放在药案上");
  s.foundationJourney.growth.routes.estate.processed = true;
  expect(journeyPresentation(s).body).toContain("烈性已经化开");
  expect(journeyPresentation(s).speech).toContain("气息稳了");
  s.foundationJourney.growth.routes.estate.revisited = true;
  for (const [choice, wording] of [["careful", "新芽"], ["swift", "救急"]] as const) {
    s.foundationJourney.growth.routes.estate.choice = choice;
    expect(journeyPresentation(s).speech).toContain(wording);
    expect(journeyPresentation(s).body).not.toContain("腕脉");
  }
});

it("board fees and focus effects use actual costs and current combat units", () => {
  const s = journeyCheckpoint("male", true);
  s.foundationJourney.board.wins = [];
  const board = foundationBoard(s);
  expect(board.entryCost).toBe(challenges.rank1.cost);
  expect(board.next).toContain(`灵石 ${challenges.rank1.cost}`);
  expect(focusedControlDescription(s)).toBe("专御：伤害 +20、护体 +10");
  s.foundationJourney.duel = {ruleset:2, id:"rank1", hp:770, enemy:1050, turn:0, effect:"none", aid:false, combatScale:10, enemyScale:10, maxHp:770, maxEnemy:1050};
  s.treasures.equipped = ["bell"];
  s.treasures.owned.bell = 1;
  expect(foundationExchange(s, "strike")!.note).toContain("伤害 -10");
  delete s.foundationJourney.duel.combatScale;
  delete s.foundationJourney.duel.enemyScale;
  expect(focusedControlDescription(s)).toBe("专御：伤害 +2、护体 +1");
  expect(foundationExchange(s, "strike")!.note).toContain("伤害 -1");
});

it('keeps agreed contact and post-retreat dialogue consistent with progress', () => {
  const s = journeyCheckpoint('male', true);
  const q = s.foundationJourney;
  q.location = 'home'; q.whereabouts = 'home'; q.heroine.map = 'public'; q.reunion = false;
  q.contact = 'none';
  expect(journeyPresentation(s).body).toContain('等你商量');
  q.contact = 'letters';
  expect(journeyPresentation(s).body).toContain('药队收信');
  expect(journeyPresentation(s).body).not.toContain('等你商量');
  q.contact = 'station';
  expect(journeyPresentation(s).body).toContain('旅亭留信');
  q.reunion = true; q.cultivation = 400; q.heroine.expedition = false; q.epilogue = false;
  expect(journeyPresentation(s).speech).toContain('出关了');
  q.heroine.expedition = true;
  expect(journeyPresentation(s).speech).toContain('那套路标，我已认熟了');
});

it('quotes the actual armor gained from Cheng Yan’s steadying method', async () => {
  const { journeyOptions } = await import('../src/foundation-journey/view');
  const { advancePlot } = await import('../src/foundation-journey/plot');
  const { foundationPower } = await import('../src/foundation-journey/combat');
  const s = journeyCheckpoint('male', true);
  const q = s.foundationJourney;
  q.location = 'frontier'; q.rescue = 2; q.heroine.supplied = true;
  q.won.push('frontier'); q.growth.steady = 'none'; q.duel = null;
  q.growth.refined = true;
  const before = foundationPower(s).armor;
  expect(JSON.stringify(journeyOptions(s, 'journey'))).toContain('后续筑基挑战减伤 20');
  expect(foundationGoal(s)).toContain('补给已送达');
  advancePlot(s, {kind:'mentor'});
  expect(foundationPower(s).armor - before).toBe(20);
  expect(q.last).toContain('每合承伤 −20');
  expect(foundationGoal(s)).toContain('接出石室中的同伴');
  q.rescue = 2; q.growth.steady = 'practice';
  const trained = foundationPower(s).armor;
  expect(JSON.stringify(journeyOptions(s, 'journey'))).toContain('与程砚试绳');
  advancePlot(s, {kind:'mentor'});
  expect(q.rescue).toBe(3); expect(q.growth.steady).toBe('practice');
  expect(foundationPower(s).armor).toBe(trained);
  expect(q.last).toContain('已会稳脉');
});

it('reports the same circulation scale in its learning receipt and battle setup', async () => {
  const { advancePlot } = await import('../src/foundation-journey/plot');
  const s = journeyCheckpoint('male', true);
  s.foundationJourney.duel = null;
  s.foundationJourney.rescue = 0;
  advancePlot(s, {kind:'finish'});
  expect(s.foundationJourney.last).not.toContain('程砚');
  expect(s.foundationJourney.last).toContain('伤害 +50、承伤 −20');
  s.foundationJourney.duel = {ruleset:2,combatScale:10,enemyScale:10,maxHp:890,maxEnemy:2250,id:'culmination',hp:890,enemy:2250,turn:1,effect:'guard',aid:false};
  expect(foundationMoveSetup(s, 'discern')).toContain('伤害 +50、承伤 −20');
});


it("古道回营后，程砚记得谁与探索队一起回来", () => {
  const s = journeyCheckpoint("female");
  const q = s.foundationJourney;
  q.location = "frontier";
  q.rescue = 4;
  q.target = "companion";
  expect(journeyPresentation(s).speech).toContain("尹道友");
  q.target = "party";
  expect(journeyPresentation(s).speech).toContain("闻岑");
  q.rescue = 1;
  expect(journeyPresentation(s).speaker).toBe("陶泊");
  expect(journeyPresentation(s).speech).toContain("回的是几声");
});

it("独行破了归流阵再见陶泊，已救援的则仍由程砚留在外桩", () => {
  const s = journeyCheckpoint("male", true);
  const q = s.foundationJourney;
  q.won.push("culmination");
  expect(journeyPresentation(s).speaker).toBe("程砚");
  expect(journeyPresentation(s).speech).toContain("末一班船");
  q.rescue = 0;
  expect(journeyPresentation(s).speaker).toBe("陶泊");
  expect(journeyPresentation(s).speech).toContain("把船拢近些");
  expect(journeyPresentation(s).speech).not.toContain("没见人回来");
});
