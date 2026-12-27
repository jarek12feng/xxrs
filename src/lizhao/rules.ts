import { learnVictoryArt } from "../equipment/victory-arts";
import {openingFlow} from "../combat";
import { canUsePoolTactic, poolTactics, type PoolTactic } from "./pool-tactic";
import { availableLines, lines, pilotHere, type Line } from "./aman/pilot";
import { allocationReply, tied } from "./aman/story";
import { lotusActive, lotusChoices, openLotus, type LotusMove } from "./lotus";
import { openRival } from "../combat/rivals";
import { startRealmBattle, activeCombatScale } from "../combat";
import { realmPrice } from "../economy/realm";
import { endLife } from '../mortality';
import { reagentEscortSurcharge, reagentTerms } from "../world-revisits/projection";
import { freshAssay, startAssay, assayMethod, assayMoves, type AssayMove } from "./assay";
import type { State } from "../world";
import type { CombatArt, Move } from "../combat";
import { foundationPower } from "../foundation-journey/combat";
import { advanceMonths } from "../timeline";
import { formatStones, settleResources } from "../economy";
import {
  passageKey,
  passageError,
  passageMonths,
  advancePassage,
} from "../wayfaring/passage";
import { lizhaoMoves } from "./state";
import { lizhaoWindow, hanEscapeWindow, lizhaoArtError, lizhaoFoe, lizhaoRound } from "./combat";
import { furnaceCurrent } from "./furnace";
export { lizhaoExchange, lizhaoFoe, lizhaoTell } from "./combat";
export type LizhaoAction =
  | {
      kind:
        | "visit"
        | "leave"
        | "enter"
        | "deeper"
        | "chamber"
        | "return"
        | "verify"
        | "resupply"
        | "recover"
        | "rumor"
        | "bypass"
        | "negotiate"
        | "expose"
        | "spare"
        | "kill";
    }
  | { kind: "fight"; tactic?: PoolTactic }
  | { kind: "pilot"; line: Line }
  | { kind: "lotus"; move: LotusMove }
  | { kind: "withdraw"; route?: "shoal" }
  | { kind: "assay"; move: AssayMove }
  | { kind: "route"; route: "cooperate" | "independent" }
  | { kind: "prepare"; preparation: "ward" | "purify" }
  | { kind: "allocate"; allocation: "share" | "private" | "seize" }
  | { kind: "respond"; response: "company" | "ambush" }
  | { kind: "move"; move: Move; art?: CombatArt };
export const lizhaoActivity = (s: State) => s.lizhao.location !== "away";
export const lizhaoEscortFee = `${formatStones(realmPrice(reagentEscortSurcharge, 2))}灵石`;
function occupied(s: State) {
  return (
    s.status !== "alive" ||
    !!s.pending ||
    !!s.social.scene ||
    !!s.ascension ||
    !!s.nascentSoul.trial ||
    !!s.nascentSoul.attempt ||
    !!s.nascentSoul.thunder?.battle ||
    !!s.social.arena.duel ||
    !!s.foundationJourney.duel ||
    !!s.expedition.duel ||
    !!s.sectContest.duel ||
    !!s.qiJourney.node ||
    !!s.qiJourney.duel ||
    !!s.goldenCore.duel ||
    s.goldenCore.expedition !== "idle" ||
    !!s.outerSea.duel ||
    !!s.conclave.duel ||
    !!s.secretPact.hazard ||
    !!s.wayfaring.trip ||
    !!(s.treasures.auction?.entered && !s.treasures.auction.closed)
  );
}
export function lizhaoQuote(s: State, a: LizhaoAction) {
  const l = s.lizhao;
  let months = 0,
    stones = 0,
    herbs = 0,
    error = "";
  if (occupied(s)) error = "先处理眼前之事、交锋或行程";
  else if (s.realm !== 2 || s.conclave.stage < 2)
    error = "先融汇丹元，达到金丹后期";
  else if (s.conclave.location !== "away" || s.outerSea.location !== "ferry")
    error = "先离开会谷，在外海古渡接续离照航路";
  error ||= passageError(s, passageKey("lizhao", a.kind));
  if ("tactic" in a && (a.kind !== "fight" || !canUsePoolTactic(s, a.tactic)))
    error ||= "此法须在内层药池应战前以本门主修施展";
  if ("art" in a && a.art !== undefined)
    error ||= a.kind === "move" ? lizhaoArtError(s, a.move, a.art) : "招式只可用于交锋";
  if (a.kind === "withdraw" && a.route === "shoal" && !hanEscapeWindow(s))
    error ||= "等韩砺舟借浪换位，辨清脚步后才能从外礁离湾";
  if (l.duel)
    return {
      months,
      stones,
      herbs,
      error:
        error ||
        ((a.kind === "move" && lizhaoMoves.includes(a.move)) ||
        a.kind === "withdraw"
          ? ""
          : "先结束眼前交锋或撤回整备"),
    };
  const at = (...places: (typeof l.location)[]) => places.includes(l.location);
  switch (a.kind) {
    case "lotus": {
      const option = lotusChoices(s).find(o => o.move === a.move);
      if (!option) error ||= "这处莲心已不能再取";
      else {
        months = option.months ?? 0;
        stones = option.stones ?? 0;
        herbs = option.herbs ?? 0;
        if (option.move === "trade" && !l.reagent) error ||= "尚缺一瓶定性辅药";
      }
      break;
    }
    case "visit":
      months = 6;
      if (!at("away")) error ||= "已经抵达离照";
      break;
    case "leave":
      months = 6;
      if (!at("harbor")) error ||= "先返回离照港";
      break;
    case "route":
      if (
        !at("harbor") ||
        l.route !== "none" ||
        !["cooperate", "independent"].includes(a.route)
      )
        error ||= "在离照港商定首次探路方式";
      break;
    case "prepare":
      months = 2;
      stones = l.route === "cooperate" ? 12 : 18;
      herbs = a.preparation === "purify" ? 4 : 2;
      if (
        !at("harbor") ||
        l.route === "none" ||
        l.cleared ||
        !["ward", "purify"].includes(a.preparation) ||
        l.preparation === a.preparation
      )
        error ||= "先商定探路方式；已取药者无需重备入府行装";
      break;
    case "enter":
      if (
        !at("harbor") ||
        l.route === "none" ||
        l.preparation === "none" ||
        l.cleared
      )
        error ||= "先备好护潮符或净药囊";
      if (s.injury > 1 || l.recovery) error ||= "先在港口治伤调息";
      break;
    case "pilot":
      if (!pilotHere(s) || l.pilot || !availableLines(s).includes(a.line))
        error ||= "药池边只能托阿满牵一次缆，先看清船上的绳结";
      else herbs = lines[a.line].herbs;
      break;
    case "deeper":
      if (!at("outer") || !l.outerCleared || l.cleared)
        error ||= "先破开外层分潮禁阵";
      break;
    case "chamber":
      if (!at("inner", "harbor") || !l.cleared) error ||= "先取得内层定性辅药";
      break;
    case "return":
      if (!at("outer", "inner", "chamber")) error ||= "当前不在洞天中";
      break;
    case "fight":
      months = 1;
      if (canUsePoolTactic(s, a.tactic)) stones = poolTactics[a.tactic].price;
      if (!(
        (at("outer") && !l.outerCleared) ||
        (at("inner") && !l.cleared) ||
        (at("bay") && l.pursuit === "confront")
      ))
        error ||= "此处没有未完成的挑战";
      if (s.injury > 1 || l.recovery) error ||= "先回港恢复，再应对挑战";
      break;
    case "verify":
      months = 1;
      herbs = 2;
      if (!at("chamber") || !l.cleared || l.recipeVerified || l.assay.phase!=="idle")
        error ||= "取药后在旧丹室验证一次药理";
      break;
    case "assay": {
      const method = assayMethod(s, a.move);
      months = method.months;
      herbs = method.herbs;
      if(!at("chamber") || !l.cleared || l.recipeVerified || !["cloudy","clear"].includes(l.assay.phase) || !assayMoves.includes(a.move)) error ||= "先在旧丹室备好试料，再根据药液决定排潮或定性";
      error ||= method.error;
      break;
    }
    case "allocate":
      if (a.allocation === "seize" && l.reagent >= 20)
        error ||= "药匣已满，不能再扣下余药";
      if (
        !at("chamber", "harbor") ||
        !l.recipeVerified ||
        l.allocation !== "none" ||
        !["share", "private", "seize"].includes(a.allocation)
      )
        error ||= "先验证药理，再商定剩余药株和排潮记录的归属";
      break;
    case "resupply":
      ({months,stones,herbs}=reagentTerms(s));
      if (!at("harbor") || !l.cleared || !l.recipeVerified || l.reagent >= 20)
        error ||= "先完成离照取药与药理验证，药匣至多存20份";
      break;
    case "recover":
      months = 3;
      herbs = 2;
      if (!at("harbor") || (!s.injury && !l.recovery))
        error ||= "港口可治疗伤势、排出残毒";
      break;
    case "rumor":
      if (!at("harbor") || l.pursuit !== "rumor") error ||= "没有新的航线消息";
      break;
    case "respond":
      months = 2;
      stones = a.response === "company" ? 12 : 0;
      if (
        !at("harbor") ||
        l.pursuit !== "warned" ||
        !["company", "ambush"].includes(a.response)
      )
        error ||= "先听清伏潮湾风险";
      if (s.injury > 1 || l.recovery) error ||= "先治伤调息，勿带伤赴约";
      break;
    case "bypass":
      months = 6;
      stones = 8;
      if (!at("harbor") || l.pursuit !== "warned")
        error ||= "先听清伏潮湾风险，再选择绕行";
      break;
    case "negotiate":
      stones = 18;
      if (!at("bay") || !["confront", "defeated"].includes(l.pursuit))
        error ||= "仅在伏潮湾当面对质时可止争";
      break;
    case "expose":
      if (!at("bay") || l.pursuit !== "defeated")
        error ||= "先击败韩砺舟，取得他随身的雇契";
      break;
    case "spare":
    case "kill":
      if (!at("bay") || l.pursuit !== "defeated")
        error ||= "先在交锋中制住韩砺舟";
      break;
    case "withdraw":
      if (!at("bay")) error ||= "当前没有需要撤离的交锋";
      break;
    case "move":
      error ||= "当前没有交锋";
      break;
    default:
      error ||= "未知离照操作";
  }
  months = passageMonths(s, passageKey("lizhao", a.kind), months);
  stones = realmPrice(stones, 2);
  if (!error && (s.stones < stones || s.herbs < herbs)) {
    const shortages = [
      s.stones < stones ? `灵石 ${formatStones(stones - s.stones)}` : "",
      s.herbs < herbs ? `灵草 ${herbs - s.herbs}` : "",
    ].filter(Boolean);
    error = `还缺${shortages.join("、")}。可先回古渡筹备。`;
  }
  if (!error && s.limit - s.age <= months) error = "余寿不足以完成此次行动";
  return { months, stones, herbs, error };
}
export function lizhaoGoal(s: State) {
  const l = s.lizhao;
  if (lotusActive(l.lotus)) return "只余一份护神药引。可争莲、换药、合炼或潜取第二朵。离池即放弃，仍可凭两瓶辅药凝婴。";
  if (l.duel?.tactic) return poolTactics[l.duel.tactic].hint;
  if (l.duel)
    return l.duel.kind === "han"
      ? "韩砺舟截断归路。气势耗尽会陨落；辨出外礁可以带药脱身，取雇契须胜过他。"
      : "辨影排毒并为下一合开路；守势蓄力，潮压退后可反击。趁开口破枢才能有效取药；外层可伤退；内层气势耗尽或积毒100会陨落，十八合未破阵但仍能自持则伤退。";
  if (l.location === "harbor" && !l.recovery) {
    if (l.pursuit === "rumor") return "去问药船修士，管事捎来了什么消息。";
    if (l.pursuit === "warned") return "韩砺舟守在伏潮湾。可雇伴同行、先去设伏，或循北侧旧航道绕行。";
  }
  if (!l.recovery && s.itemGrowth.golden.heard && s.itemGrowth.golden.blade === "none" && l.outerCleared && ["away", "harbor"].includes(l.location))
    return l.location === "away"
      ? "分潮石道已通。循海路赴离照港，在药囊与静养处准备入器室取剑。取剑走侧路，无须再闯药池。"
      : "器谱所记的侧路已可通行。走近药囊与静养处，准备护神入器室争取潮纹剑胚；取剑不影响已得药份。";
  if (l.location === "away")
    return l.recipeVerified
      ? "离照药理已经掌握，可在古渡筹备圆满考验和化婴丹；缺辅药时再赴离照补取。"
      : l.cleared
        ? "辅药已取得。从离照港直往旧丹室验证药理，无须再闯药池。"
        : "前往离照洞天，寻找使凝婴灵髓稳定成丹的辅药。";
  if (l.recovery) return l.harborReturn === "timeout"
    ? "交锋满十八合未成，回港调息修复丹元耗损；已开通路与原有药材保留。"
    : l.harborReturn === "poison" ? "回港治疗残毒；已开通路与取得的药材都保留。" : "先在药船调息，已开通路与原有药材保留。";
  if (l.location === "bay")
    return l.pursuit === "defeated"
      ? "韩砺舟已交出雇契。可赔偿止争、带他回港作证、放他离去或取他性命。"
      : "韩砺舟截住去路。可以赔偿止争、应战或撤回。应战时辨清外礁能带药离湾，取雇契须胜过他。";
  if (!l.cleared) {
    if (l.route === "none") return "与药船修士商议合作或独探，再决定入境准备。";
    if (l.preparation === "none") return "探路方式已定；在港口准备护潮符或净药囊，再踏上分潮石道。";
    if (l.location === "harbor") return l.outerCleared
      ? "行装与外层通路仍在，可重返石道前往药池；也可先补给整备。"
      : "行装已备，可踏上分潮石道；途中留意潮流与毒息。";
    return l.outerCleared
      ? "外层通路已开。穿过药池取回定性辅药，辨药排毒可减轻积累的毒息。"
      : "已抵分潮石道，观察阵流来势，争取破开外层通路；也可先回港整备。";
  }
  if (!l.recipeVerified)
    return "在旧丹室以少量灵草验证药理，辨明凝婴灵髓与定性辅药的用法。";
  if (l.allocation === "none")
    return "你炼丹的药已封好。去分药台，商量余药归谁、排潮方给谁抄。";
  if (l.pursuit === "rumor")
    return "先循归港航路回去，再向药船管事打听追索。";
  if (l.pursuit === "warned") return "可回港商量怎样避过伏潮湾。";
  return "药理与通路已掌握。可补取辅药，再回古渡准备圆满考验和化婴丹。";
}
export function runLizhao(
  input: State,
  a: LizhaoAction,
  id: string,
  tick: (s: State) => State,
) {
  if (input.seen.includes(id)) return input;
  const q = lizhaoQuote(input, a);
  if (q.error) return input;
  let s = structuredClone(input);
  let passed = false;
  const passage = passageKey("lizhao", a.kind);
  if (passage) {
    const result = advancePassage(input, passage, tick, (n) => occupied(n));
    s = result.state;
    if (result.stopped) {
      record(
        `船家暂且收帆，等你看过消息再走。余程 ${s.wayfaring.passage!.remaining} 月。`,
      );
      return finish();
    }
  } else {
    const elapsed = advanceMonths(s, q.months, {
      tick,
      interrupt: (n) => (occupied(n) ? "interrupted" : ""),
    });
    s = elapsed.state;
    if (elapsed.stopped) {
      record(s.status === "alive"
        ? `已过${elapsed.elapsed}月，事情还没办完。灵石和灵草都没动，先去看看出了什么事。`
        : "此事未竟，灵石和灵草尚未动用。");
      return finish();
    }
  }
  if (settleResources(s, { stones: q.stones, herbs: q.herbs }).error)
    return input;
  const l = s.lizhao;
  passed = (a.kind === "chamber" || a.kind === "return") && lotusActive(l.lotus);
  // Leaving without touching the flower has no persistent effect. The cleared pool
  // cannot be harvested again. Preserve a deliberate retreat after engaging.
  if (passed && l.lotus!.phase==="pool") delete l.lotus;
  else if (passed) l.lotus!.phase = "left";
  switch (a.kind) {
    case "lotus": {
      const option = lotusChoices(input).find(o => o.move === a.move)!;
      l.lotus!.phase = option.next;
      if (option.move === "trade") l.reagent--;
      if (option.injury) s.injury = Math.min(6, s.injury + option.injury);
      record(option.reply);
      break;
    }
    case "visit":
      l.location = "harbor";
      record(
        l.outerCleared
          ? s.itemGrowth.golden.heard && s.itemGrowth.golden.blade === "none"
            ? "药船管事认出你，翻开旧器谱：‘分潮石道还是通的。你若为剑胚而来，先在船边备好护神之物；药池那一路不用重走。’"
            : "药船管事迎你上岸：‘旧路仍通，先前的药份与约定都在。此行是补药，还是往器室看看？’"
          : "药船管事揭开一只药瓶，指给你看瓶口的黑渍：“海毒。先得靠分潮阵把它排干净，池里的辅药才能拿来稳定灵髓。想往后按时来取药？道友得先亲自打通药池，我才好给你留签。”",
      );
      break;
    case "leave":
      l.location = "away";
      record("药船解缆。离照港渐渐隐入海雾，外海古渡的灯火在船头亮起来。");
      break;
    case "route":
      l.route = a.route;
      record(
        a.route === "cooperate"
          ? `药船修士在图上添了一笔：“你我各量一头，到池边再合图。先封好你炼丹那份，剩下的等回来再分。”两人分摊行装钱，初始气势 +${16 * activeCombatScale(s)}，交锋伤害 +${3 * activeCombatScale(s)}。`
          : "药船修士收起图：“道友自去便是。前头岔口有条暗槽，青光一闪就能看清。架上挂了签的，劳烦给人留着。”",
      );
      break;
    case "prepare":
      l.preparation = a.preparation;
      record(
        a.preparation === "ward"
          ? `护潮符备妥：每合承伤 −${8 * activeCombatScale(s)}，积毒仍须辨药排出。`
          : "净药囊备妥：每合积毒降低10；护体需靠自身功法与招式。",
      );
      break;
    case "enter":
      delete l.harborReturn;
      l.location = l.outerCleared ? "inner" : "outer";
      record(
        l.outerCleared
          ? "你沿已开的分潮石道直抵药池，外阵已不再拦路。"
          : "你踏上外层分潮石道。阵流时开时闭，先看清来势再动手。",
      );
      break;
    case "pilot":
      l.pilot = a.line;
      record(tied(a.line));
      break;
    case "deeper":
      l.location = "inner";
      record(
        "一只铜背巨蟾伏在药池边，喉下炉轮一转，半池黑沫尽入它口。必须稳住丹元，才能从潮毒中取出定性药株。",
      );
      break;
    case "chamber":
      if (!l.recovery) delete l.harborReturn;
      l.location = "chamber";
      record(
        l.recipeVerified ? "池边所见的两道药槽一路通到分药台。药理已明，可与药船修士商议余药归属。" :
        "旧丹室残留分药槽与试药炉。单有灵髓会聚而不凝，可用普通灵草试炉，选择分槽缓炼或分念辨性，按炉况调整后收药。",
      );
      break;
    case "return":
      l.location = "harbor";
      record("你循旧路退回离照港。药匣还在身边，走过的路也都记在图上了。");
      break;
    case "fight": {
      delete l.harborReturn;
      const kind =
        l.location === "bay"
          ? "han"
          : l.location === "inner"
            ? "inner"
            : "outer";
      l.duel = {
        kind,
        ...(kind !== "outer" ? openRival(s.version, lizhaoFoe(kind).name) : {}),
        ...startRealmBattle(s,
          foundationPower(s).hp + (l.route === "cooperate" ? 16 : 0) * activeCombatScale(s),
          lizhaoFoe(kind).hp, 2,
        ),
        effect: "",
        toxin: 0,
        ...(kind !== "han" && s.version >= 152 ? {cadence:"", ...openingFlow(s.version)} : {}),
        ...(kind!=="han" && l.route==="independent" && s.version>=154 ? {soloChannel:true as const} : {}),
        ...(kind === "outer" && s.version >= 151 ? { sluice: true } : {}),
        ...(a.tactic ? { tactic: a.tactic } : {}),
      };
      record(
        a.tactic ? poolTactics[a.tactic].name + "已布下。" + poolTactics[a.tactic].hint :
        kind === "han" ? "韩砺舟横刀起势。看准他借浪换位，辨清外礁，下一合可带药脱身。要拿那份雇契，须赢下整场。气势耗尽会陨落；也可随时撤回港口暂缓争执。" : `${lizhaoFoe(kind).name}已起势。最多十八合；${kind === "outer" ? "外层败退伤势 +2、需三月排毒" : "气势耗尽或积毒100会陨落；超时仍能自持则伤退"}。主动撤离不加伤、不丢药材。`,
      );
      break;
    }
    case "move": {
      const d = l.duel!;
      const r = lizhaoRound(s, a.move, a.art);
      if (!r) return input;
      const p = r.exchange;
      Object.assign(d, r.battle);
      if (d.sluice && !r.battle.rhythm) delete d.rhythm;
      d.effect = a.move;
      d.toxin = p.toxin;
      s.herbs = r.remainingHerbs;
      record(
        `${p.contact}削去气势 ${p.damage}，承伤 ${p.incoming}，回气 ${p.healing}${p.herbs ? `，耗草 ${p.herbs}` : ""}${d.kind === "han" ? "" : `；积毒 ${p.toxin}/100`}。${p.note}`,
      );
      const loss = p.toxin >= 100 || r.outcome === "loss" || (d.kind !== "outer" && r.battle.hp <= 0);
      if (loss) {
        l.duel = null;
        if (d.kind !== 'outer' && (r.battle.hp <= 0 || (p.toxin >= 100 && d.tactic !== 'spring'))) {
          if (d.kind === 'han') {
            if (p.contact) endLife(s, 'duel', `${p.contact}你气势耗尽，倒在伏潮湾的礁石间。`);
            else endLife(s, 'duel');
          }
          else {
            const cause = r.battle.hp > 0 ? '潮毒攻入经脉' : p.toxin >= 100 ? '护体气势耗尽，潮毒也已侵入经脉' : '护体气势耗尽';
            endLife(s, 'lizhao', `${p.contact}第${d.turn}合，${cause}。药池里的药株仍在，你终究没能带它上岸。`);
          }
          l.last = s.result;
          return s;
        }
        l.location = "harbor";
        l.recovery = true;
        s.injury = Math.min(6, s.injury + 2);
        if (d.kind === "han") l.pursuit = "warned";
        l.response = d.kind === "han" ? "none" : l.response;
        l.harborReturn = d.turn >= 18 && r.battle.hp > 0 && p.toxin < 100 ? "timeout" : "poison";
        record(
          l.harborReturn === "timeout"
            ? `${d.kind === 'han' ? '十八合未分胜负' : '十八合未破阵'}，你仍能自持，收势退回港口。${p.contact}丹元耗损，伤势 +2；需按港口调息疗程修复（三月、灵草2，与排毒疗程相同）。已通道路、主药、辅药、法门都保留。`
            : d.tactic === "spring"
            ? "母株绞住你腕上的毒脉，将你送回岸边。伤势 +2，须回港排毒，外层通路保留。"
            : `你循退路回港，伤势 +2，需排出残毒。${p.contact}已通道路、主药、辅药、法门都保留；治伤后可再作选择。`,
        );
      } else if (r.outcome === "win") {
        if(d.kind!=="han")learnVictoryArt(s,d,"pool");
        l.duel = null;
        if (d.kind === "outer") {
          l.outerCleared = true;
          record(
            "分潮禁阵已稳，石阶一路露到药池边。往后这条路都能走。可进内层药池，也可先回港补些灵草。" + (pilotHere(s) ? "石阶下，有人正用渡灯社的红缆捞一张药签。" : ""),
          );
        } else if (d.kind === "inner") {
          l.cleared = true;
          l.reagent += 2;
          const lotus = openLotus(s);
          if (r.battle.enemy > 0) {
            l.recipeVerified = true;
            l.assay = { ...freshAssay(), phase: "stable", separation: 2 };
            record("你顺潮接走两份定性辅药。炉蟾收爪，炉轮将两股药液分开，又在黑沫褪尽时合槽。你随它的吐纳演过一遍，掌握了化婴丹药理。免去试炉，可直接去旧丹室分药。" + lotus);
            break;
          }
          const reversal = a.move === "discern" && furnaceCurrent(input.lizhao.duel) === "draw";
          record(
            (a.move === "strike" && lizhaoWindow(input)?.tactic === "blade"
              ? "炉链应声断开，炉蟾翻身跃入池底。你从浅槽里取出两份定性辅药。"
              : reversal
              ? "潮毒倒灌，炉蟾喉下的炉轮迸裂，你趁它伏地喘息封好两份定性辅药。"
              : "你稳住药性，将两份定性辅药逐一封入药瓶，并把来时的药路记在图上。") +
            "日后缺药，可回港商议轮采的时节与费用。前方旧丹室留有试炉旧录，可带药前去互验。" + lotus,
          );
        } else {
          l.pursuit = "defeated";
          record(
            "韩砺舟被迫收刀，从怀里摸出一张雇契，压在刀背下推了过来。纸角只盖着药商邵荃的私印，找不到三宗的印记。",
          );
        }
      }
      break;
    }
    case "verify":
      l.assay = startAssay();
      record("你将两份普通灵草投入试炉，黑沫沿槽翻涌，炉底尚有清液。先看槽边旧刻和眼前药液，再决定如何行炉；封存辅药留在药匣里。");
      break;
    case "assay": {
      const result=assayMethod(s,a.move);l.assay=result.next;
      if(l.assay.phase==="stable")l.recipeVerified=true;
      record(result.note);break;
    }
    case "allocate":
      l.allocation = a.allocation;
      if (a.allocation === "seize") {
        l.pursuit = "rumor";
        l.reagent++;
        record(
          `你把架上的余药封进匣子。药工捡起掉在台边的订签，上头盖着邵荃的印。随后邵荃撤了你的私船接应签，港口传开了他在打听你归路的消息。多得一份辅药；后续补药因额外接应加收${lizhaoEscortFee}，赔偿止争或公开雇契后恢复原价。`,
        );
      } else
        record(
          a.allocation === "share"
            ? "你把排潮那一页递到炉边，药工叫来下一班守火的人抄录。众人按出力分药，仍按原价供药。" + (l.reagent === 2 ? "你先封好的两份辅药都在匣里。" : `药匣中还有${l.reagent}份辅药。`)
            : "你合上自己的药匣。药工把带订签的药株一束束放回架上，等订户来领。各方按约交清，此后无人为这笔药追索。",
        );
      break;
    case "resupply":
      l.reagent++;
      record(
        "你付清工钱，补足排毒药。药工把一瓶定性辅药递过船舷，在轮采簿上勾去一笔。",
      );
      break;
    case "recover":
      s.injury = Math.max(0, s.injury - 2);
      l.recovery = false;
      record(!input.lizhao.recovery
        ? "你在药船调息三个月，伤势减轻。随身器物仍在，安排下一程前可先看看行装。"
        : l.harborReturn === "timeout"
        ? "三个月调息复养，丹元耗损已修复，伤势减轻2。若仍重伤，可继续静养或在此治疗。"
        : l.harborReturn === "poison" ? "三个月调息排毒，伤势减轻2。若仍重伤，可继续静养或在此治疗。"
        : "三个月调息已毕，伤势减轻2。若仍重伤，可继续静养或在此治疗。");
      break;
    case "rumor":
      l.pursuit = "warned";
      record(
        "药船管事捎来消息，邵荃雇了韩砺舟在伏潮湾夺药。可雇伴同行、先去设伏，或绕北侧旧航道避开他。进湾后仍可赔偿止争。应战气势耗尽会陨落，辨清外礁可以带药脱身，取雇契须胜过他。",
      );
      break;
    case "respond":
      delete l.harborReturn;
      l.response = a.response;
      l.location = "bay";
      l.pursuit = "confront";
      record(
        a.response === "company"
          ? `港口修士同船作证并掩护退路，交锋承伤 −${6 * activeCombatScale(s)}。韩砺舟仍截住航道，索要药瓶。`
          : `你预先辨清回潮礁位，在伏潮湾等候。前两合反制伤害 +${14 * activeCombatScale(s)}；韩砺舟踏入浅礁才发现你已准备应战。`,
      );
      break;
    case "bypass":
      if (!l.recovery) delete l.harborReturn;
      l.pursuit = "bypassed";
      record(
        "你绕上北侧旧航道，把药交上船。等回到离照港，往返已过半年。韩砺舟在伏潮湾扑了个空。邵荃的私船仍不接你，补药还得另付护送工钱。",
      );
      break;
    case "negotiate":
      delete l.harborReturn;
      l.pursuit = "settled";
      l.location = "harbor";
      record(
        `你赔给原订户${formatStones(q.stones)}灵石。韩砺舟当着管事的面解了雇契。邵荃的私船仍不接你，往后坐公船补药，照旧价办。`,
      );
      break;
    case "expose":
      l.pursuit = "exposed";
      l.location = "harbor";
      record(
        "你带着雇契与韩砺舟到港口对质。邵荃的私雇夺药行为被记案，韩砺舟被禁止承接本港护送。追索终止，公共补药不受影响。",
      );
      break;
    case "spare":
      l.pursuit = "repelled";
      l.location = "harbor";
      record(
        "你收回兵刃。韩砺舟当面撕了雇契，负伤离湾。邵家没再派人来追，私船的接应签也没挂回来。",
      );
      break;
    case "kill":
      l.pursuit = "killed";
      l.location = "harbor";
      record(
        "你杀了韩砺舟，把雇契交给港口管事。柜边几名船工摘走了私船的接应签。往后补药只能搭公船，另付护送工钱。",
      );
      break;
    case "withdraw": {
      if (a.route === "shoal") {
        l.duel = null;
        l.location = "harbor";
        l.pursuit = "evaded";
        l.response = "none";
        record("你踩着水线外刚露出的礁脊，带药出了湾。回浪很快吞没了来路，韩砺舟没追上。原有主药、辅药俱在；此番追索落空，雇契仍在他手上，港口补药仍须另付护送工钱。");
        break;
      }
      const han = l.duel?.kind === "han" || l.location === "bay";
      const inner = l.duel?.kind === "inner";
      l.harborReturn = han ? "withdrawHan" : inner ? "withdrawInner" : "withdrawOuter";
      const leftAfterVictory = han && l.pursuit === "defeated";
      l.duel = null;
      l.location = "harbor";
      if (han) {
        l.pursuit = "warned";
        l.response = "none";
      }
      if (leftAfterVictory) {
        record("你从伏潮湾收势回港，韩砺舟带着雇契脱身。此行未添伤，也未损失药材。若再取契，须重新赴约并胜过他。");
        break;
      }
      record(
        han
          ? "你从伏潮湾收势回港，不新增伤势与材料损失。先前应对已用的年月与费用不退，可以重新准备，再决定是否应对这份雇契。"
          : inner
            ? "你从定性药池收势回港，尚未取得这次辅药，不新增伤势与材料损失。已过的外层通路与行装保留，开战年月不退；整备后可直接重返内层。"
            : "你从分潮石道收势回港，外层尚未打通，不新增伤势与材料损失。已备行装保留，开战年月不退；整备后可再试分潮禁阵。",
      );
      break;
    }
  }
  return finish();
  function record(text: string) {
    if (passed) text += "你离开药池。还神莲已归旁人，封存的两瓶辅药仍在。";
    if (a.kind === "allocate" && s.lizhao.allocation !== "none") text += allocationReply(s);
    s.lizhao.last = text;
    s.log.unshift({ month: s.month, kind: "major", text });
    s.log = s.log.slice(0, 180);
  }
  function finish() {
    s.seen = [...input.seen, id].slice(-512);
    return s;
  }
}
