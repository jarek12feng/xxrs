import { combatArts, combatArtHerbError, combatArtSetupError, mainCombatArt, type CombatArt } from "./arts";
import type { AutoChoice, AutoSituation } from "./auto-plan";

type Style = keyof typeof mainCombatArt;

/** A setup lock or missing herb leaves the style known, but never makes the move playable. */
export function availableStyle(main: string | null | undefined, options: readonly AutoChoice[]): Style | undefined {
  if (main !== "blade" && main !== "breath" && main !== "spring") return;
  const art = mainCombatArt[main];
  const option = options.find(o => o.id === art);
  if (!option) return;
  if (!option.disabled && option.forecast) return main;
  if (!option.disabled || option.warning) return;
  if (art === "qiWave" && option.detail === combatArtSetupError(art, "")) return main;
  if (art === "springBind" && option.detail === combatArtHerbError(art, 0)) return main;
}

/** Compare fractions of the two vigor bars. Their displayed units can differ across realms. */
export function styleScore(
  style: Style, id: string, forecast: NonNullable<AutoChoice["forecast"]>, hp: number,
  { enemy, enemyMax, playerMax, previous, heavy }: AutoSituation,
) {
  const { damage, healing, incoming, herbs, outcome } = forecast;
  if (outcome === "win" || (!outcome && damage >= enemy)) return { score: Infinity, reason: "趁势收招" };
  // 长春守过一合后以收尾为先，允许转攻多承受一些压力。
  const counter = style === "spring" && previous === "guard";
  const attack = damage / Math.max(1, style === "spring" ? enemy : enemyMax);
  const loss = (incoming - healing) / Math.max(1, playerMax);
  const exposed = incoming * 2 > hp;
  const cost = loss / 2 + Math.max(0, incoming / hp - (counter ? 0.75 : 0.5));
  const saveHerbs = herbs && hp * 4 > playerMax * 3 ? 0.1 : 0;
  const score = attack - cost - saveHerbs;
  const move = Object.hasOwn(combatArts, id) ? combatArts[id as CombatArt].move : id;
  const reason = move === "discern" ? "辨明虚实" : move === "guard" ? "卸力护身" : "转势反击";

  if (style === "blade") {
    // A second strike has to justify its full exposure. A clean intercept can still win out.
    if (id === "swordRush") {
      // Crossing half vigor already increases cost. Never drop the pursuit
      // penalty at that boundary or a more dangerous rush can score higher.
      const risk = previous === "strike" ? Math.max(0, loss / 2) : 0;
      return { score: score - risk, reason: "乘隙追剑" };
    }
    if (id === "tideCut") return { score, reason: previous === "guard" ? "守后回潮" : "辨后破罡" };
    return { score, reason };
  }

  if (style === "spring") {
    // 面对重击，满势也要权衡承伤，额度不足时可收锋卸力。守后仍优先反击。
    const sustain = (heavy || hp * 4 <= playerMax * 3) && previous !== "guard";
    // 抵消承伤后不再放大回气收益，避免一味运瓶。
    const protection = sustain ? 2 * Math.max(loss, 0) : 0;
    return { score: score - protection, reason: healing ? "回春续势" : id === "springBind" ? "缚形卸力" : reason };
  }

  // 蓄息和保留气刃的偏好相同。迎重击时气刃易散，截势可直接按收益竞争。
  const setup = 0.08;
  if (move === "guard" && previous !== "guard" && incoming * 5 <= hp) {
    return { score: score + setup, reason: "蓄息" };
  }
  if (id === "releaseEdge" && !heavy) return { score: score - setup, reason };
  if (id === "qiWave") return { score: score + (!exposed && !heavy ? 0.04 : 0), reason: "释息成刃" };
  return { score, reason: heavy && move === "guard" ? "卸下重压" : reason };
}
