import {followThrough,practicedOpening,type AccordTool} from "./accord";
import {readPattern} from "./read-back";
import {turnForce,turningPoint} from "./turning-point";
import { turnTechnique } from "./lineage-turn";
import { chainArts, chainChoices, chainHints, chainHit, isChainArt, type ChainWindow } from "./chain";
import { rareRelics, resonance, type Rare } from "./rare";
import { activeForm, type Insight } from "./field-forms";
import type { Move } from "./types";
import {duelManaError,type DuelPools} from "./duel";

/** Active techniques are intents, not saved charges. Setup is the last committed move. */
export const combatArts = {
  ...chainArts,
  swordRush: { name: "追风连剑", move: "strike", medium: "sword" },
  qiWave: { name: "归元气刃", move: "discern", medium: "spell" },
  windSnare: { name: "缚风牵势", move: "discern", medium: "wind" },
  springBind: { name: "青木缚形", move: "guard", medium: "binding" },
  bellWard: { name: "御器镇势", move: "guard", medium: "ward" },
  mirrorRay: { name: "引光照隙", move: "discern", medium: "spell" },
  tideCut: { name: "蓄潮破罡", move: "strike", medium: "sword" },
  sealAnchor: { name: "镇潮定流", move: "guard", medium: "ward" },
  pearlReflect: { name: "护识反照", move: "discern", medium: "spell" },
  vialStream: { name: "灵瓶回流", move: "guard", medium: "ward" },
} as const satisfies Record<
  string,
  { name: string; move: Move; medium: string }
>;
export type SpellElement =
  "metal" | "wood" | "water" | "fire" | "earth" | "wind" | "thunder";
// A sword-shaped move is not automatically a metal spell; only explicit sources carry an element.
export const artElements: Partial<
  Record<keyof typeof combatArts, SpellElement>
> = { springBind: "wood", windSnare: "wind", tideCut: "water", sealAnchor: "water" };
export type CombatArt = keyof typeof combatArts;
export const mainCombatArt = { blade: "swordRush", breath: "qiWave", spring: "springBind" } as const satisfies Record<string, CombatArt>;
export type CombatTool =
  | "sword"
  | "vial"
  | "cord"
  | "bell"
  | "mirror"
  | "tideBlade"
  | "tideSeal"
  | "spiritPearl";
export interface ArtContext {
  dueling?: Readonly<DuelPools>;
  practiced?: AccordTool[];
  cadence?: string;
  flow?: "open" | "primed";
  readIntent?: boolean;
  discipline?: { realm: number; rank: number };
  chain?: ChainWindow;
  /** A solid seam left by the last strike can carry briars even through an array. */
  exposedRoots?: boolean;
  storedBreath?: boolean;
  /** A single borrowed move never grants the corresponding discipline. */
  borrowed?: "swordRush" | "springBind" | "qiWave";
  insight?: Insight;
  rare?: Rare;
  main: string | null;
  mainActive: boolean;
  support?: string | null;
  tools: readonly CombatTool[];
  previous: string;
  herbs: number;
  opponent: "human" | "beast" | "array";
  tell: Move;
  swordPursuit?: "bait" | "short" | "intercept";
  terrain?: "wet" | "frost" | "plain";
}
export function knownCombatArts(c: ArtContext): CombatArt[] {
  const has = (...ids: CombatTool[]) => ids.some((id) => c.tools.includes(id));
  const main = c.mainActive ? c.main : null;
  return [
    main === "blade" || has("sword") || c.borrowed === "swordRush" ? mainCombatArt.blade : null,
    main === "breath" || c.storedBreath || c.borrowed === "qiWave" ? mainCombatArt.breath : null,
    main === "spring" || c.borrowed === "springBind" ? mainCombatArt.spring : null,
    has("cord") ? "windSnare" : null,
    has("bell") ? "bellWard" : null,
    has("mirror") ? "mirrorRay" : null,
    has("vial") ? "vialStream" : null,
    has("tideBlade") ? "tideCut" : null,
    has("tideSeal") ? "sealAnchor" : null,
    has("spiritPearl") ? "pearlReflect" : null,
  ].filter((id): id is CombatArt => id !== null);
}
export function combatArtHerbs(id: CombatArt): number {
  return id === "springBind" || id === "vialStream" ? 1 : 0;
}
export function combatArtHerbError(id: CombatArt, available: number): string {
  const herbs = combatArtHerbs(id);
  return herbs && available < herbs ? `需要灵草 ${herbs}` : "";
}
export function combatArtError(c: ArtContext, id: CombatArt): string {
  if (c.dueling) {
    const lack=duelManaError(c.dueling,id);
    if(lack)return lack;
  }
  if (!c.flow && readPattern(c.cadence) === id) return "此招已被看破，换一招再使";
  if (isChainArt(id)) return chainChoices(c).includes(id) ? "" : "战势已变，无法接这一招";
  if (!Object.hasOwn(combatArts, id) || !knownCombatArts(c).includes(id))
    return "尚未装配相应功法或出战器物";
  const setupError = practicedOpening(c,id) || followThrough(c,id) || turningPoint(c,id) ? "" : id === "qiWave" && c.storedBreath ? "" : combatArtSetupError(id, c.previous);
  if (setupError) return setupError;
  return combatArtHerbError(id, c.herbs);
}
export function combatArtSetupError(id: CombatArt, previous: string): string {
  if (id === "tideCut" && !["guard", "discern"].includes(previous))
    return "先守势蓄潮，或辨清对手的空隙，再引潮出剑";
  if (id === "sealAnchor" && previous === "guard")
    return "上一合守势未散，先转攻或辨势再定流";
  if (id === "pearlReflect" && previous === "discern")
    return "上一合仍在辨势，先转攻或守势再反照";
  if (id === "qiWave" && previous !== "guard")
    return "先用守势蓄息，下一合可放出气刃";
  if (id === "windSnare" && previous === "discern")
    return "上一合仍在辨势，先转攻或守势再牵势";
  if (id === "mirrorRay" && previous === "discern")
    return "上一合仍在辨势，先转攻或守势再引光";
  if ((id === "bellWard" || id === "vialStream") && previous === "guard")
    return "上一合守势未散，先转攻或辨势再御器";
  return "";
}
export function tideCutForm(previous: string) {
  if (previous === "guard") return "守后回潮，水幕护身";
  if (previous === "discern") return "辨后放剑，收势露隙";
  return "";
}
export function combatArtHint(id: CombatArt, previous = ""): string {
  if (id === "tideCut") {
    const form = tideCutForm(previous);
    if (form) return `潮纹剑 · ${form}`;
  }
  const tips: Record<CombatArt, string> = {
    ...chainHints,
    tideCut: "水属 · 守后蓄潮侧重护身，辨后破罡侧重攻势；须先守或辨，不能连放",
    sealAnchor: "水属 · 镇住阵流，重压时最稳；对有形敌人较弱，守后须转攻或辨势再用",
    pearlReflect: "遇虚招反照其力；遇重击只能护识，挡不住正面冲击；辨后须转攻或守势再用",
    swordRush: "连剑抢入，放弃部分护势；人族会截住连续追剑，闭合禁制不宜硬撞",
    qiWave: "守后蓄息放术；重压会扰乱施法，照夜辅修能定住落点",
    windSnare:
      "风属 · 不耗草，借风索牵偏虚招；重压或无形阵流难以牵动，需换招收索",
    springBind:
      "木属 · 耗草1，以攻势换牵制；妖兽肢体可缚，水润增韧、霜寒易折；本招不回春",
    bellWard: "牺牲本合攻势镇住来势；重击时更有效，下合可接剑或术法",
    mirrorRay: "转照灵光直探虚实；善破虚招与阵路，硬迎重击易受创",
    vialStream: "耗草1导回药气；少量伤敌、存活后回复，不能连续运瓶",
  };
  return tips[id];
}
/** Transform the exchange before pressure/kill/healing, preserving chapter and equipment rules. */
export function applyCombatArt(
  c: ArtContext,
  id: CombatArt,
  damage: number,
  incoming: number,
  vigor?: { hp:number; max:number },
) {
  let healing = 0;
  let note = `${combatArts[id].name}：`;
  if (isChainArt(id)) {
    const hit = chainHit(c, id, damage, incoming);
    damage = hit.damage;
    incoming = hit.incoming;
    note += hit.text;
  } else switch (id) {
    case "tideCut": {
      const sheltered = c.previous === "guard";
      damage = Math.floor(damage * (sheltered ? 1.2 : 1.55));
      incoming += sheltered ? -6 : 6;
      note += sheltered
        ? "守后积下的潮势随剑回环，水幕护住收势。"
        : practicedOpening(c,id) ? "旧时剑意引潮而起，剑锋过处护身空门显露。" : "循辨明的空隙尽放潮锋，破罡后护身空门显露。";
      break;
    }
    case "sealAnchor": {
      const anchored = c.opponent === "array";
      damage = Math.floor(damage * 0.3);
      incoming -= anchored ? (c.tell === "guard" ? 22 : 12) : 5;
      note += anchored
        ? "印底定住阵流，潮压沿印纹沉入地面；本合几无攻势。"
        : "印能定流却缚不住身形，只卸去少许冲力。";
      break;
    }
    case "pearlReflect": {
      const reflected = c.tell === "discern";
      const returnForce = reflected ? Math.min(16, Math.max(0, incoming)) : 0;
      damage = Math.floor(damage * (reflected ? 0.75 : 0.4)) + returnForce;
      incoming -= reflected ? 14 : 2;
      note += reflected
        ? `珠光守住识海，将侵入的虚劲反照回去，借力伤敌 +${returnForce}。`
        : "珠光护住识海，却挡不住有形重击；此时难借敌力。";
      break;
    }
    case "swordRush": {
      if (c.swordPursuit) {
        if (c.swordPursuit === "intercept") {
          damage = Math.floor(damage * 1.45);
          incoming = 0;
          note += "连剑截住退势。";
        } else if (c.swordPursuit === "bait") {
          damage = Math.floor(damage * .65);
          incoming += 10;
          note += "追进了对手的回身之势。";
        } else {
          incoming += 3;
          note += "前剑赶到，后剑差了半寸。";
        }
        if (c.support === "guard") incoming -= 3;
        break;
      }
      const blocked =
        c.opponent === "array" &&
        c.tell !== "strike" &&
        c.previous !== "discern";
      const parried = c.opponent === "human" && c.previous === "strike";
      const returning = c.borrowed === id && c.previous === "discern" && c.tell === "strike";
      damage = Math.floor(damage * (blocked || parried ? 0.85 : returning ? 1.75 : 1.4));
      incoming += parried ? 9 : 5;
      note += blocked
        ? "剑锋撞上闭合阵路。"
        : parried
          ? "对手认出追剑来路，截腕回击。"
          : "两道剑光追入空隙，收势更迟。";
      if (c.support === "guard") {
        incoming -= 3;
        note += "护身诀护住收剑空门，承伤−3。";
      }
      break;
    }
    case "qiWave": {
      const disrupted = c.tell === "guard" && c.support !== "lantern";
      damage = Math.floor(damage * (disrupted ? 1.05 : 1.65));
      incoming += disrupted ? 5 : 2;
      note += disrupted
        ? "重压扰动蓄息，气刃散开，施法空门承伤+5。"
        : "蓄息化作气刃越过正面，施法空门承伤+2。";
      if (c.support === "lantern" && c.tell === "guard")
        note += "照夜篇定住落点，重压未能打散气刃。";
      break;
    }
    case "windSnare":
      damage = Math.floor(damage * 0.7);
      incoming -=
        c.opponent === "array"
          ? 2
          : c.tell === "discern"
            ? 11
            : c.tell === "guard"
              ? 3
              : 6;
      note +=
        c.opponent === "array"
          ? "风索穿过无形灵流，只拨开少许余波。"
          : c.tell === "guard"
            ? "沉重来势压住风索，只能略偏其锋。"
            : "风索绕向侧面，牵偏身形，留下辨明的空隙。";
      break;
    case "springBind":
      // The borrowed root knot only retains full force on a real heavy blow.
      if (c.borrowed !== id || c.tell !== "guard") damage = Math.floor(damage * 0.65);
      incoming -= c.opponent === "beast" ? 12 : c.opponent === "human" ? 8 : 2;
      note +=
        c.opponent === "array"
          ? "灵藤无从缚住阵流，只挡下少许余势。"
          : "药气催出灵藤，缠住来势，留下腾挪余地。";
      if (c.terrain === "wet") {
        incoming -= 3;
        note += "水润木生：灵藤借湿地扎稳，承伤−3。";
      }
      if (c.terrain === "frost") {
        incoming += 4;
        note += "霜寒折木：藤梢结霜，承伤+4。";
      }
      if (c.support === "herb") {
        incoming -= 2;
        note += "辨草录调匀药性，承伤−2。";
      }
      break;
    case "bellWard":
      damage = Math.floor(damage * 0.4);
      incoming -= c.tell === "guard" ? 14 : 7;
      note += "钟印镇在身前，攻势收敛，抵住冲击；下合可借守势接招。";
      break;
    case "mirrorRay":
      damage = Math.floor(
        damage * (c.tell === "discern" || c.opponent === "array" ? 1.3 : 0.75),
      );
      incoming += c.tell === "guard" ? 5 : -4;
      note +=
        c.tell === "guard"
          ? "引光时正迎重击，镜后护势露空。"
          : "光线穿过虚影，照出可乘之隙。";
      break;
    case "vialStream":
      damage = Math.floor(damage * 0.35);
      incoming -= 4;
      healing = c.support === "herb" ? 13 : 10;
      note += "瓶中药气回护经脉，存活后回气；本合无力强攻。";
      break;
  }
  const form = activeForm(c,id);
  if (form && vigor) {
    const extra = ((c.insight?.[form.sign] ?? 1) - 1) * 2;
    const hit = form.hit(damage, Math.max(0,incoming), healing, extra, vigor.hp, vigor.max);
    damage = hit.damage;
    incoming = hit.incoming;
    healing = hit.healing ?? healing;
    note += "「" + form.name + "」" + hit.text;
  }
  const turn = turnTechnique(c,id,damage,incoming,healing);
  if (turn) {
    ({damage,incoming,healing} = turn);
    note += turn.note;
  }
  const turnBack=turningPoint(c,id);
  if(turnBack){
    const out=turnForce(turnBack.form,damage,incoming,vigor);
    ({damage,incoming,healing}=out);
    note+="「"+turnBack.name+"」"+out.note;
  }
  const rare = resonance(c, combatArts[id].move);
  if (rare) {
    if (rare === "lamp") healing += 8;
    if (rare === "mirror") {
      const reflected = Math.floor(Math.max(0, incoming) * 0.3);
      incoming -= reflected;
      damage += 5 + reflected;
    }
    if (rare === "bell") {
      damage += Math.floor(damage * 0.2);
      incoming += 3;
    }
    note += "「" + rareRelics[rare].name + "」" + rareRelics[rare].hint;
  }
  return {
    opportunity: turnBack?.name ?? turn?.name,
    interruptsCounter: !!turnBack || id === "swordRush" && c.swordPursuit === "intercept",
    damage: Math.max(1, damage),
    incoming: Math.max(0, incoming),
    herbs: combatArtHerbs(id),
    healing,
    note,
  };
}
