import {returnName} from "./progression/revisit";
import {studyForms} from "./conclave/tide-study";
import { sites as hiddenSites } from "./progression/hidden-site-content";
import { gifts } from "./golden-reunion/gifts";
import { activityName } from "./realm-work";
import { trainingProgress } from "./qi-journey/progress-feedback";
import {ended} from "./ties/record";
import { springHarvestRoute } from "./qi-journey/valley-trial";
import { breakthroughYield, type ItemYield } from "./feedback/item-yield";
import { arrayPassage } from "./nascent-soul/array-passage";
import { isCrossingAction } from "./nascent-soul/crossing";
import { foreignLedgers } from './secret-pact/foreign-ledger';
import { medicineName } from "./golden-core/rules";
import { daoForms } from "./golden-core/lineage";
import { products } from "./workshop/catalog";
import { temperInfo } from "./workshop/state";
import { currentPractice } from "./progression/field-practice";
import { taskCompletion, type TaskCompletion } from './presentation/task-completion';
import { growthAchievements } from './presentation/growth-achievements';
import { chronicleFacts } from './proof-chronicle/content';
import { hasFact } from './proof-chronicle/rules';
import { minorAdvancement, type AdvancementPresentation } from './presentation/advancement';
import { materialStock, materialNames } from "./economy/realm";
import { retreatTimeline, retreatLetter, type RetreatTimeline } from "./presentation/retreat/timeline";
import { deliveredLetters, returnCorrespondence } from "./correspondence/digest";
import { retreatReturn } from "./retreat-return";
import { mergeBattleReceipt } from './battle-receipt';
import { techniqueReceiptAction } from './technique-receipt';
import {battleConclusion} from './battle-conclusion';
import { senseLimit } from "./spirit";
import { treasures, treasureIds } from "./treasures/catalog";
import { pactView } from "./secret-pact/view";
import { recognitionView, advancementChanges } from "./recognition/view";
import { escortPassage, oldRoadReflection } from "./recognition/escort-pressure";
import { foundationGoal } from "./foundation-journey/progression";
import { foundationBoard } from "./foundation-journey/view";
import { trialBoard } from "./world-ambition";
import { MAX_QI } from "./chapter";
import { hasFoundationRecipe } from "./foundation";
import {
  actionError,
  nextGoal,
  queueActions,
  refineCost,
  type Activity,
  type Intent,
  type State,
} from "./core";
import { expeditionGoal } from "./expedition/progression";


import { routePayoff } from "./route-payoff";
import { breakthroughPower, growthComparison, growthPower } from "./growth-feedback";
import { combatGrowth, type CombatGrowth } from "./feedback/combat-growth";
import { enrichReceipt } from "./journey-feedback";

import type { ActionProcess } from "./action-process";
import { milestoneFeedback, type MilestoneFeedback } from "./milestone-feedback";
import type { SoundCue } from "./sound-cues";
export interface ActionReceipt {
  earned?: ItemYield;
  prize?: boolean;
  battle?: true;
  escortDelivery?: { image: string; text: string };
  escortPressure?: ReturnType<typeof escortPassage>;
  completion?: TaskCompletion;
  sceneLocal?: boolean;
  marketBoard?: boolean;
  storageWork?: boolean;
  valleyHarvest?: 'lure' | 'steady' | 'press' | 'repel';
  advancement?: AdvancementPresentation;
  chroniclePouch?: true;
  qiLimit?: NonNullable<ReturnType<typeof trainingProgress>>["limit"];
  proofReply?: string;
  proof?: string[];
  retreat?: RetreatTimeline;
  retreatRevealCue?: SoundCue;
  foundationReflection?: string;
  returnImpression?: string;
  returnToStory?: boolean;
  milestone?: MilestoneFeedback;
  breakthroughPower?: ReturnType<typeof breakthroughPower>;
  combatGrowth?: CombatGrowth;
  practiceHandoff?: boolean;
  techniqueAction?: string;
  equipment?: { id: string; stage: string; artId?: string; benefit?: string };
  process?: ActionProcess;
  title: string;
  ritual:
    "break" | "refine" | "retreat" | "challenge" | "forge" | "duel" | null;
  unlocks?: string[];
  spotlight?: boolean;
  returnTo?: "relationship" | "exploration" | "world" | "gear" | "arena" | "sect" | "caravan";
  scene?: {
    from: string;
    to: string;
    body: string;
    unlocks: string[];
    chapter: "adventure" | "road" | "mist" | "world";
    place?: "valley" | "peak" | "sea";
    effect?: "windTrace";
  };
  person?: {
    name: string;
    portrait: string;
    response: string;
    relation: string;
  };
  tone: "success" | "warning" | "neutral";
  months: number;
  dutySettled?: boolean;
  fieldOutcome?: string;
  changes: { label: string; before: number; after: number; good: boolean }[];
  notes: string[];
  payoff?: string[];
  cost: string;
  next: string;
}

const ordinaryNext = "此事已了，可以继续上路或修行。";
// A read-only presentation projection. No extra roll, command, or saved field.
function baseActionReceipt(
  before: State,
  after: State,
  intent: Intent,
  inBattle = false,
): ActionReceipt | null {
  if (intent.type === "rift" || intent.type === "shadowDuel") return null;
  // The returned ticket and remaining prizes are shown at the steward’s desk.
  if (intent.type === "sectContest" && intent.action.kind === "leave" && after.sectContest.stage === "finished") return null;
  // Mail keeps its response beside the immutable letter, without replaying an old scene receipt.
  if (intent.type === "correspondence" || intent.type === "lamp" || intent.type==="ties" || intent.type==="moonPool" || intent.type === "tideCliff" || intent.type === "rivalDebt" || intent.type === "snowCase") return null;
  // The arrival and admission panels already show the outcome next to the next choice.
  if (intent.type === "qiJourney" && intent.action.startsWith("entry:") && intent.action !== "entry:contract") return null;
  if (intent.type === "qiJourney" && before.adventure.step === "ferry" &&
      before.qiJourney.narrative.motive === "unspoken" && after.qiJourney.narrative.motive !== "unspoken") return null;
  if (intent.type === "ascension" && intent.action !== "withdraw") {
    if (intent.action !== "commit") return null;
    const golden = before.realm === 1;
    const result = actionReceipt(before, after, golden ? {type:"goldenCore",action:{kind:"break"}} : {type:"break",pill:true});
    if (!result || !before.ascension) return result;
    const notes = result.notes.filter(note => note !== "闭关行功耗时一月，寿元随之流逝。");
    const ruling = notes.find(note => note.includes("成关范围"));
    result.notes = [...(ruling ? [ruling] : []), ...notes.filter(note => note !== ruling), ...before.ascension.history];
    if (after.status !== "alive") return result;
    result.spotlight = true;
    if (after.ascension) {
      result.title = "行功暂歇 · 丹药仍在";
      result.ritual = null;
      result.tone = "neutral";
      result.next = "先回应眼前之事，再接续行功。";
    } else if (after.realm === before.realm) {
      result.tone = "warning";
      if (golden) {
        result.title = "凝丹未成 · 收势再备";
        const g = after.goldenCore;
        const next = g.pills ? "已有丹药可供下次叩关。" : g.medicine ? "再用余下的芝心开炉。" : "再到凝露药圃补取芝心。";
        result.next = "先静养至伤势归零。" + next;
      } else {
        const next = after.pills ? "手边还有丹药。" : hasFoundationRecipe(after) ? "再依丹方补炼筑基丹。" : "再往青石遗府寻筑基丹。";
        result.next = `先静养，再补回 ${MAX_QI - after.qi} 修为。${next}`;
      }
      if (after.pending || after.social.scene) result.next = "先回应眼前之事，再静养伤势。";
    }
    return result;
  }
  if (
    intent.type === "expedition" ||
    before === after ||
    before.life !== after.life ||
    intent.type === "beginChapter"
  )
    return null;
  if (
    (intent.type === "adventure" && !!after.adventure.rescue) ||
    (intent.type === "artifactGrowth" && !!after.itemGrowth.golden.duel) ||
    (intent.type === "itemGrowth" && !!after.itemGrowth.trial) ||
    (intent.type === "spirit" && !!after.spirit.trial) ||
    (intent.type === "lizhao" && !!after.lizhao.duel) ||
    (intent.type === "nascentSoul" && !!(after.nascentSoul.trial || after.nascentSoul.attempt)) ||
    (intent.type === "conclave" && !!after.conclave.duel) ||
    (intent.type === "outerSea" && !!after.outerSea.duel) ||
    (intent.type === "foundationJourney" && !!after.foundationJourney.duel) ||
    (intent.type === "arenaTurn" && after.social.arena.duel) ||
    (intent.type === "arenaStart" && after.social.arena.duel)
  )
    return null;
  const effective: Intent =
    intent.type === "queueTick" && before.journey.queue[0]
      ? before.journey.queue[0].action === "refine"
        ? { type: "prepare", kind: "refine" }
        : {
            type: "advance",
            activity: before.journey.queue[0].action as Activity,
            months: 1,
          }
      : intent;
  const ritual =
    effective.type === "break"
      ? "break"
      : effective.type === "prepare"
        ? effective.kind
        : effective.type === "forge"
          ? "forge"
          : (effective.type === "challenge" && effective.mode === "fight" &&
              (after.journey.encounters[effective.place]?.attempts ?? 0) > (before.journey.encounters[effective.place]?.attempts ?? 0)) ||
              ((effective.type === "road" ||
                effective.type === "adventure" ||
                effective.type === "mist") &&
                ["challenge", "shelteredChallenge"].includes(effective.action))
            ? "challenge"
            : null;
  const changes: ActionReceipt["changes"] = [];
  const add = (label: string, a: number, b: number, lower = false) => {
    if (a !== b)
      changes.push({ label, before: a, after: b, good: lower ? b < a : b > a });
  };
  for (const [key, label] of Object.entries({
    stones: "灵石",
    herbs: "灵草",
    pills: "筑基丹",
    qi: "修为",
    foundation: "根基",
    mastery: "剑意",
    sense: "神识",
    study: "心得",
    injury: "伤势",
  })) {
    add(
      label,
      before[key as "stones"],
      after[key as "stones"],
      key === "injury",
    );
  }
  const wholeYears = before.limit % 12 === 0 && after.limit % 12 === 0;
  add(wholeYears ? "寿元上限（年）" : "寿元上限（月）", before.limit / (wholeYears ? 12 : 1), after.limit / (wholeYears ? 12 : 1));
  add(medicineName, before.goldenCore.medicine, after.goldenCore.medicine);
  add("凝丹丹药", before.goldenCore.pills, after.goldenCore.pills);
  add("化婴丹", before.nascentSoul.pills, after.nascentSoul.pills);
  add("沉纹器髓", before.itemGrowth.ore, after.itemGrowth.ore);
  add("封装器髓", before.itemGrowth.packedOre, after.itemGrowth.packedOre);
  for (const tier of [1,2,3] as const) add(materialNames[tier], materialStock(before,tier), materialStock(after,tier));
  add(
    "筑基修行",
    before.foundationJourney.cultivation,
    after.foundationJourney.cultivation,
  );
  add("神识上限", senseLimit(before.realm,before.spirit), senseLimit(after.realm,after.spirit));
  add("识海创伤", before.spirit.trauma, after.spirit.trauma, true);
  if (before.realm === 3 && after.realm === 3)
    add("婴元修为", before.nascentJourney.growth.cultivation, after.nascentJourney.growth.cultivation);
  add("金丹修行", before.outerSea.cultivation, after.outerSea.cultivation);
  add("道友信任", before.story.trust, after.story.trust);
  if(!ended(after))add("好感", before.social.affection, after.social.affection);
  add("宗门贡献", before.journey.contribution, after.journey.contribution);
  add(
    "回春散",
    before.growth.medicines.healing,
    after.growth.medicines.healing,
  );
  add(
    "清心丹",
    before.growth.medicines.clarity,
    after.growth.medicines.clarity,
  );
  add("养神丹", before.growth.medicines.spirit, after.growth.medicines.spirit);
  add("护脉丹", before.workshop.ward, after.workshop.ward);
  add("玄铁料", before.workshop.iron, after.workshop.iron);
  for (const id of treasureIds) {
    const rank = before.treasures.owned[id];
    add(rank ? `${treasures[id].name}品阶` : treasures[id].name, rank, after.treasures.owned[id]);
  }
  add("灵瓶品阶", before.journey.relics.vial, after.journey.relics.vial);
  add("灵剑品阶", before.journey.relics.sword, after.journey.relics.sword);
  // Find the retained log suffix even when the 180-entry ring is full.
  const same = (a: State["log"][number], b: State["log"][number]) =>
    a.month === b.month && a.text === b.text && a.kind === b.kind;
  let count = after.log.length;
  for (let i = 0; i < after.log.length; i++) {
    if (
      after.log
        .slice(i)
        .every((entry, j) => before.log[j] && same(entry, before.log[j]))
    ) {
      count = i;
      break;
    }
  }
  const entries = after.log.slice(0, count);
  const failed =
    effective.type === "break"
      ? after.realm === before.realm
      : effective.type === "challenge"
        ? after.journey.encounters[effective.place]?.outcome === "loss"
        : effective.type === "road" && ritual
          ? !after.adventure.road.passed
          : effective.type === "mist" && ritual
            ? after.adventure.mist.stage === before.adventure.mist.stage
            : effective.type === "adventure" && ritual
              ? after.adventure.step !== "home"
              : entries.some((entry) => entry.kind === "warning");
  const dead = after.status === "dead";
  let title =
    effective.type === "advance"
      ? `${activityName(before.realm,effective.activity,queueActions[effective.activity])}完成`
      : "行动已完成";
  if(effective.type==="followVein"&&!dead)title=returnName(effective.site)+(after.renewals?.[effective.site]?.visits===effective.visit?" · 灵脉归流":" · 途中暂歇");
  if (effective.type==="returnSite"&&!dead)title=returnName(effective.site)+(after.revisited?.[effective.site]?(effective.choice==="imprint"?" · 留印":" · 炼化余韵"):" · 途中暂歇");
  if (effective.type === "tideStudy" && !dead) {
    title = after.tideStudy?.lessons.length === effective.index+1
      ? effective.take==="core"?"候会云游 · 纳潮入丹":"候会云游 · "+studyForms[effective.form][2]+"精进"
      : "候会云游 · 行程中断";
  }
  if (effective.type === "seekSite" && !dead) {
    const site = hiddenSites[effective.site];
    const result = after.discoveries?.[effective.site];
    const outcome = result === "attuned" ? "雷纹入火种 · 离照寻蜕可走近路"
      : result === "keep" ? "留下" + site.gift
      : result === "cache" ? "以" + site.gift + "启藏"
      : result === "drink" ? "炼化" + site.gift
      : after.pending || after.social.scene ? "行功中断" : "误入虚境";
    title = site.name + " · " + outcome;
  }
  if (effective.type === "echoPractice") title = "两岸传音";
  if(effective.type==="resonate") title=effective.person+" · 传影授招";
  if (effective.type === "tideLetter") title = after.tideLetters?.[effective.stage] ? "水路回音" : "途中暂歇";
  if (effective.type === "fieldPractice" && !dead) title = effective.choice === "retreat" ? "收功入定" : after.pending || after.social.scene ? "追索暂歇" : "携机缘归来";
  if (ritual === "break")
    title =
      after.realm > before.realm
        ? "筑基已成 · 道途新启"
        : "突破未成 · 经脉受损";
  if (ritual === "refine")
    title = after.pills > before.pills ? "丹成 · 筑基丹入囊" : "炼丹中断";
  if (ritual === "retreat") title = "出关 · 根基渐稳";
  if (ritual === "forge") title = failed ? "炼器中断" : "灵器炼成";
  if (ritual === "challenge")
    title = failed ? "暂退一步 · 整备再来" : "闯关告捷";
  if (effective.type === "ascension" && effective.action === "withdraw") title = "收势调息 · 丹药仍在";
  if (dead) title = after.death && after.death.cause !== "lifespan" ? "身陨道止 · 此生落笔" : "寿元已尽 · 此行止步";
  const labels: Partial<Record<Intent["type"], string>> = {
    supplies: "补给已入囊",
    equip: "功法已装配",
    equipRelic: "灵器已装配",
    learn: "功法已习得",
    join: "拜入师门",
    duty: "师门差事 · 已领差出发",
    aid: "护持已应允",
    enqueue: "修行安排已加入",
    clearQueue: "修行安排已清空",
    choose: "你的选择已记下",
    explore: "探索有了进展",
  };
  if (!ritual && !dead && labels[effective.type])
    title = labels[effective.type]!;
  if (!dead && effective.type === "foundationJourney" && effective.action.kind === "routePrepare") {
    const route = effective.action.route;
    if (!before.foundationJourney.growth.routes[route].prepared && after.foundationJourney.growth.routes[route].prepared)
      title = "取材行装已备齐";
  }
  if (effective.type === "qiJourney" && effective.action === "entry:contract" && after.qiJourney.narrative.initiation.kit === "independent")
    title = "药队契成 · 收下散修行装";
  if (effective.type === "qiJourney" && effective.action === "pluckByRoot" && after.qiJourney.essence)
    title = "循根取草 · 凝露草已入囊";
  if (effective.type === "duty" && !dead && after.journey.duties > before.journey.duties)
    title = "师门差事 · 验收完成";
  if (effective.type === "shortLoop" && !dead && after.shortLoops.work)
    title = !before.shortLoops.work ? "坊市短差 · 已接下，待办理" : after.pending ? "坊市短差 · 暂歇待续" : "坊市短差 · 办理中";
  if (effective.type === "workshop" && !dead) {
    const order = effective.order;
    if (failed) title = "制作中断 · 未扣材料";
    else if ("relic" in order)
      title = `${products[order.relic].name} · ${temperInfo(after.workshop, order.relic).name}`;
    else if (order.product === "foundation" && after.qiJourney.cultivation.work?.kind === "alchemy")
      title = "筑基丹 · 丹液已温，待掌火";
    else if (order.product === "sword" || order.product === "vial")
      title = `${products[order.product].name} · ${before.journey.relics[order.product] ? "精炼至二阶" : "一阶入袋"}`;
    else title = `${products[order.product].name} · 已入袋`;
  }
  if (effective.type === "wayfaring" && !dead) title = after.pending ? "行程暂歇" : "御剑与行路";
  if (effective.type === "sectContest" && effective.action.kind === "reward") title = "内比奖赏已领";
  if (effective.type === "promote") title = before.realm >= 2 ? "藏阁旧籍 · 已补录" : "晋升外门 · 师门谢礼";
  if (effective.type === "mentor" && before.realm >= 2) title = "旧卷留墨";
  if (after.realm > before.realm) {
    const qi = changes.find((c) => c.label === "修为");
    if (qi) {
      qi.label = "炼气修为转化";
      qi.good = true;
    }
  }
  if (effective.type === "trainTechnique") title = "功法研修完成";
  const growthNotes = [
    "outerSea",
    "conclave",
    "equip",
    "equipRelic",
    "trainTechnique",
    "forge",
    "workshop", "itemGrowth", "artifactGrowth", "spirit", "recognition", "promote", "learn",
  ].includes(effective.type) || before.injury !== after.injury || before.realm !== after.realm || before.foundationJourney.cultivation !== after.foundationJourney.cultivation
    ? growthComparison(before, after, { breakthrough: !inBattle && effective.type !== "break", cultivation: effective.type !== "break" })
    : [];
  if (effective.type === "equipRelic" && before.journey.equipped !== after.journey.equipped && after.journey.equipped) {
    const oldPower = growthPower(before);
    const newPower = growthPower(after);
    title = `${products[after.journey.equipped].name} · 已装配`;
    growthNotes.unshift(`下场交锋：基础伤害 ${oldPower.damage} → ${newPower.damage}，基础减伤 ${oldPower.armor} → ${newPower.armor}。`);
  }
  const newlyKnown = after.journey.known.filter((id) => !before.journey.known.includes(id));
  if (newlyKnown.some((id) => after.journey.main !== id && after.journey.support !== id))
    growthNotes.push("新功法已习得；尚未装配的功法不会改变当前能力，可于功法中比较后装配。");
  for (const id of ["vial", "sword"] as const) {
    if (after.journey.relics[id] <= before.journey.relics[id] || after.journey.equipped === id) continue;
    const equipped = after.journey.equipped;
    growthNotes.push(`${equipped ? "仍由" + products[equipped].name + "出战" : "当前未装配灵器"}。装配${products[id].name}后，${id === "sword" ? "剑势才会增强交锋伤害" : "灵瓶才会护身减伤"}。`);
  }
  const advancement = advancementChanges(before, after);
  if (advancement.length) {
    if (before.realm === after.realm && !dead) title = advancement[0]!;
    growthNotes.push(...advancement);
  }
  if(effective.type === "itemGrowth" && !dead) { title=!before.itemGrowth.reinforced && after.itemGrowth.reinforced?"储物袋 · 扩容已成":after.itemGrowth.ring>before.itemGrowth.ring?"栖尘戒 · 空间已开":effective.action.kind==="reforge"?"旧器重铸":"沉井遗物"; growthNotes.push(after.itemGrowth.last); }
  if(effective.type === "spirit" && !dead) { title=after.spirit.trauma>before.spirit.trauma?"识海受创 · 调息再来":after.spirit.manual==="learned"&&before.spirit.manual!=="learned"?"分念诀已通 · 识海拓展":after.spirit.jade==="refined"&&before.spirit.jade!=="refined"?"玉髓炼化 · 神识破限":["study","refine"].includes(effective.action.kind)?"炼神准备暂歇 · 尚未取得新成果":"炼神行旅"; growthNotes.push(after.spirit.last); }
  if(effective.type === "revisit" && !dead){ title="旧地回访 · 按约补给"; growthNotes.push(after.log[0]?.text ?? ""); }
  if (effective.type === "goldenStory" && !dead) {
    title = "外海道途 · 交谈与亲历";
    const reunion = after.goldenStory.reunion;
    if (effective.action.kind === "reunion" && effective.action.action.kind === "give") title = "侧堤赠礼 · " + gifts[effective.action.action.gift].name;
    if (effective.action.kind === "reunion" && before.goldenStory.reunion.stage !== reunion.stage) {
      if (reunion.stage === "shared") title = reunion.sharing === "private" ? "险点已告知 · 底图暂留" : "安全落点已交勘界堂";
      if (reunion.stage === "resolved") title = "侧堤实测已成 · 灵脉显形";
      if (reunion.stage === "departed") title = "侧堤作别 · 归潮结系腕";
    }
    if (effective.action.kind !== "reunion" || !entries.slice(0, 4).some(entry => entry.text === after.goldenStory.last))
      growthNotes.push(after.goldenStory.last);
  }
  if(effective.type === "lizhao" && !dead){ title=after.lizhao.cleared&&!before.lizhao.cleared?"离照取药 · 机缘在手":"离照行旅"; growthNotes.push(after.lizhao.last); }
  if (effective.type === "nascentSoul" && !dead) {
    if (after.realm > before.realm) title = "元婴已成";
    else if (after.conclave.stage > before.conclave.stage) title = "金丹圆满";
    else if (effective.action.kind === 'step' && before.nascentSoul.attempt && !after.nascentSoul.attempt && !after.nascentSoul.thunder.battle && after.nascentSoul.failures > before.nascentSoul.failures) title = "凝婴行功失稳 · 本丹已耗";
    else title = isCrossingAction(effective.action.kind) ? "元婴定界" : "凝婴道途";
    growthNotes.push(after.nascentSoul.last);
  }
  if(effective.type === "conclave" && !dead){title=after.conclave.stage>before.conclave.stage?"丹元凝成 · 境界精进":after.conclave.depth>before.conclave.depth?"归潮取宝":"诸宗会谷";growthNotes.push(after.conclave.last);}
  if (effective.type === "outerSea" && !dead) {title=after.outerSea.cleared>before.outerSea.cleared?"遗迹告捷 · 机缘入手":"外海行旅";growthNotes.push(after.outerSea.last);}
  if (effective.type === "tideSurvey" && !dead) {
    title = {
      none: title,
      careful: "浅廊采药 · 循绳返渡",
      deep: "深廊辨纹 · 携材返渡",
      retreated: "潮影难辨 · 受伤返渡",
      interrupted: "潮路中断 · 行装已耗",
    }[after.tideSurvey.outcome];
    if (effective.bank) growthNotes.push(after.outerSea.last);
  }
  if (effective.type === "treasure" && !dead) {
    const action = effective.action;
    title = failed ? "宝物行程中断"
      : action.kind === "awaken" ? (action.item === "jade" ? "灵宝认主" : "通天灵宝认主")
      : action.kind === "attune" ? "灵宝 · 御使"
      : action.kind === "bond" ? "随身灵器 · 灵契"
      : action.kind === "refine" ? `${treasures[action.item].name} · 精炼完成`
      : action.kind === "commission" ? `${treasures[action.item].name} · 委托交付`
      : "宝物与拍卖会";
    growthNotes.push(after.treasures.last);
  }
  const enteringUnity = effective.type === "nascentJourney" && effective.action.kind === "prepareUnity" &&
    before.nascentJourney.growth.cultivation === 1799 && after.nascentJourney.growth.cultivation === 1800;
  if (enteringUnity) {
    title = "归一之法已定";
    growthNotes.push("元婴后期 · 归一准备。小试读数已收入修行案，静室可继续修炼至2399。");
  }
  const localPactStory = effective.type === "secretPact" && ["identityAccept", "identityDecline", "observeScale", "replyHome", "keepHome", "foreignNews", "askBoatman"].includes(effective.action);
  if (effective.type === "secretPact" && !dead) {
    const site = after.foundationJourney.location;
    if (effective.action === "identityAccept") title = "应下护药之约";
    else if (effective.action === "identityDecline") title = "婉拒护药之请";
    else if (effective.action === "observeScale") title = "沉井旧刻已拓下";
    else if (effective.action === "replyHome") title = "回信已托付药队";
    else if (effective.action === "keepHome") title = "家乡旧信已收好";
    else if (effective.action === "askBoatman") title = "陶泊说起回船货损";
    else if (effective.action === "foreignNews" && (site === "estate" || site === "snow" || site === "frontier"))
      title = foreignLedgers[site].label + "已核对";
    else title = "照玄之约";
  }
  if (effective.type === "recognition" && !dead) title = effective.action.kind === "inner" ? "回山受录" : effective.action.kind === "appoint" ? "受托任职" : effective.action.kind === "resign" ? "交还行牌" : effective.action.kind === "defer" ? "暂缓任用" : before.realm >= 2 ? "故道听铃" : "委托归来";
  if (after.social.arena.wins > before.social.arena.wins) {
    title = trialBoard(after).title;
    growthNotes.push(trialBoard(after).response);
  }
  const ranked =
    after.foundationJourney.board.wins.length >
    before.foundationJourney.board.wins.length;
  const journeyWin =
    after.foundationJourney.won.length > before.foundationJourney.won.length;
  const journeyLoss =
    effective.type === "foundationJourney" &&
    effective.action.kind === "move" &&
    !!before.foundationJourney.duel &&
    !after.foundationJourney.duel &&
    !journeyWin;
  const rescueLoss = journeyLoss && before.foundationJourney.duel?.id === "rescue";
  if (journeyLoss) title = rescueLoss ? "接应受阻 · 退回外桩" : "本场败退 · 整备再来";
  if (ranked) {
    title = `筑基试剑榜 · ${foundationBoard(after).title}`;
  } else if (journeyWin) title = effective.type === "foundationJourney" && effective.action.kind === "passGate"
    ? "离渡石阶 · 传承破局" : "挑战告捷 · 机缘入囊";
  const completedPreparation =
    !before.foundationJourney.condensation &&
    after.foundationJourney.condensation;
  const inherited =
    before.foundationJourney.inheritance !==
    after.foundationJourney.inheritance;
  if (completedPreparation) title = "周天贯流已成 · 去试长风归流";
  const chapterComplete =
    !before.foundationJourney.epilogue && after.foundationJourney.epilogue;
  if (chapterComplete) title = "长风归山 · 筑基篇终";
  if (inherited) title = "沉井传承领悟 · 装配后亲手试用";
  const cost =
    effective.type === "prepare"
      ? effective.kind === "refine"
        ? `投炉消耗：灵草 −${refineCost(before).herbs}，灵石 −${refineCost(before).stones}。所得所耗俱列于此。`
        : "闭关消耗：灵石 −8。所得所耗俱列于此。"
      : "本次得失";
  const payoff = routePayoff(before, after, intent);
  const changedRealm = !dead && after.realm > before.realm && after.realm <= 2;
  const power = changedRealm ? { before: growthPower(before), after: growthPower(after) } : null;
  return enrichReceipt(before, after, intent, {
    title,
    breakthroughPower: power ? breakthroughPower(power.before, power.after) : undefined,
    foundationReflection: effective.type === "break" &&
      after.foundationSetback && "note" in after.foundationSetback &&
      after.foundationSetback.streak !== before.foundationSetback?.streak
        ? after.foundationSetback.note : undefined,
    returnToStory: effective.type === "foundationJourney" && !before.foundationJourney.duel?.id.startsWith("rank"),
    returnTo:
      effective.type === "mentor" && before.realm >= 2 ? "sect" :
      effective.type === "secretPact" ? "world" : effective.type === "recognition"
        ? before.journey.branch === "none" ? "caravan" : "sect"
        : effective.type === "foundationJourney"
        ? before.foundationJourney.duel?.id.startsWith("rank")
          ? "arena"
          : "world"
        : undefined,
    sceneLocal: localPactStory ||
      (effective.type === "duty" && !!after.realm && !dead && after.qiJourney.cultivation.work?.kind === effective.duty && !after.pending) ||
      (effective.type === "itemGrowth" && effective.action.kind === "inspect" && after.itemGrowth.discovered) ||
      (effective.type === "nascentJourney" && !dead && !enteringUnity && !advancement.length),
    storageWork: effective.type === "itemGrowth" && ["expand", "restore", "reforge"].includes(effective.action.kind),
    spotlight:
      enteringUnity || chapterComplete ||
      completedPreparation ||
      inherited ||
      ranked ||
      journeyWin ||
      (effective.type === "secretPact" && !localPactStory) ||
      effective.type === "recognition" ||
      (effective.type === "mentor" && before.realm >= 2) ||
      effective.type === "promote" ||
      (effective.type === "choose" &&
        (before.pending?.kind === "relic" || !!before.social.scene)) ||
      (effective.type === "road" &&
        ["healPass", "cutPass", "restorePass"].includes(effective.action)) ||
      (effective.type === "mist" &&
        ["read", "illuminate"].includes(effective.action)),
    ritual,
    tone:
      dead || failed || journeyLoss
        ? "warning"
        : ritual || journeyWin
          ? "success"
          : "neutral",
    months: Math.max(0, after.month - before.month),
    changes,
    cost,
    payoff: power ? [...payoff, `同一套功法器物：基础伤害 ${power.before.damage} → ${power.after.damage}，护体 ${power.before.armor} → ${power.after.armor}。下一程仍按实际敌人与招式结算。`] : payoff,
    notes: [
      ...(power && after.realm === 1
        ? [
            `筑基护体：交锋基础减伤 ${power.before.armor} → ${power.after.armor}，基础伤害 ${power.before.damage} → ${power.after.damage}（招式另计）。`,
          ]
        : []),
      ...payoff,
      ...growthNotes,
      ...entries.filter((entry) => effective.type !== "nascentSoul" || dead || (entry.text !== after.nascentSoul.last && entry.text !== "此番行事耗时一月，寿元随之流逝。")).slice(0, 4).map((entry) => entry.text),
    ],
    next: rescueLoss || (journeyLoss && before.foundationJourney.duel?.id === "rank2") ? "" : localPactStory ? "" : effective.type === "secretPact" && !dead ? pactView(after).next : effective.type === "recognition" && !dead ? recognitionView(after).next : ranked
      ? foundationBoard(after).next
      : effective.type === "foundationJourney" && !dead
        ? foundationGoal(after)
        : dead
          ? "确认后回看修行履历，可读取存档或另启新程。"
          : after.pending || after.social.scene
            ? "眼前还有一桩事，收起此页便可回应。"
            : ritual === "break"
              ? after.realm
                ? `境界已从炼气晋升筑基，炼气修为已转化为新境界（归零并非损失）。${expeditionGoal(after) || "功法通达与灵器精炼已开放，回到当前行路查看后续目标。"}`
                : "先养伤、补回修为，再炼丹或闭关固本；准备好后可以再次突破。"
              : ritual === "refine"
                ? failed
                  ? "材料仍在，处理眼前之事后可重新安排炼制。"
                  : "丹药已收入行囊。修为满 360 后可叩关，每次必消耗一枚；失败后可依丹方补炼。"
                : ritual === "challenge" && failed
                  ? "线索仍在。查看当前挑战提示，提升实力或寻求帮助后再来。"
                  : ordinaryNext,
  });
}

function addGrowthAchievements(before:State,after:State,receipt:ActionReceipt) {
  const earned=growthAchievements(before,after);
  receipt.unlocks=[...new Set([...(receipt.unlocks ?? []),...earned.unlocks])];
  for(const row of earned.changes)if(!receipt.changes.some(c=>c.label===row.label))receipt.changes.push(row);
  return receipt;
}
export function actionReceipt(before:State,after:State,intent:Intent):ActionReceipt|null {
  if (intent.type === 'proofChronicle' && after.status === 'alive') return null;
  const battle=battleConclusion(before,after,intent);
  const receipt=baseActionReceipt(before,after,intent,!!battle);
  if(battle) {
    const result = mergeBattleReceipt(before,after,battle,receipt);
    if (before.qiJourney.valleyTrial && before.qiJourney.preparations[1]?.medicine === 2 &&
        after.qiJourney.preparations[1]?.medicine === 3 && intent.type === 'qiJourney') {
      const route = intent.action !== 'valley:harvest' ? 'repel' : springHarvestRoute(before) ?? 'steady';
      if (before.social.gender !== 'female') result.valleyHarvest = route;
      const ending = {press:'你趁蛇首退开取到草根', lure:'青蟒循香游向下游', steady:'你辨清泉涌，稳住脚下', repel:'青蟒退入深潭'}[route];
      const study = after.study - before.study;
      result.notes = result.notes.map(note => note === battle.body
        ? `${ending}，药草已连根收妥。药谷守势 · 气势上限 +6。${study > 0 ? `收势心得 +${study}。` : ''}`
        : note);
    }
    if (before.itemGrowth.golden.duel?.kind === 'claim' && after.injury > before.injury && !after.itemGrowth.golden.duel) {
      result.next = '回药船点验行装。伤势不超过2便可再备一程，也可以先养伤。';
    }
    if (before.lizhao.duel?.kind === 'han' && after.lizhao.pursuit === 'defeated') {
      result.next = '韩砺舟已收刀。走近他，决定如何处置这份雇契。';
    }
    // A final winning exchange can also earn a milestone (for example a crown).
    // Preserve the battle outcome and costs while presenting that achievement.
    result.milestone = milestoneFeedback(before,after);
    result.advancement = minorAdvancement(before, after);
    if (result.advancement) result.spotlight = true;
    // Formal tribulation has its own scene-local climax. A forced result modal
    // would cover that animation while its timer runs underneath.
    if (before.nascentSoul.thunder.battle?.kind === 'tribulation' && after.status === 'alive') {
      result.spotlight = false;
      result.ritual = null;
    }
    return addGrowthAchievements(before,after,result);
  }
  if (receipt && (
    intent.type === "foundationJourney" && intent.action.kind === "ferryOutcome" &&
      after.status === "alive" && before.foundationJourney.ferryOutcome !== after.foundationJourney.ferryOutcome ||
    intent.type === "outerSea" && (
      intent.action.kind === "auctionNews" && !before.treasures.goldenKnown && after.treasures.goldenKnown ||
      intent.action.kind === "readGuildChart" && !before.outerSea.guildChart && after.outerSea.guildChart
    )
  )) {
    // Each discovery is shown at the scene's hotspot.
    receipt.sceneLocal = true;
  }
  if(receipt?.next === ordinaryNext && after.status==="alive") {
    const live = after.qiJourney.duel ?? after.qiJourney.narrative.duel ??
      after.expedition.duel ?? after.foundationJourney.duel ?? after.goldenCore.duel ??
      after.outerSea.duel ?? after.conclave.duel ?? after.lizhao.duel ??
      after.sectContest.duel ?? after.nascentJourney.people?.duel;
    if(live && live.turn>0) {
      if(receipt.title==="行动已完成") receipt.title="第 "+live.turn+" 合 · 交锋结果";
      receipt.next="交锋未结束。回到战场，留意对手下一合的起势。";
    }
  }
  // 采根时现场已逐步显示结果。结束、受伤及收手仍由结算回执交代。
  if (receipt && intent.type === "qiJourney" && before.qiJourney.cultivation.work?.kind === "herb" &&
      after.qiJourney.cultivation.work?.kind === "herb" && !receipt.milestone && !receipt.advancement)
    receipt.sceneLocal = true;
  if(receipt && after.qiJourney.cultivation.work?.kind==='alchemy' && !before.qiJourney.cultivation.work){
    receipt.title='主辅药已入炉 · 请亲手掌火';receipt.ritual=null;receipt.process=undefined;receipt.spotlight=false;receipt.notes=[after.qiJourney.cultivation.last];receipt.next='进入丹炉现场，调节火候、析药、调和与成丹。';
  }
  if(receipt && before.qiJourney.cultivation.work && !after.qiJourney.cultivation.work){
    receipt.dutySettled = ['herbs','watch','copy'].includes(before.qiJourney.cultivation.work.kind);
    receipt.title=after.crafted>before.crafted?'筑基丹 · 开炉成丹':after.qiJourney.cultivation.relic&&!before.qiJourney.cultivation.relic?'遗府封纹 · 破禁成功':after.qiJourney.cultivation.middle&&!before.qiJourney.cultivation.middle?'炼气中期 · 小周天贯通':after.qiJourney.cultivation.roots>before.qiJourney.cultivation.roots?'玉髓芝已收入药匣':after.journey.duties>before.journey.duties?'师门委托 · 验收完成':'收势退回';
    receipt.spotlight=true;receipt.notes=[after.qiJourney.cultivation.last];
    if (receipt.title === '收势退回') receipt.next='本次未领取成果；可以休整后重新尝试。';
    if (before.qiJourney.cultivation.work.kind === "relic" && after.pending?.kind === "relic") {
      if (after.qiJourney.cultivation.relic) {
        receipt.next = after.story.choice === "missed" ? "取丹时也记得拓下丹方。" : "匣里只有一枚丹药。该留给谁，听听陆迟怎么说。";
      } else {
        receipt.title = "封丹阵未解";
        receipt.next = "丹匣还在石台上。可再试一次，也可退出遗府。";
      }
    }
    if (receipt.title === '收势退回' && before.qiJourney.cultivation.work.kind === 'alchemy' && intent.type === 'qiJourney' && intent.action !== 'cultivation:withdraw') {
      receipt.title='筑基丹 · 这一炉毁了';receipt.tone='warning';receipt.next='丹方仍在。下炉要另备玉髓芝与辅药。';
    }
    if (receipt.title === '收势退回' && ['herbs','watch','copy'].includes(before.qiJourney.cultivation.work.kind) && intent.type==='qiJourney' && intent.action!=='cultivation:withdraw') {
      receipt.title=before.realm ? '山门阵务 · 暂歇' : '师门差事 · 未能交付';receipt.tone='warning';receipt.next=before.realm ? '守阵人已经接手。已用年月与材料不退，灵石和贡献暂不结算。' : '本次没有报酬与贡献；已用年月不退，休整后可以重新领差。';
    }
  }
  if(receipt && intent.type==='qiJourney' && before.qiJourney.cultivation.work && after.qiJourney.cultivation.work && ['herbs','watch','copy'].includes(after.qiJourney.cultivation.work.kind)){
    const progressed=after.qiJourney.cultivation.work.progress>before.qiJourney.cultivation.work.progress;
    receipt.title=(before.realm ? '山门阵务' : '师门差事') + (progressed ? ' · 办理中' : ' · 判断失误');
    receipt.tone=progressed?'neutral':'warning';receipt.notes=[after.qiJourney.cultivation.last];
    receipt.next='差事仍未交清；看清现场再应对，也可以收手退回。';
  }
  if(receipt && intent.type==='shortLoop' && before.shortLoops.work && !after.shortLoops.work){
    const def=before.shortLoops.work.def;
    if((after.shortLoops.completed[def]??0)===(before.shortLoops.completed[def]??0)){
      const returned=intent.action==='leave';
      receipt.title=returned?'坊市短差 · 已交还未完活计':'坊市短差 · 失手未交成';
      receipt.tone=returned?'neutral':'warning';receipt.notes=[after.shortLoops.last];
      receipt.next='本次不领工钱，已用物资与年月不退；疲累保留，每过一月减1，可休整后再接。';
    }
  }
  if(receipt && after.month>before.month && intent.type==='advance'){
    const span=after.month-before.month;
    const age=(n:number)=>`${Math.floor(n/12)}岁${n%12?`又${n%12}月`:''}`;
    const season=(month:number)=>['春','夏','秋','冬'][Math.floor((month%12)/3)];
    const passage = span < 12 && season(before.month) === season(after.month) ? `仍是${season(after.month)}日，` : `${season(before.month)}去${season(after.month)}来，`;
    receipt.notes.unshift(`${passage}实际过去${span>=12?`${Math.floor(span/12)}年`:''}${span%12?`${span%12}个月`:''}。年龄 ${age(before.age)} → ${age(after.age)}。`);
  }
  if (receipt) receipt.retreat = retreatTimeline(before, after, intent);
  if (receipt && intent.type === "advance" && intent.activity === "cultivate") {
    if (intent.until && before.realm === 2 && after.status === "alive" && !after.pending && !after.social.scene) {
      const meetingArrived = !before.outerSea.reminded && after.outerSea.reminded;
      receipt.spotlight = true;
      receipt.title = meetingArrived ? "闭关收功 · 会期来信" : "闭关收功";
      receipt.next = meetingArrived ? after.outerSea.last : nextGoal(after);
      if (meetingArrived) receipt.retreatRevealCue = "signal-reply";
    }
    const arrived = deliveredLetters(before, after);
    const returnNotes = retreatReturn(before, after, arrived);
    if (returnNotes.length) {
      receipt.notes = [receipt.notes[0]!, ...returnNotes];
      receipt.returnImpression = returnNotes.join(" ");
    }
    if (returnNotes.length && after.realm === 1) receipt.next = foundationGoal(after);
    if (receipt.retreat && !after.pending && !after.social.scene && before.realm === after.realm) {
      const letter = retreatLetter(arrived, after.month);
      if (letter) receipt.retreat.letter = letter;
    }
    receipt.notes.push(...returnCorrespondence(before, after, arrived));
  }
  if (receipt) {
    if (after.status === "alive" && before.realm === 1 && after.realm === 2) {
      const name = after.daoLineage ? daoForms[after.daoLineage.form].name : "金丹";
      receipt.title = name + "已成 · 云壁之外";
      receipt.next = after.goldenStory.direction === "none"
        ? "先在行前居问明外海去向，再以丹元护体越过云壁。"
        : "以丹元护体独自越过云壁，踏上外海道途。";
      receipt.tone = "success";
    }
    if (after.status === "alive" && !before.nascentSoul.emerged && after.nascentSoul.emerged) {
      receipt.title = "元婴初成 · 出关报平安";
      receipt.next = "去庭前礼案选定礼数，再到古渡查看潮隙。";
      receipt.tone = "success";
    }
    receipt.advancement = minorAdvancement(before, after);
    if (receipt.advancement) {
      receipt.spotlight = true;
      receipt.title = `${receipt.advancement.to} · 境界精进`;
      receipt.next = receipt.advancement.use;
      receipt.tone = "success";
    }
    if (receipt.retreat && receipt.retreat.months > 1) {
      const meetingArrived = !before.outerSea.reminded && after.outerSea.reminded;
      const blocked = intent.type === "advance" && actionError(after, "cultivate");
      if (intent.type === "prepare" || receipt.retreat.months < receipt.retreat.requestedMonths ||
          after.status !== "alive" || after.pending || after.social.scene ||
          receipt.tone === "warning" || blocked || meetingArrived) receipt.spotlight = true;
      if (meetingArrived) receipt.next = after.outerSea.last;
      else if (blocked && after.status === "alive" && !after.pending && !after.social.scene && !receipt.advancement &&
        !(intent.type === "advance" && intent.until && before.realm === 2))
        receipt.next = blocked;
    }
    receipt.techniqueAction = techniqueReceiptAction(before, after);
    receipt.combatGrowth = combatGrowth(before, after);
    receipt.milestone = milestoneFeedback(before, after);
    if (receipt.milestone?.kind === 'manual' && intent.type === 'learning' &&
        !before.journey.learning.book && after.journey.learning.book && after.journey.main === receipt.milestone.item && after.realm === 0) {
      receipt.practiceHandoff = true;
    }
    if (receipt.milestone) receipt.spotlight = true;
  }
  if (receipt && intent.type === 'goldenStory' && intent.action.kind === 'reunion') {
    const action = intent.action.action.kind;
    const stage = after.goldenStory.reunion.stage;
    if (receipt.milestone?.kind === 'reunion' && action === 'meet' ||
        action === 'plan' && stage === 'planned' ||
        action === 'anchor' && stage === 'anchored' ||
        intent.action.action.kind === "cross" && intent.action.action.signal &&
          after.goldenStory.reunion.mistakes > before.goldenStory.reunion.mistakes ||
        (action === 'cross' || action === 'useAbility') && stage === 'resolved' ||
        (action === 'share' || action === 'give') && stage === 'shared') receipt.sceneLocal = true;
  }
  if (receipt && intent.type === "goldenStory" &&
      (intent.action.kind === "measure" ||
       (intent.action.kind === "practice" && after.status==="alive" && !after.pending && !after.social.scene &&
         after.goldenStory.teachings.length > before.goldenStory.teachings.length) ||
       (after.goldenStory.practice &&
      (intent.action.kind === "ask" || intent.action.kind === "practice")))) {
    receipt.sceneLocal = true;
  }
  if (receipt && intent.type === "qiJourney" && intent.action.startsWith("cave:") &&
      before.qiJourney.narrative.location === "cave" && after.qiJourney.narrative.location === "cave" &&
      !after.qiJourney.narrative.duel && !after.pending && !after.social.scene && after.status === "alive" &&
      before.qiJourney.narrative.last !== after.qiJourney.narrative.last) {
    receipt.sceneLocal = true;
  }
  if (receipt && intent.type === "qiJourney" && intent.action === "origin:sect" &&
      !before.qiJourney.narrative.sectBriefed && after.qiJourney.narrative.sectBriefed) {
    receipt.sceneLocal = true;
  }
  if (receipt && intent.type === "lizhao" && (!after.lizhao.recipeVerified || after.lizhao.pilot) &&
      (intent.action.kind === "verify" || intent.action.kind === "assay")) {
    receipt.sceneLocal = true;
  }
  if (receipt && intent.type === "lizhao" && (
    intent.action.kind === "pilot" && !!after.lizhao.pilot ||
    intent.action.kind === "allocate" && before.lizhao.allocation !== after.lizhao.allocation ||
    intent.action.kind === "rumor" && before.lizhao.pursuit === "rumor" && after.lizhao.pursuit === "warned"
  )) receipt.sceneLocal = true;
  if (receipt && intent.type === "qiJourney" && intent.action.startsWith("commission:") &&
      !before.qiJourney.essence && after.status === "alive" && !after.pending && !after.social.scene &&
      !receipt.milestone && !receipt.advancement &&
      after.qiJourney.commissions.length === before.qiJourney.commissions.length + 1)
    receipt.sceneLocal = true;
  if (receipt && intent.type === "qiJourney" && intent.action === "markSpring") receipt.sceneLocal = true;
  if (receipt && (intent.type === "arenaRace" || intent.type === "bridgeHaul" || intent.type === "teachCart")) receipt.sceneLocal = true;
  if (receipt && intent.type === "arenaScout" && !receipt.milestone && !receipt.advancement &&
      after.social.arena.scouted.includes(after.social.arena.wins)) receipt.sceneLocal = true;
  // The boat crew demonstrates this same reading directly on the water.
  if (receipt && intent.type === "nascentSoul" && intent.action.kind === "crossing" &&
      before.nascentSoul.crossing.focus !== after.nascentSoul.crossing.focus &&
      before.month === after.month && !after.pending && after.status === "alive" &&
      !receipt.milestone && !receipt.advancement && arrayPassage(after)?.ready)
    receipt.sceneLocal = true;
  // The courtyard shows each choice in context and the meal opens its own dialogue.
  if (receipt && !receipt.milestone && intent.type === 'nascentSoul' &&
      (intent.action.kind === 'covenant' || (intent.action.kind === 'ceremony' &&
        (intent.action.choice === 'discuss' || intent.action.choice === 'meal')))) receipt.sceneLocal = true;
  if (receipt && intent.type === 'nascentSoul' && intent.action.kind === 'trialMove' &&
      before.nascentSoul.trial && !after.nascentSoul.trial && !after.nascentSoul.trialWon)
    receipt.sceneLocal = true;
  if (receipt && intent.type === 'wayfaring' && intent.action.kind === 'study' &&
      before.wayfaring.swordFlight === 'none' && after.wayfaring.swordFlight === 'practiced') receipt.sceneLocal = true;
  if (receipt && intent.type !== 'queueTick' && after.qiJourney.cultivation.work?.kind === 'alchemy' && !receipt.milestone && !receipt.advancement) receipt.sceneLocal = true;
  if (receipt && intent.type === "qiJourney" && intent.action.startsWith("cultivation:") &&
      (after.qiJourney.cultivation.work?.kind === "circulation" ||
       after.qiJourney.cultivation.work?.kind === "relic") && !receipt.milestone && !receipt.advancement)
    receipt.sceneLocal = true;
  if (receipt && after.realm && intent.type === "qiJourney" && intent.action.startsWith("cultivation:") &&
      after.qiJourney.cultivation.work && ["watch", "herbs", "copy"].includes(after.qiJourney.cultivation.work.kind) &&
      !receipt.milestone && !receipt.advancement) receipt.sceneLocal = true;
  // The pact scene already shows the opening and each exchange while there is another move to choose.
  if (receipt && intent.type === 'secretPact' && after.secretPact.hazard) receipt.sceneLocal = true;
  if (receipt && intent.type === "foundationJourney" &&
      ["journeyPurpose", "sideInvestigate", "sideResolve", "revisit", "sister", "reuniteSister", "consent", "evidence"].includes(intent.action.kind)) {
    receipt.sceneLocal = true;
  }
  // The medicine bench and the returning boat keep their own receipts in view.
  if (receipt && after.status === "alive" && !after.pending && !after.social.scene &&
      !receipt.milestone && !receipt.advancement && (
        (intent.type === "estateLife" && (
          (["cuttings", "packets", "dry", "cool", "separate"].includes(intent.action) && after.estateLife.work?.kind === "medicine") ||
          (before.estateLife.work?.kind === "medicine" && after.estateLife.completed.medicine > before.estateLife.completed.medicine)
        )) ||
        (intent.type === "revisit" && (intent.action.offer === "netHerbs" || intent.action.offer === "netIron"))
      )) receipt.sceneLocal = true;
  if (receipt) {
    // A milestone keeps its own climax; only task commands may claim task facts.
    if (!receipt.milestone && !receipt.advancement && ['estateLife', 'shortLoop', 'qiJourney', 'duty', 'recognition', 'explore', 'road', 'mist'].includes(intent.type))
      receipt.completion = taskCompletion(before, after);
    if (intent.type === "mentor" && before.realm >= 2 && after.journey.mentor && !before.journey.mentor) {
      receipt.next = "新弟子在那行字旁端端正正写下一个「谢」字。";
      if (after.outerSea.location !== "home") receipt.next = "你把这一页夹在回信里，托人捎回听松。";
    }
    if (intent.type === "fieldPractice" && after.status === "alive" && !receipt.milestone) {
      const field = currentPractice(after);
      if (field?.p.choice === intent.choice && !currentPractice(before)?.p.choice) {
        const sought = intent.choice === "seek";
        const outcome = sought ? field.discovery : "你将这一缕气机收归体内。再睁眼时，旧迹已经散去。";
        const title = field.path.name + (sought ? " · 追索有成" : " · 收功入定");
        receipt.fieldOutcome = title;
        if (!receipt.advancement) {
          receipt.completion = { title, outcome, next: sought ? field.path.prize : "此处机缘已化入修为。" };
          receipt.notes = receipt.notes.filter(note => !note.startsWith(field.path.journey) && !note.startsWith(field.path.name));
        } else if (sought) receipt.fieldOutcome += "。"+field.path.prize;
      }
    }
    if (receipt.completion) {
      receipt.spotlight = true;
      receipt.tone = 'success';
      receipt.title = receipt.completion.title;
      receipt.next = receipt.completion.next;
      // The road and mist journals prefix this same outcome with a scene title.
      const { outcome } = receipt.completion;
      const sceneLog = intent.type === "road" || intent.type === "mist" ? after.log[0]?.text : undefined;
      receipt.notes = receipt.notes.filter(note =>
        note !== outcome && !(note === sceneLog && note.endsWith("：" + outcome)),
      );
    }
    if (intent.type === "recognition") {
      if (before.realm >= 2 && "tier" in intent.action && intent.action.tier === 0 &&
          after.month === before.month + 1 && !after.pending && !after.social.scene && after.status === "alive") {
        receipt.next = "";
        receipt.notes = receipt.notes.filter(note => !note.startsWith("故道重游耗时"));
      }
      receipt.escortPressure = escortPassage(before, after, intent.action);
      if (receipt.escortPressure) {
        receipt.title = "山口药队 · 灵貂退避";
        receipt.next = before.realm >= 2 ? oldRoadReflection(before, "skill") : receipt.completion ? "药工收好交接签：“下回几时起行？”往后可循熟路简办。" : "一行人穿过山口，药篓如数交清。";
        receipt.notes = receipt.notes.filter(note => note !== after.recognition.last);
      }
    }
  }
  if (receipt && after.status === "alive" && intent.type === "treasure" &&
      (intent.action.kind !== "wait" || !after.pending && !after.social.scene) &&
      ["catalog", "wait", "bid", "pass", "budget", "enter"].includes(intent.action.kind)) {
    if (receipt.milestone || receipt.advancement) receipt.notes = [...new Set(receipt.notes)];
    else receipt.sceneLocal = true;
  }
  if (receipt && intent.type === "shortLoop" && after.status === "alive" && !receipt.advancement && !receipt.milestone)
    receipt.marketBoard = true;
  if (receipt && hasFact(after, 'pouch') && !hasFact(before, 'pouch')) receipt.chroniclePouch = true;
  if (receipt && after.realm > before.realm) {
    const detail = after.realm === 1 ? chronicleFacts.foundation[2] : after.realm === 2 ? chronicleFacts.golden[2] : chronicleFacts.nascent[2];
    receipt.proof = [detail];
    if (after.realm === 2) {
      const voices = after.proofChronicle?.goldenVoices ?? [];
      const heroine = after.foundationJourney.heroine;
      if (heroine.meeting !== 'none' && heroine.map !== 'none' && voices.length) {
        receipt.proofReply = voices[0];
        receipt.proof.push(...voices.slice(1));
      } else {
        if (hasFact(after, 'shareCharts')) receipt.proofReply = '案上留了一页给同道查用，信件和私记都收回匣里。';
        if (hasFact(after, 'sealCharts')) receipt.proofReply = '你将自己的行记收回匣里。先前与人说定的旧约，仍照原话交接。';
        receipt.proof.push(...voices);
      }
    }
  }
  if (receipt && after.status === "alive" && !receipt.milestone && !receipt.advancement &&
      !receipt.equipment && !receipt.sceneLocal && receipt.tone !== "warning") {
    if (intent.type !== "workshop") receipt.earned = breakthroughYield(before, after);
    if (receipt.earned) {
      receipt.tone = "success";
      if (receipt.next === ordinaryNext) receipt.next = "";
    }
    if (receipt.completion || intent.type === "promote") receipt.prize = true;
    if (intent.type === "sectContest" && intent.action.kind === "reward" &&
        after.sectContest.claimed > before.sectContest.claimed) {
      receipt.prize = true;
      receipt.tone = "success";
      receipt.next = after.goldenCore.medicine > before.goldenCore.medicine
        ? "带凝露芝心到合药炉，可自行守炉或委托丹师合药。"
        : intent.action.reward === "medicine" ? products.healing.hint : "所得灵草可留作炼药或温养法器。";
      if (after.goldenCore.champion === "pending") receipt.next += "魁首培养还可在凝丹灵地与一次护持中择一。";
    }
  }
  if (receipt && intent.type === "qiJourney" && !receipt.milestone && !receipt.advancement) {
    const progress = trainingProgress(before, after, intent.action);
    if (progress) {
      receipt.title = progress.title;
      if (progress.limit) receipt.qiLimit = progress.limit;
    }
  }
  if (receipt && intent.type === "foundationJourney" && intent.action.kind === "wakeCore" &&
      before.qiJourney.people.core && !after.qiJourney.people.core && before.month === after.month) {
    receipt.title = "阵枢复转 · 省下一月";
    receipt.tone = "success";
  }
  if (receipt && intent.type === "qiJourney" && !before.qiJourney.breathStone && after.qiJourney.breathStone) {
    receipt.title = "听息悟法";
    receipt.tone = "success";
    receipt.sceneLocal = true;
  }
  if (receipt && intent.type === "qiJourney" && !before.qiJourney.highWater && after.qiJourney.highWater) {
    receipt.title = after.qiJourney.highWater.action === "flood:span" ? "两崖通索" : "柳岸通车";
    receipt.tone = "success";
    receipt.sceneLocal = true;
  }
  return receipt ? addGrowthAchievements(before,after,receipt) : null;
}
