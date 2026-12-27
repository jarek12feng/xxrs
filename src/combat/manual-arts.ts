import type { ArtContext } from "./arts";
import { isLineageArt, lineageArts, lineageReady, prepareLineage } from "./lineage-arts";
import { duelMana } from "./duel";
import { techniqueCast, type TechniqueForm, type TechniqueMove, type TechniqueSchool } from "./technique-move";
import type { Move } from "./types";

export const mainCombatArt = { blade: "swordRush", breath: "qiWave", spring: "springBind" } as const;
export type MainForm = keyof typeof mainCombatArt;
export const supportCombatArt = { guard: "foldWard", lantern: "nightSight", herb: "pulseNeedle" } as const;
export type SupportForm = keyof typeof supportCombatArt;
export const manuals = {
  blade: { technique: "听松剑经", school: "blade", color: "#ffdc83", basic: "剑经抢攻" },
  spring: { technique: "长春诀", school: "renew", color: "#a5ee84", basic: "长春守势" },
  breath: { technique: "归元息", school: "spell", color: "#79f0ef", basic: "归元辨影" },
  guard: { technique: "护身诀", school: "body", color: "#ffcd74" },
  lantern: { technique: "照夜篇", school: "spirit", color: "#bdb2ff" },
  herb: { technique: "辨草录", school: "renew", color: "#67efd1" },
} as const satisfies Record<MainForm | SupportForm, { technique: string; school: TechniqueSchool; color: string; basic?: string }>;

export const manualArts = {
  swordRush: {
    name: "追风连剑",
    move: "strike",
    medium: "sword",
    main: "blade",
    herbs: 0,
    hint: "连剑抢入，放弃部分护势；人族会截住连续追剑，闭合禁制不宜硬撞",
  },
  qiWave: {
    name: "归元气刃",
    move: "discern",
    medium: "spell",
    main: "breath",
    herbs: 0,
    hint: "守后蓄息放术；重压会扰乱施法，照夜辅修能定住落点",
  },
  springBind: {
    name: "青木缚形",
    move: "guard",
    medium: "binding",
    main: "spring",
    herbs: 1,
    hint: "木属 · 耗草1，以攻势换牵制；妖兽肢体可缚，水润增韧、霜寒易折；本招不回春",
  },
  pineVolley: {
    name: "松针穿隙",
    move: "discern",
    medium: "sword",
    main: "blade",
    herbs: 0,
    after: "strike",
    setup: "先抢攻逼出身法，再分剑辨影",
    form: { gesture: "thrust", effect: "needles" },
    hint: "攻后分剑追虚影，辨准则三剑齐至，迎重击会露出空门",
  },
  springBloom: {
    name: "枯木抽青",
    move: "strike",
    medium: "binding",
    main: "spring",
    herbs: 1,
    after: "guard",
    setup: "先守势扎根，再催芽反击",
    form: { gesture: "gather", effect: "bloom" },
    hint: "守后耗草 1，破势得手并撑过这一击才能回气，失手耗草不回气",
  },
  returnWave: {
    name: "归元返震",
    move: "guard",
    medium: "spell",
    main: "breath",
    herbs: 0,
    after: "discern",
    setup: "先辨清劲路，再守势返震",
    form: { gesture: "release", effect: "rebound" },
    hint: "辨后迎重击，最多卸下一半来劲返还对手，遇虚招难以借力",
  },
  foldWard: {
    name: "叠罡护体", move: "guard", medium: "ward", support: "guard", herbs: 0,
    after: "strike", setup: "先抢攻，再收势叠罡",
    form: { gesture: "gather", effect: "shell" },
    hint: "护身诀 · 攻后收势，舍去半数攻势。迎重击可卸去大半来劲，遇虚招只能略作遮挡",
  },
  nightSight: {
    name: "照夜分影", move: "discern", medium: "spell", support: "lantern", herbs: 0,
    after: "guard", setup: "先守住身形，再凝神照影",
    form: { gesture: "release", effect: "lantern" },
    hint: "照夜篇 · 守后照破虚影，真身显露时追击。看错来势会露出空门",
  },
  pulseNeedle: {
    name: "引香截脉", move: "strike", medium: "binding", support: "herb", herbs: 1,
    after: "discern", setup: "先辨清气脉，再以药香引针",
    form: { gesture: "release", effect: "pollen" },
    hint: "辨草录 · 辨后耗草 1，截中气脉且撑过本合方能回气。失手仍耗草",
  },
  ...lineageArts,
} as const satisfies Record<
  string,
  {
    name: string;
    move: Move;
    medium: string;
    main?: MainForm;
    support?: SupportForm;
    herbs: number;
    hint: string;
    after?: Move;
    setup?: string;
    form?: TechniqueForm;
  }
>;
export type ManualArt = keyof typeof manualArts;
const manualIds = Object.keys(manualArts) as ManualArt[];

// Preserve command order. Borrowing a specific move never unlocks its siblings.
export function knownManualArts(c: ArtContext) {
  return manualIds.filter((id) => {
    if (isLineageArt(id)) return !!c.dueling && lineageReady(id, c.lineage, c.main, c.mainActive);
    const skill = manualArts[id];
    if ("support" in skill) return !!c.dueling && c.support === skill.support;
    return (c.mainActive && c.main === skill.main && (c.dueling || !("after" in skill))) ||
      c.borrowed === id ||
      (id === "swordRush" && c.tools.includes("sword")) ||
      (id === "qiWave" && c.storedBreath);
  });
}

export function isManualArt(id: string): id is ManualArt {
  return Object.hasOwn(manualArts, id);
}

export function manualCast(main: string | null | undefined, move: string, art?: string) {
  if (art) {
    if (!isManualArt(art)) return;
    const skill = manualArts[art];
    if ("source" in skill) return techniqueCast(skill.source, skill, "burst");
    if ("support" in skill) return techniqueCast(manuals[skill.support], skill, "burst");
    const source = manuals[skill.main];
    // A borrowed attack has a gesture but does not confer the manual.
    return techniqueCast(
      main === skill.main ? source : { school: source.school, color: source.color },
      skill,
      "after" in skill ? "burst" : "full",
    );
  }
  if (!main || !Object.hasOwn(mainCombatArt, main)) return;
  const form = main as MainForm;
  if (manualArts[mainCombatArt[form]].move !== move) return;
  return techniqueCast(manuals[form], { name: manuals[form].basic }, "light");
}

// The same move can be prepared by either caster. Convert its multiplier into
// a flat contribution once, before chapter-specific equipment and finish rules.
type Situation = Pick<
  ArtContext,
  "previous" | "opponent" | "tell" | "support" | "borrowed" | "swordPursuit" | "terrain"
>;
export function returnedForce(incoming: number) {
  return Math.min(8, Math.floor(Math.max(0, incoming) / 2));
}
export function prepareManual(
  id: ManualArt,
  c: Situation,
  damage: number,
  incoming: number,
): TechniqueMove & { note: string } {
  if (isLineageArt(id)) return prepareLineage(id,c.tell,c.opponent === "array",damage,incoming,duelMana.cost);
  const skill = manualArts[id];
  const hit = (factor: number, block: number, note: string) => ({
    name: skill.name,
    source: manuals["support" in skill ? skill.support : skill.main],
    ...("form" in skill ? { form: skill.form } : {}),
    cost: duelMana.cost,
    power: factor === 1 ? 0 : Math.floor(damage * factor) - damage,
    block,
    note,
  });
  switch (id) {
    case "foldWard":
      return c.tell === "guard"
        ? hit(0.5, 10, "抢出的手臂顺势回收，重劲沿两重罡气滑开。")
        : hit(0.5, 2, "罡气合得太早，只挡下余劲。");
    case "nightSight":
      return c.tell === "discern"
        ? { ...hit(1, 2, "两处影子同时散去，指芒直落真身。"), power: 7 }
        : hit(0.7, -4, "追光错认虚影，身前露空。");
    case "pulseNeedle":
      return c.tell === "strike"
        ? { ...hit(0.75, 0, "药香循隙而入，一缕清气沿针尾回转。"), heal: 7 }
        : hit(0.65, -2, "针落偏了，药香散在风里。");
    case "pineVolley":
      return c.tell === "discern"
        ? hit(1.5, -2, "三道剑光穿过虚影，齐落在真身上。")
        : hit(0.75, -6, "分剑扑空，中门大开，承伤+6。");
    case "springBloom":
      return c.tell === "strike"
        ? { ...hit(0.8, 0, "藤根破势，枝头绽出新芽。"), heal: 9 }
        : hit(0.6, -2, "新芽未及舒展便被震散，药气尽失。");
    case "returnWave": {
      if (c.tell !== "guard") return hit(0.6, 0, "来势一虚，蓄息无力可借。");
      const reflected = returnedForce(incoming);
      return {
        ...hit(1, reflected, reflected ? "双掌合拢，卸劲返震+" + reflected + "。" : "掌前一空，无劲可返。"),
        power: reflected,
      };
    }
    case "swordRush": {
      const cover = c.support === "guard" ? 3 : 0;
      if (c.swordPursuit === "intercept") return hit(1.45, incoming + cover, "连剑截住退势。");
      if (c.swordPursuit === "bait") return hit(0.65, cover - 10, "追进了对手的回身之势。");
      if (c.swordPursuit === "short") return hit(1, cover - 3, "前剑赶到，后剑差了半寸。");
      const blocked = c.opponent === "array" && c.tell !== "strike" && c.previous !== "discern";
      const parried = c.opponent === "human" && c.previous === "strike";
      const returning = c.borrowed === id && c.previous === "discern" && c.tell === "strike";
      const note = blocked
        ? "剑锋撞上闭合阵路。"
        : parried
          ? "对手认出追剑来路，截腕回击。"
          : "两道剑光追入空隙，收势更迟。";
      return hit(
        blocked || parried ? 0.85 : returning ? 1.75 : 1.4,
        cover - (parried ? 9 : 5),
        note + (cover ? "护身诀护住收剑空门，承伤−3。" : ""),
      );
    }
    case "qiWave": {
      const heavy = c.tell === "guard";
      if (heavy && c.support !== "lantern") return hit(1.05, -5, "重压扰动蓄息，气刃散开，施法空门承伤+5。");
      return hit(
        1.65,
        -2,
        "蓄息化作气刃越过正面，施法空门承伤+2。" + (heavy ? "照夜篇定住落点，重压未能打散气刃。" : ""),
      );
    }
    case "springBind": {
      let block = c.opponent === "beast" ? 12 : c.opponent === "human" ? 8 : 2;
      let note =
        c.opponent === "array" ? "灵藤无从缚住阵流，只挡下少许余势。" : "药气催出灵藤，缠住来势，留下腾挪余地。";
      if (c.terrain === "wet") {
        block += 3;
        note += "水润木生：灵藤借湿地扎稳，承伤−3。";
      }
      if (c.terrain === "frost") {
        block -= 4;
        note += "霜寒折木：藤梢结霜，承伤+4。";
      }
      if (c.support === "herb") {
        block += 2;
        note += "辨草录调匀药性，承伤−2。";
      }
      return hit(c.borrowed === id && c.tell === "guard" ? 1 : 0.65, block, note);
    }
  }
}
