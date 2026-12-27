import { earnedName } from "../techniques/earned";
import { startRealmBattle } from "../combat";
import { combatText, combatUnit } from "../combat/index";
import { formatStones } from "../economy";
import { realmPrice, materialError, materialStock, spendMaterials } from "../economy/realm";
import { isArtifactRite, riteStep } from "./rites";
import type { State } from "../world";
import { workshopLock } from "../workshop/rules";
import { spiritReadiness } from "../spirit";
import { executeBattleAction, type Move, type CombatArt } from "../combat";
import { readiness, chainWindow, gameArtContext, gameArtError } from "../combat/game";
import { openRival, validRival } from "../combat/rivals";
import { rivalExchange } from "../combat/rival-exchange";
import { evaluateEquipment, artifactReady } from "../equipment";
import { advanceMonths } from "../timeline";
export type ArtifactAction =
  | { kind: "hear" | "attune" | "withdraw" | "prove" }
  | { kind: "claim"; preparation: "sense" | "herbs" }
  | { kind: "cultivate"; artifact: "tideSeal" | "spiritPearl" }
  | { kind: "move"; move: Move; art?: CombatArt };
export function artifactSite(s: State) {
  return (
    s.realm >= 2 &&
    s.outerSea.met &&
    s.outerSea.location === "ferry" &&
    s.conclave.location === "away" &&
    ["away", "harbor"].includes(s.lizhao.location)
  );
}
export function artifactQuote(s: State, a: ArtifactAction) {
  const p = s.itemGrowth.golden;
  let error = workshopLock(s),
    months = 0,
    stones = 0,
    herbs = 0;
  const need = (bad: boolean, text: string) => {
    if (bad && !error) error = text;
  };
  if ("art" in a && a.art !== undefined && (a.kind !== "move" || !a.art || typeof a.art !== "string"))
    need(true, "器室招式无效");
  need(!artifactSite(s), "先回外海古渡或离照港，与药船修士会合");
  need(
    !!s.lizhao.duel ||
      !!s.itemGrowth.trial ||
      !!s.spirit.trial ||
      !!s.nascentSoul.thunder.battle ||
      !!s.nascentSoul.attempt ||
      !!s.nascentSoul.trial ||
      !!s.ascension ||
      !!s.secretPact.hazard ||
      !!s.qiJourney.narrative.duel ||
      (!!s.treasures.auction?.entered && !s.treasures.auction.closed),
    "先结束当前探索或行功",
  );
  if (p.duel) {
    need(a.kind !== "move" && a.kind !== "withdraw", "先结束器室交锋或撤回");
  } else need(a.kind === "move" || a.kind === "withdraw", "当前不在器室交锋中");
  switch (a.kind) {
    case "hear":
      need(p.heard, "旧器谱已经读过");
      break;
    case "claim":
      need(!p.heard, "先在古渡听闻旧器谱");
      need(
        !s.lizhao.outerCleared,
        "先走通离照分潮石道，再回港准备可选器室",
      );
      need(s.lizhao.location !== "harbor", "分潮石道已通；循海路前往离照港，在药船旁准备入器室");
      need(p.blade !== "none", "剑胚已经取得，不会重复出现");
      need(!["sense", "herbs"].includes(a.preparation), "未知准备方式");
      need(s.injury > 2, "先将伤势养至2以下或等于2");
      need(
        a.preparation === "sense" && spiritReadiness(s).effectiveSense < 28,
        "自行定潮需有效神识28；也可用灵草6护住识海",
      );
      stones = 12;
      herbs = a.preparation === "herbs" ? 6 : 0;
      months = 3;
      break;
    case "attune":
      need(p.blade !== "embryo", "先在离照旧器室争取潮纹剑胚");
      need(spiritReadiness(s).effectiveSense < 24, "温养需有效神识24");
      stones = 24;
      months = 6;
      break;
    case "prove":
      need(p.blade !== "attuned" || p.proven, "先温养潮纹剑；试罡只需完成一次");
      need(
        !s.treasures.artifacts.includes("tideBlade"),
        "先出战潮纹剑；它占御器容量10，可在温养台调整",
      );
      months = 1;
      break;
    case "cultivate":
      need(!["tideSeal", "spiritPearl"].includes(a.artifact), "未知法宝");
      need(!artifactReady(s, a.artifact), "先取得并温养原法宝");
      need(
        a.artifact === "tideSeal"
          ? p.seal || s.outerSea.cleared < 2
          : p.pearl || s.conclave.depth < 2,
        "需亲历对应秘境深处，且此宝尚未续炼",
      );
      need(s.injury > 2, "先将伤势养至2以下或等于2，再入阵行功");
      stones = 24;
      herbs = 4;
      months = 6;
      break;
    case "move":
      need(!["strike", "guard", "discern"].includes(a.move), "未知招式");
      if (a.art) error ||= gameArtError(artifactArtContext(s), a.move, a.art);
      break;
    case "withdraw":
      break;
    default:
      error = "未知器物行动";
  }
  stones = realmPrice(stones, 2);
  const materialCount = a.kind === "cultivate" ? herbs : 0;
  const materialShortfall = error ? 0 : Math.max(0, materialCount - materialStock(s, 2));
  if (materialCount) { error ||= materialError(s, 2, materialCount); herbs = 0; }
  need(s.stones < stones, `需灵石 ${formatStones(stones)}`);
  need(s.herbs < herbs, `需灵草${herbs}`);
  return { error, months, stones, herbs, materialCount, materialShortfall };
}
const swordSpirits = { claim: "旧器室守匣剑魄", proof: "试罡剑魄" };
export function artifactEnemy(s: State) {
  return {
    name: swordSpirits[s.itemGrowth.golden.duel?.kind === "proof" ? "proof" : "claim"],
    realm: 2 as const,
    stage: 2,
    hp: s.itemGrowth.golden.duel?.kind === "proof" ? 240 : 320,
    attack: 40,
    pattern: ["guard", "strike", "discern"] as const,
  };
}
export function artifactTell(s: State) {
  const d = s.itemGrowth.golden.duel;
  if (!d || isArtifactRite(d)) return "";
  const motion = [
    "剑魄横剑一引，三柄悬剑挟着潮声当头压下。",
    "三剑回旋，剑魄肩甲一松，罡衣下露出一线潮光。",
    "两道潮影叠在胸前，只有左肩的青火未随剑影移动。",
  ][d.turn % 3]!;
  const seam = d.effect === "discern" ? "方才辨出的罡缝还留在肩侧。" : "罡衣仍贴着胸甲。";
  const score = d.effect === "strike" && s.journey.equipped === "sword" && s.journey.main === "spring"
    ? "肩甲上多了一道剑痕，水汽浸进石缝。" : "";
  return motion + seam + score;
}
export function artifactArtContext(s: State) {
  const d = s.itemGrowth.golden.duel;
  if (!d || isArtifactRite(d)) return null;
  const pattern = artifactEnemy(s).pattern;
  const context = gameArtContext(s, {
    chain: chainWindow(d, d.maxHp ?? readiness(s).hp),
    dueling: d.rival?.pools,
    previous: d.effect,
    opponent: "array",
    tell: pattern[d.turn % pattern.length]!,
    terrain: "wet",
  });
  return { ...context, exposedRoots: d.effect === "strike" };
}
export function artifactExchange(s: State, move: Move, art?: CombatArt) {
  const d = s.itemGrowth.golden.duel;
  if (!d || isArtifactRite(d)) return null;
  const context = art !== undefined ? artifactArtContext(s) : null;
  if (art !== undefined && (!art || typeof art !== "string" || gameArtError(context, move, art))) return null;
  const e = artifactEnemy(s),
    correct = e.pattern[d.turn % 3] === move;
  const effect = evaluateEquipment(s, {
    kind: "turn",
    move,
    correct,
    previousMove: d.effect as Move,
  });
  const breaking = effect.sources.some(
    (x) => x.source === "tideBlade" && x.effect === "sequence",
  );
  const open = d.effect === "discern" || breaking;
  const quote = rivalExchange(s, e.name, {
    counterplay: { foe: d.kind === "proof" ? "spar" : "array", realm: s.realm },
    battle: d,
    encounter: e,
    art: art && context ? { id: art, context } : undefined,
    move,
    effect: d.effect,
    adjustments: [
      {
        phase: "exchange",
        damage: open ? 0 : -8,
        incoming: d.preparation === "herbs" ? -3 : -1,
        note: open
          ? breaking
            ? "潮纹剑借蓄势破开罡衣，本合不受罡衣减伤。"
            : "沿前合辨出的罡隙出手，本合不受罡衣减伤。"
          : "罡衣尚合：伤害−8；先辨影，或以潮纹剑守后反击破罡。",
      },
    ],
  });
  const contact = move === "strike" && !open
    ? "劲力撞上贴着胸甲的罡衣，沿剑魄肩头反弹回来。"
    : "";
  return quote ? { ...quote, breaking, contact } : null;
}
/** The same settled amounts drive the command and its final on-field exchange. */
export function artifactRound(s: State, move: Move, art?: CombatArt) {
  const duel = s.itemGrowth.golden.duel;
  if (!duel || isArtifactRite(duel)) return null;
  return executeBattleAction(duel, s.herbs, {turnLimit:18, resolution:"journey"}, () => artifactExchange(s, move, art));
}
export function runArtifactGrowth(
  input: State,
  a: ArtifactAction,
  id: string,
  tick: (s: State) => State,
): State {
  if (!id || input.seen.includes(id)) return input;
  const q = artifactQuote(input, a);
  if (q.error) return input;
  let s = structuredClone(input);
  const elapsed = advanceMonths(s, q.months, {
    tick,
    interrupt: (n) =>
      n.status !== "alive" ||
      n.pending ||
      n.social.scene ||
      (n.outerSea.reminded && !input.outerSea.reminded)
        ? "interrupted"
        : "",
  });
  s = elapsed.state;
  const p = s.itemGrowth.golden;
  const record = (text: string) => {
    p.last = text;
    s.log.unshift({ month: s.month, kind: "story", text });
    s.log = s.log.slice(0, 180);
  };
  if (elapsed.stopped)
    record("潮息被眼前变故打断。已度过的年月保留，未扣材料，也未取得新成果。");
  else {
    spendMaterials(s, 2, q.materialCount);
    s.stones -= q.stones;
    s.herbs -= q.herbs;
    switch (a.kind) {
      case "hear":
        p.heard = true;
        record(
          "药船修士翻出旧器谱：离照分潮石道旁有一间废弃器室，封着未完成的潮纹剑胚。守匣剑魄仍在护器。先打通石道，再带护神药或凝神定潮前往；剑胚与主药分属两路，取不取都不影响凝婴。成器后守势或辨影蓄势，下一次正确反击可破罡；御器容量10，要与印珠取舍。",
        );
        break;
      case "claim":
      case "prove":
        p.duel = {
          ...startRealmBattle(s, readiness(s).hp, a.kind === "claim" ? 320 : 240, 2),
          ...openRival(s.version, a.kind === "claim" ? swordSpirits.claim : swordSpirits.proof),
          kind: a.kind === "claim" ? "claim" : "proof",
          effect: "none",
          broken: false,
          preparation: a.kind === "claim" ? a.preparation : "sense",
        };
        record(
          (a.kind === "claim"
            ? "你沿侧路走入器室。空盔里燃起一团青火，三剑悬起，罡衣随即贴紧胸甲。"
            : "你来到试罡石台。剑魄转身时，肩甲下闪过一线潮光，转眼又被罡衣罩住。") +
            "最多十八合，败退伤势+1，主动撤退不加伤，准备不退，可休养后重来。",
        );
        break;
      case "withdraw":
        if (isArtifactRite(p.duel)) {
          const artifact = p.duel.kind === "seal" ? "镇潮印" : "定神珠";
          record(`你收功退回药船。${artifact}仍如布阵前一样，已有温养保留。未添伤势，已用的灵石与灵草不退。`);
        } else {
          record(p.duel?.kind === "claim"
            ? "你退回药船。剑胚仍在旧器室。未添伤势，已用准备不退。"
            : "你收剑退回药船。已温养的潮纹剑仍在，未添伤势，已用准备不退。");
        }
        p.duel = null;
        break;
      case "attune":
        p.blade = "attuned";
        record(
          "六个月潮息温养，剑胚裂痕渐合，潮纹剑成。先在温养台或行囊出战，再赴试罡石台；普通反击不会额外破罡，须守势或辨影蓄势后正确反击。每次反击耗去前招蓄势，连攻不触发。",
        );
        break;
      case "cultivate":
        p.duel = { hp: 8, enemy: 3, turn: 0, kind: a.artifact === "tideSeal" ? "seal" : "pearl", effect: "none", broken: false, preparation: "sense" };
        record(a.artifact === "tideSeal"
          ? "药船修士把内府潮图摊在石阶上，按住被潮汽顶起的纸角。图上标了三处泄口，第一处就在印座下。"
          : "药船修士在阵前展开归潮拓本。纸页刚停，你耳边却还有一声掀纸的响动。珠壁也跟着亮了一下，慢了半拍。");
        break;
      case "move": {
        if (isArtifactRite(p.duel)) {
          const kind = p.duel.kind, result = riteStep(p.duel, a.move);
          p.duel = result.next;
          record(`${result.text} 心力消耗${result.cost}，余${result.next.hp}；尚余${result.next.enemy}处。`);
          if (result.outcome === "loss") {
            p.duel = null;
            s.injury = Math.min(6, s.injury + 1);
            record(result.text + "药船修士收住阵息，将你接出。伤势+1；原法宝与温养保留，未获得续炼成果。养伤后可重新布阵，已用材料不退。");
          } else if (result.outcome === "win") {
            p.duel = null;
            p[kind] = true;
            record(combatText(kind === "seal" ? "三处镇点相继归稳，你亲手将内府潮图融入镇潮印。出战后，正确守势承伤−3；阵图不能替你承下所有劫雷。" : "三重回声渐次散去，你将归潮深层拓本炼入定神珠。出战后，正确辨影承伤−3；临雷仍须亲自辨势。", combatUnit(s.realm)));
          }
          break;
        }
        const d = p.duel!,
          r = artifactRound(s, a.move, a.art);
        if (!r) return input;
        Object.assign(d, r.battle);
        d.broken ||= r.exchange.breaking;
        d.effect = a.move;
        s.herbs = r.remainingHerbs;
        record(
          `${r.exchange.contact}第${d.turn}合：伤敌${r.damage}，承伤${r.incoming}，回气${r.healing}${r.herbs ? "，耗草" + r.herbs : ""}。${r.exchange.note}`,
        );
        const lastCast = a.art || earnedName(r.exchange.note) ? p.last : "";
        if (r.outcome === "win") {
          p.duel = null;
          if (d.kind === "claim") {
            p.blade = "embryo";
            record(
              "守匣剑魄散去，三柄悬剑一一入鞘，你亲手解下潮纹剑胚。旧主未成的锋刃仍有裂痕，需回港温养；此处再无第二份剑胚。" + lastCast,
            );
          } else {
            p.proven = d.broken;
            record(
              d.broken
                ? "试罡剑魄收住阵势。你亲自以潮纹剑破开罡衣；蓄势与破罡已可用于后续行险，这场试剑不发额外灵石或材料。" + lastCast
                : "你击退剑魄，但未以潮纹剑蓄势破罡。可再次试剑：守势或辨影后，在反击窗口出剑。" + lastCast,
            );
          }
        } else if (r.outcome === "loss") {
          p.duel = null;
          s.injury = Math.min(6, s.injury + 1);
          record(
            d.kind === "claim"
              ? `器室阵势将你逼退，伤势+1。${r.exchange.contact}剑胚还封在匣里。三个月与12中品灵石已经用于入室${d.preparation === "herbs" ? "，护神的6株灵草也已用去" : ""}。旧宝仍在，伤势不超过2就能重新准备。${lastCast}`
              : `试罡剑魄收势，你负伤退出（伤势+1）。${r.exchange.contact}已温养的潮纹剑仍在，尚未证成破罡，可以再来试剑。${lastCast}`,
          );
        }
        break;
      }
    }
  }
  s.seen = [...input.seen, id].slice(-512);
  return s;
}

/** Cross-domain save invariants, called after the ordinary chapter validators. */
export function validArtifactState(s: State) {
  const p = s.itemGrowth.golden;
  if (
    s.realm < 2 &&
    (p.heard || p.blade !== "none" || p.seal || p.pearl || p.duel)
  )
    return false;
  if (p.blade !== "none" && !s.lizhao.outerCleared) return false;
  if (p.seal && (!s.outerSea.attuned || s.outerSea.cleared < 2)) return false;
  if (p.pearl && (!s.conclave.attuned || s.conclave.depth < 2)) return false;
  if (p.duel && (isArtifactRite(p.duel)
    ? Object.hasOwn(p.duel, "rival")
    : !validRival(s.version, p.duel, artifactEnemy(s).name, p.duel.effect))) return false;
  if (
    p.duel &&
    (artifactQuote(s, { kind: "withdraw" }).error ||
      p.duel.enemy > (isArtifactRite(p.duel) ? 3 : (p.duel.kind === "claim" ? 320 : 240) * (p.duel.enemyScale ?? 1))
      || (p.duel.kind === "seal" && (!s.outerSea.attuned || s.outerSea.cleared < 2))
      || (p.duel.kind === "pearl" && (!s.conclave.attuned || s.conclave.depth < 2)) ||
      (p.duel.kind === "claim" &&
        (!s.lizhao.outerCleared || s.lizhao.location !== "harbor")) ||
      (p.duel.kind === "proof" && !s.treasures.artifacts.includes("tideBlade")))
  )
    return false;
  return true;
}

/** Artifact bonuses are authored in realm-0 units; show them in settled units. */
export function artifactUsageText(unit: number) {
  return combatText(
    "潮纹剑占御器10：基础伤害+3；守势或辨影后正确反击伤害+10、承伤+2，连攻不触发。镇潮印续炼后正确守势承伤−3；定神珠续炼后正确辨影承伤−3。均须出战。",
    unit,
  );
}
