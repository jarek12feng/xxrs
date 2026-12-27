import { consumeTemper, formationMonths, temperError, temperMonths, temperNotice, type LineageForm } from "./lineage";
import { cloudAid, deliveredSupplies, type CloudHelp } from "../secret-pact/cloud-rescue";
import { pactSupplies } from "../secret-pact/values";
import { startRealmBattle, type ArtContext, type CombatArt } from "../combat";
import { realmPrice, materialError, materialText, spendMaterials } from "../economy/realm";
import { inspectInteraction } from "../story-interactions";
import { settleResources } from "../economy";
import { quoteMedicineUse } from "../medicines";
import { advanceMonths } from "../timeline";
import { breakthroughRuling, goldenBreakthroughDetails, goldenChance, goldenBreakthroughError, goldenSuccess } from "../progression";
import { executeBattleAction } from "../combat";
import type { State } from "../world";
import type { Move } from "../expedition/content";
import {moonArt} from "../foundation-journey/moon/combat";
import {openRival} from "../combat/rivals";
import {rivalExchange} from "../combat/rival-exchange";
import { chainWindow, gameArtContext, gameArtError } from "../combat/game";
import { foundationPower } from "../foundation-journey/power";
import { gardenCues } from "./garden-cues";
import { breakthroughBrew, breakthroughSite } from "../workshop/breakthrough";
import { medicineRoute } from "./preparation";
export type GoldenAction =
  | {
      kind:
        | "prepare"
        | "fight"
        | "withdraw"
        | "take"
        | "guard"
        | "break"
        | "surveyCloudSteps";
    }
  | { kind: "farShore" | "farShoreBySteps"; rescue?: CloudHelp }
  | { kind: "route"; route: "share" | "alone" }
  | { kind: "move"; move: Move; art?: CombatArt }
  | { kind: "temper"; form: LineageForm }
  | { kind: "brew"; method: "self" | "commission" }
  | { kind: "site"; site: "rented" | "repaired" | "sect" }
  | { kind: "champion"; reward: "haven" | "guard" };
export const medicineName = "凝露芝心";
export function awardContestMilestones(s: State, previous: number) {
  const g = s.goldenCore;
  const gifts: string[] = [];
  if (previous < 1 && s.sectContest.best >= 1) {
    s.stones += 240;
    s.workshop.ward++;
    gifts.push("修行资助灵石 240、护脉丹 1");
  }
  if (previous < 2 && s.sectContest.best >= 2) {
    g.contestMedicine = true;
    g.medicine++;
    gifts.push(`${medicineName} 1 份，结丹主药已入囊`);
  }
  if (previous < 3 && s.sectContest.best >= 3) {
    g.champion = "pending";
    gifts.push("魁首培养：可在凝丹灵地与一次护持中择一");
  }
  return gifts.join("；");
}
const occupied = (s: State) =>
  s.status !== "alive" ||
  !!s.pending ||
  !!s.social.scene ||
  !!s.social.arena.duel ||
  !!s.foundationJourney.duel ||
  !!s.expedition.duel ||
  !!s.qiJourney.node ||
  !!s.sectContest.duel ||
  !!(s.treasures.auction?.entered && !s.treasures.auction.closed);
export { goldenChance } from "../progression";
export function goldenFoe(s: State) {
  const shared = s.goldenCore.route === "share";
  return {
    hp: shared ? 112 : 145,
    attack: shared ? 23 : 27,
    pattern: ["guard", "discern", "strike"] as const,
    coreOpen: false,
  };
}
export function goldenGardenCue(s: State) {
  const pattern = goldenFoe(s).pattern;
  return gardenCues[pattern[(s.goldenCore.duel?.turn ?? 0) % pattern.length]!];
}
export function gardenArtContext(s: State): ArtContext | null {
  const d = s.goldenCore.duel;
  if (!d) return null;
  const pattern = goldenFoe(s).pattern;
  return {
    ...gameArtContext(s, {
      dueling:d.rival?.pools,
      chain: chainWindow(d, d.maxHp ?? foundationPower(s).hp),
      opponent: "array", terrain: "wet", previous: d.effect,
      tell: pattern[d.turn % pattern.length]!,
    }),
    exposedRoots: d.effect === "strike",
  };
}
function gardenArtError(s: State, move: Move, art: CombatArt) {
  if (typeof art !== "string" || !art) return "未知招式";
  return gameArtError(gardenArtContext(s), move, art);
}
export function goldenExchange(s: State, move: Move, art?: CombatArt) {
  if (art !== undefined && gardenArtError(s, move, art)) return null;
  return s.goldenCore.duel
    ? rivalExchange(s,"护圃木鹿", {
        move,
        art: art ? { id: art, context: gardenArtContext(s)! } : undefined,
        encounter: goldenFoe(s),
        counterplay: { foe: "array", realm: s.realm },
        battle: s.goldenCore.duel,
        effect: s.goldenCore.duel.effect,
        arrayCore: true,
        adjustments:[...moonArt(s,move,s.goldenCore.duel),
          ...(move==="discern" && s.goldenCore.duel.effect==="guard" && s.goldenCore.duel.turn%3===1
            ? [{phase:"exchange" as const,damage:0,incoming:-5,note:"稳住身形，循蹄印避开伏根，承伤 −5。"}]:[])],
        power: foundationPower(s),
      })
    : null;
}
export function gardenRound(s: State, move: Move, art?: CombatArt) {
  const d = s.goldenCore.duel;
  return d && executeBattleAction(d, s.herbs, { turnLimit: 16, resolution: "simultaneous" }, () => goldenExchange(s, move, art));
}
export function goldenQuote(s: State, a: GoldenAction) {
  const g = s.goldenCore,
    q = s.foundationJourney;
  let stones = 0,
    herbs = 0,
    ward = 0,
    months = 0,
    benefit = "",
    error = "";
  if (
    ![
      "prepare",
      "fight",
      "withdraw",
      "take",
      "guard",
      "temper",
      "break",
      "farShore",
      "farShoreBySteps",
      "surveyCloudSteps",
      "route",
      "move",
      "brew",
      "site",
      "champion",
    ].includes(a.kind)
  )
    error = "未知凝丹操作";
  if ("art" in a && a.art !== undefined)
    error ||= a.kind === "move" ? gardenArtError(s, a.move, a.art) : "招式只可用于药圃交锋";
  if ("rescue" in a) {
    const aid = a.rescue && cloudAid(s, a.rescue);
    if (!aid || a.kind !== (aid.steps ? "farShoreBySteps" : "farShore"))
      error ||= "吊索已不在眼前，或这条路与接应的情形不合";
  }
  if (occupied(s)) error = "先处理眼前之事或结束其他交锋";
  else if (s.realm < 1 || q.cultivation < 200)
    error = "筑基中期后再筹备凝丹机缘";
  if (g.duel) {
    if (
      a.kind === "withdraw" ||
      (a.kind === "move" && ["guard", "strike", "discern"].includes(a.move))
    )
      return { stones, herbs, ward, months, error, materialCount: 0 };
    error ||= "先结束药圃交锋";
  } else if (a.kind === "move") error ||= "尚未开始药圃交锋";
  if (s.realm >= 2 && !["farShore", "farShoreBySteps", "surveyCloudSteps"].includes(a.kind))
    error ||= "金丹已成，先越过云壁试用新能力";
  if (a.kind === "champion") {
    if (g.champion !== "pending" || !["haven", "guard"].includes(a.reward))
      error ||= "没有待选的魁首培养";
    if (a.reward === "haven" && g.site !== "none")
      error ||= "已有可反复使用的灵地，可选择护持培养";
  } else if (a.kind === "prepare") {
    stones = 12;
    herbs = 2;
    months = 2;
    if (g.expedition !== "idle" || g.medicine + g.pills > 0)
      error ||= "已有主药或成丹，先完成眼前准备";
    if (q.cultivation < 400 || !q.growth.refined)
      error ||= "先完成灵元凝练并修至筑基后期，再赴凝露药圃";
    if (q.location !== "home") error ||= "先回听松行前居整理远行物资";
  } else if (a.kind === "route") {
    months = 1;
    if (g.expedition !== "prepared" || !["share", "alone"].includes(a.route))
      error ||= "先备好药圃行装，再决定分药或独行";
  } else if (a.kind === "fight") {
    months = 1;
    if (g.expedition !== "path") error ||= "先选好药圃路线";
    if (s.injury > 2) error ||= "先撤回静养，伤势须不超过 2";
  } else if (a.kind === "withdraw") {
    if (g.expedition === "idle") error ||= "当前未在药圃";
  } else if (a.kind === "take") {
    months = 1;
    if (g.expedition !== "won") error ||= "先破开护圃木鹿的禁制";
  } else if (a.kind === "brew") {
    ({ months, stones, benefit } = breakthroughBrew(s, 1, a.method));
    herbs = a.method === "self" ? 8 : 2;
    if (
      g.medicine < 1 ||
      g.pills > 0 ||
      !["self", "commission"].includes(a.method)
    )
      error ||= "需一份凝露芝心，且尚无成丹";
    if (a.method === "self" && s.study < 2)
      error ||= "自行炼制需心得 2，可研读或委托丹师";
  } else if (a.kind === "site") {
    if (a.site === "sect") months = 1;
    else ({ months, stones, benefit } = breakthroughSite(s, 1, a.site === "rented"));
    herbs = a.site === "repaired" ? 4 : 0;
    if (g.site !== "none" || !["rented", "repaired", "sect"].includes(a.site))
      error ||= "灵地已备妥或选择无效";
    if (a.site === "sect" && !g.havenCredit) error ||= "需已选择魁首灵地培养";
    if (a.site === "repaired" && s.sense < 8)
      error ||= "修复旧灵穴需神识 8，可凝神内观或租用灵地";
  } else if (a.kind === "guard") {
    months = 1;
    stones = g.guardCredit ? 0 : 16;
    ward = g.guardCredit ? 0 : 1;
    if (g.guard) error ||= "本次凝丹护持已备妥";
  } else if (a.kind === "temper") {
    months = temperMonths;
    stones = 24;
    error ||= temperError(s, a.form);
  } else if (a.kind === "break") {
    months = formationMonths;
    error ||= goldenBreakthroughError(s);
  } else if (a.kind === "farShore" || a.kind === "farShoreBySteps") {
    months = 1;
    if (s.realm !== 2 || g.farShore) error ||= "金丹初成后可首次越过云壁";
    if (s.goldenStory.direction === "none") error ||= "先在行前居问明外海与后续修行的去向";
  } else if (a.kind === "surveyCloudSteps") {
    if (s.realm < 2 || !g.farShore || s.outerSea.location !== "home" || q.location !== "home" ||
        s.wayfaring.trip || s.wayfaring.passage || s.lizhao.location !== "away" || s.conclave.location !== "away")
      error ||= "须亲自站到云外石台，再从刻痕边辨认背风石阶";
    if (g.cloudSteps) error ||= "这条归山石阶已经勘明";
  }
  if (
    !["prepare", "route", "fight", "withdraw", "take", "move"].includes(
      a.kind,
    ) &&
    g.expedition !== "idle"
  )
    error ||= "先退出药圃或取药归来";
  if (
    ["brew", "site", "guard", "temper", "break"].includes(a.kind) &&
    q.location !== "home"
  )
    error ||= "回听松行前居筹备凝丹";
  if (["entered", "finished"].includes(s.sectContest.stage))
    error ||= "先与同门道别，离开内比会场";
  stones = realmPrice(stones, 1);
  const materialCount = a.kind === "brew" ? herbs : 0;
  if (materialCount) { error ||= materialError(s, 1, materialCount); herbs = 0; }
  if (!error) {
    const shortages = [
      s.stones < stones ? `灵石 ${stones - s.stones}` : "",
      s.herbs < herbs ? `灵草 ${herbs - s.herbs}` : "",
      s.workshop.ward < ward ? `护脉丹 ${ward - s.workshop.ward}` : "",
    ].filter(Boolean);
    if (shortages.length) error = `还缺${shortages.join("、")}。可疏引地脉筹资，或到工坊补给。`;
  }
  if (!error && months && s.limit - s.age <= months)
    error = `此行需 ${months} 月，余寿不足以完成；不可跨过寿尽继续结算`;
  return { stones, herbs, ward, months, error, materialCount, ...(benefit ? { benefit } : {}) };
}
export function gardenDefeatRecovery(s: State) {
  const g = s.goldenCore;
  if (s.realm !== 1 || g.expedition !== "idle" || g.medicine || g.pills ||
      !g.last.startsWith("你退出阵风，伤势 +1。")) return "";
  const quote = goldenQuote(s, {kind: "prepare"});
  const condition = s.injury > 2 ? "先到凝丹静室静养，伤势降至2或以下即可再战。" :
    s.injury ? "可以先到凝丹静室静养，也可带伤再赴药圃。" : "伤势已平，可以重新上路。";
  return `护圃木鹿仍守着药床，上次未取到芝心，原有修行保留。当前伤势${s.injury}。上次行装已耗，再备行装需${quote.months}月、灵石${quote.stones}、灵草${quote.herbs}。${condition}`;
}
export function goldenGoal(s: State) {
  const g = s.goldenCore;
  if (s.realm === 2)
    return g.farShore
      ? "身后是翻涌的云壁，脚下石台见了日光。顺着岬角间的帆影，可前往外海古渡。"
      : s.goldenStory.direction === "none" ? "山门两边云涌如潮。临行前，先去行前居问明外海的去向。" : "问来的海路到了山门便断了。风从石门间压过来，试试你的丹元能否护住周身。";
  if (g.duel)
    return "凝露药圃交锋中：看清木鹿阵眼，也可撤回，保留此前修行成果。";
  if (g.expedition === "prepared")
    return "行装已备：在行前居查看药圃路线与柳知微来信，决定结伴分药或独行，再动身。";
  if (g.expedition === "path")
    return "已抵凝露药圃：前往药床应对护圃木鹿，也可沿原路撤回。";
  if (g.expedition === "won")
    return "守药禁制已破：采下凝露芝心，归山筹备炼丹。";
  const recovery = gardenDefeatRecovery(s);
  if (recovery) return recovery;
  if (!g.medicine && !g.pills)
    return medicineRoute(s);
  if (!g.pills) {
    const cultivation = s.foundationJourney.epilogue
      ? ""
      : "继续筑基修行，完成长风归流与归山。";
    const site = g.site === "none" ? "另需备好凝丹灵地。" : "";
    return `主药已备：自行炼制或委托丹师取得凝丹丹药。${cultivation}${site}`;
  }
  if (!s.foundationJourney.epilogue)
    return "凝丹丹药已备：继续筑基修行，完成长风归流与归山。";
  const attempt = goldenQuote(s, { kind: "break" });
  if (s.limit - s.age <= attempt.months) return "凝丹需闭关六个月，余寿不足以安然出关。丹药仍在。";
  if (attempt.error && g.site !== "none") return attempt.error;
  return g.site === "none"
    ? "丹药已备：租用或修复灵地，可另备护持后叩关。"
    : `可准备凝丹：行功前基础把握 ${goldenChance(s, null)}%，三段行功与紊乱会改变最终把握。服丹叩关消耗丹药一枚、六个月；失败伤势 +2，保留灵地与修行。`;
}
export function runGolden(
  input: State,
  a: GoldenAction,
  id: string,
  tick: (s: State) => State,
): State {
  const offer = inspectInteraction(input, a, goldenQuote);
  if (!offer.available) return input;
  const cost = offer.quote;
  let s = structuredClone(input);
  const elapsed = advanceMonths(s, cost.months, { tick, interrupt: s => (occupied(s)) ? "interrupted" : "" });
  s = elapsed.state;
  if (elapsed.stopped) {
      record("行程中断，尚未扣除物资；处理眼前之事后可继续筹备。");
      return finish();

  }
  if (settleResources(s, { stones: cost.stones, herbs: cost.herbs, ward: cost.ward }).error) return input;
  spendMaterials(s, 1, cost.materialCount);
  const g = s.goldenCore;
  if (a.kind === "champion") {
    g.champion = a.reward;
    if (a.reward === "haven") g.havenCredit = true;
    else g.guardCredit = true;
    record(
      a.reward === "haven"
        ? "师门将一处凝丹静室留给你，使用时不收灵石。"
        : "师门应下一次凝丹护持，叩关前可请长老赴约。",
    );
  }
  if (a.kind === "prepare") {
    g.expedition = "prepared";
    record(
      "你在行前居循药谱查明凝露药圃的位置，备妥行装。采药修士柳知微来信邀你同往，提议合力开阵，各取一份芝心；选好路线后即可动身。",
    );
  }
  if (a.kind === "route") {
    g.route = a.route;
    g.expedition = "path";
    record(
      a.route === "share"
        ? "你与柳知微约好各取一份主药。她牵制外阵，你应对木鹿；额外药材留给她。"
        : "你另寻一处药床，自行面对完整禁制。柳知微记下边界，双方不争同一株灵药。首通可额外取得灵石 240、清心丹 1。",
    );
  }
  if (a.kind === "fight") {
    const f = goldenFoe(s);
    g.duel = { ...openRival(s.version,"护圃木鹿"),...startRealmBattle(s, foundationPower(s).hp, f.hp, 1), effect: "" };
    record("护圃木鹿踏碎露珠，角上玉兰齐放。最多十六合，败退伤势 +1，主动撤回不加伤。");
  }
  if (a.kind === "move") {
    const d = g.duel!;
    const turn = gardenRound(s, a.move, a.art);
    if (!turn) return input;
    const p = turn.exchange;
    const contact = !p.correct && p.incoming > 0 ? goldenGardenCue(s).miss : "";
    Object.assign(d, turn.battle);
    s.herbs = turn.remainingHerbs;
    d.effect = a.move;
    record(
      `${contact}破阵 ${p.damage}、承伤 ${p.incoming}${p.herbs ? `，耗草 ${p.herbs}` : ""}${p.healing ? `，回气 ${p.healing}` : ""}。${p.note}`,
    );
    if (turn.outcome === "win") {
      g.duel = null;
      g.expedition = "won";
      record("木鹿停止追击，药床显露。凝露芝心就在眼前，取药归山后可炼丹。");
    } else if (turn.outcome === "loss") {
      g.duel = null;
      g.expedition = "idle";
      g.route = "none";
      s.injury = Math.min(6, s.injury + 1);
      record(
        `你退出阵风，伤势 +1。${contact}药圃的位置还记在图上，修为也无损。养好伤，重新备齐行装便可再来。`,
      );
    }
  }
  if (a.kind === "withdraw") {
    g.duel = null;
    g.expedition = "idle";
    g.route = "none";
    record("你沿原路撤回，无新增伤势。已投入行装不退还，日后可再来。");
  }
  if (a.kind === "take") {
    const first = g.gathered === 0;
    if (first) {
      if (g.route === "alone") {
        s.stones += 240;
        s.growth.medicines.clarity++;
      } else {
        s.growth.medicines.healing++;
      }
    }
    g.medicine++;
    g.gathered++;
    g.expedition = "idle";
    record(
      g.route === "share"
        ? `${medicineName}一份入囊。柳知微取走约定的药材。${first ? "临别留下一瓶回春散作为首次合作谢礼。" : "你们依旧各取所需。"}`
        : `${medicineName}一份入囊。${first ? '此番独行另得灵石 240、清心丹 1。' : '药床已采过，这次没有额外物资。'}`,
    );
    g.route = "none";
  }
  if (a.kind === "brew") {
    g.medicine--;
    g.pills++;
    record(
      `凝丹丹药一枚已成。${a.method === "self" ? "你守着炉火，等芝心最后一点白丝化尽，才将丹收入瓶。" : "丹师拆开药纱辨过芝心，将炼好的丹装瓶递还：“药蜡留着，进静室再开。”"}消耗灵石 ${cost.stones}、${cost.materialCount ? materialText(1, cost.materialCount) : `灵草 ${cost.herbs}`}，用时 ${cost.months} 月；主药已炼入丹中。`,
    );
  }
  if (a.kind === "site") {
    g.site = a.site;
    if (a.site === "sect") g.havenCredit = false;
    record(
      `${a.site === 'repaired' ? '灵穴中的断纹已接续，灵气重新汇聚。凝丹把握 +8。' : a.site === 'sect' ? '师门所赠静室已留妥，凝丹把握 +12。' : '静室已租妥，阵中灵气平稳。凝丹把握 +12。'}此次若未成功，仍可在这里再试。`,
    );
  }
  if (a.kind === "guard") {
    g.guard = true;
    g.guardCredit = false;
    record(
      "凝丹护持已就绪，本次叩关成功把握 +15；叩关后消耗，失败可重新准备。",
    );
  }
  if (a.kind === "temper") {
    g.temper = { form: a.form, temperedAt: s.month };
    record("静室六载，阵中灵石化尽。" + temperNotice(s));
  }
  if (a.kind === "break") {
    const odds = goldenBreakthroughDetails(s);
    const usedGuard = g.guard;
    g.pills = quoteMedicineUse("goldenCore", { scene: "golden-breakthrough", count: g.pills, month: s.month }).remaining;
    g.guard = false;
    g.attempts++;
    g.lastChance = odds.chance;
    let seed = s.seed;
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    s.seed = seed >>> 0;
    g.lastRoll = Math.floor((s.seed / 4294967296) * 100) + 1;
    const ruling = breakthroughRuling(g.lastRoll, odds);
    const temperResult = consumeTemper(s, g.lastRoll <= odds.chance);
    if (g.lastRoll <= odds.chance) {
      g.formedAt = s.month;
      Object.assign(s, goldenSuccess(s));
      record(
        `丹元凝成，金丹前期。${ruling}寿元上限增三百年，可用丹元护体穿过云壁。${temperResult}`,
      );
    } else {
      s.injury = Math.min(6, s.injury + 2);
      record(
        `${ruling}灵地仍可再用。${usedGuard ? "这一次的护持已经用完。" : ""}${temperResult}`,
      );
    }
  }
  if (a.kind === "farShore" || a.kind === "farShoreBySteps") {
    const aid = a.rescue && cloudAid(input, a.rescue);
    if (aid?.supplies) {
      if (settleResources(s, {}, pactSupplies).error) return input;
      s.secretPact.supplies = true;
      s.secretPact.last = deliveredSupplies;
    }
    g.farShore = true;
    if (a.kind === "farShoreBySteps") g.cloudSteps = true;
    s.stones += 240;
    record(
      (aid ? aid.receipt : a.kind === "farShoreBySteps"
        ? "你让丹元贴住石壁，掀开几重滞云，循台阶登上云外石台。回身看时，窄阶能直通背风泊点。你在第三阶留下一道浅刻，把这条近道一并记下。"
        : "云压到肩头时，你收住向外散的灵光，让丹元贴着衣袖流过。再迈一步，脚下已是云外石台。") +
        "你在旧刻旁添上海路的走向，也在自己的路簿里描下一份。踏勘所得：灵石 240。",
    );
  }
  if (a.kind === "surveyCloudSteps") {
    g.cloudSteps = true;
    record("你敛住丹元，从石台刻痕边压开贴壁的云。窄阶折向背风泊点，循它可直穿山门。你在第三阶留下一道浅刻，把这条近道补入路记。");
  }
  return finish();
  function record(text: string) {
    s.goldenCore.last = text;
    s.log.unshift({ month: s.month, kind: "major", text });
    s.log = s.log.slice(0, 180);
  }
  function finish() {
    s.seen = [...input.seen, id].slice(-512);
    return s;
  }
}
