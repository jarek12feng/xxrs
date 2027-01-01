import { rivalIntent } from "../combat";
import type { State } from "../world";
import { combat } from "./combat";
import { courtBattle, courtPage } from "./court-play";
import type { Footage } from "./court-record";

export const bout = {
  contest: "诸宗争席", champion: "诸宗争魁", he: "截潮独传",
  north: "北台应帖", pledgeBlades: "生死帖", blindSide: "潮图伏阵", rematch: "复演末剑",
};

// Nothing except a read-only projection and commands escapes this rehearsal.
// A fresh copy is needed only when changing an earlier decision. All turns,
// including a run-up to a selected exchange, use the real combat commands.
export function courtTrial(s: State, f: Footage, requested = 0) {
  const key = s.high!.court?.gold === f ? "gold" : "north";
  if (s.high!.scene !== "oldCourt" || s.high!.court?.[key] !== f ||
    !Number.isInteger(requested) || !f.turns[requested]) throw Error("旧战无此合");
  const state = courtBattle(structuredClone(s), f);
  const v = state.high;
  const d = v.duel!;
  const priorWins = v.wins;
  const log: { id: string; stroke: Footage["turns"][number]; automatic: boolean }[] = [];
  let p = courtPage(state, f);
  combat(p);

  function advance(id: string, automatic = false) {
    if (!v.duel || id === "withdraw") return false;
    const action = p.list.find(a => a.id === id && !a.blocked);
    if (!action) return false;
    action.run();
    // Read back the engine's committed record, including clamping on a
    // lethal hit, any deflection and the actual action chosen by auto.
    log.push({ id, stroke: v.court![key]!.turns.at(-1)!, automatic });
    if (v.duel) {
      p = courtPage(state, f);
      combat(p);
    }
    return true;
  }
  // No retrospective stat reconstruction. Seek by playing the remembered
  // actions on today's build. A missing art falls back to its basic stance.
  // If that ends the bout early, report that outcome instead of reviving it.
  for (const old of f.turns.slice(0, requested)) {
    const same = p.list.find(a => a.text === old.name && !a.blocked && a.id !== "auto");
    if (!advance(same?.id ?? old.move, true)) break;
  }
  function view() {
    const plan = v.duel && rivalIntent(d, f.name, d.maxEnemy!);
    return {
      round: log.length, log: [...log], hp: d.hp, maxHp: d.maxHp!, enemy: d.enemy, maxEnemy: d.maxEnemy!,
      mana: d.rival?.pools.playerMana, charge: d.rival?.pools.focus,
      foeMana: d.rival?.pools.mana, uses: d.rival?.pools.uses,
      threat: plan ? {
        name: plan.skill.name, sign: plan.skill.sign, response: plan.skill.response,
        tool: plan.invoke ? plan.style.artifact.name : "", technique: plan.style.technique,
        tell: p.frame.tell,
      } : undefined,
      status: v.duel ? "ongoing" : v.wins > priorWins ? "win" : "loss",
      actions: v.duel ? p.list.filter(a => !a.blocked && a.id !== "withdraw").map(
        ({ id, text, hint, prediction, advice, flourish }) => ({ id, text, hint, prediction, advice, flourish })
      ) : [],
    } as const;
  }
  return { view, play: (id: string) => advance(id) };
}
