import type { ArtContext } from "./arts";
import type { ChainArt } from "./chain";
import { duelMana } from "./duel";
import type { BattleState, CombatAdjustment } from "./types";

type Exchange = Extract<CombatAdjustment, { phase: "exchange" }>;
type Form = {
  id: ChainArt;
  name: string;
  hint: string;
  setup?: { reason: string; value: number };
  intercept?: boolean;
  adjustment: Exchange;
};

// A continuation belongs to the last committed art. A guard that looks
// similar, a projected move or a previous battle cannot grant it.
export function schoolChain(
  c: ArtContext, d: BattleState, realm: number, legacy: number,
): { rule: string; reveal?: boolean; form?: Form } | undefined {
  if (!c.mainActive || realm < 2 || d.cadence === undefined) return;
  if (Math.max(c.discipline?.rank ?? 0, legacy) < 2) {
    const art = c.main === "blade" ? "藏剑断岳" : c.main === "breath" ? "归元分念" : "寄根复萌";
    return { rule: "主修研至通达，或参悟传承第二式，可使「" + art + "」。" };
  }
  const last = d.cadence.split(".").at(-1);
  const banked = last === "bankEdge";
  const rooted = last === "shedForce";
  const late = realm === 3;
  const next = d.turn < 11;
  const canFollow = !c.dueling || c.dueling.playerMana >= 2 * duelMana.chain;
  const exposed = !!d.maxEnemy && d.enemy * 2 <= d.maxEnemy;
  const weak = !!d.maxHp && d.hp * 2 <= d.maxHp;
  // The skill name already opens the battle log. Apply before the chain's
  // own attack / guard factors, recovery still requires surviving the turn.
  const exchange = (damage: number, incoming: number, recovery = 0): Exchange =>
    ({ phase: "exchange", damage, incoming, recovery, note: "" });
  let form: Form | undefined;
  switch (c.main) {
    case "blade":
      if (next && c.previous === "discern") {
        form = {
          id: "bankEdge", name: "听松藏剑",
          hint: canFollow ? "攻势减半，下合断岳可截重击" : "攻势减半，余灵不足接断岳",
          adjustment: exchange(0, -8),
          setup: canFollow ? { reason: "蓄剑断岳", value: 0.095 } : undefined,
        };
      } else if (c.previous === "guard" && (banked || exposed)) {
        form = {
          id: "releaseEdge", name: "听松断岳",
          hint: banked ? "能截重击，未斩尽则露隙" : "倾力反击，未斩尽则露隙",
          adjustment: exchange((late ? 66 : 48) + (banked && exposed ? 30 : 0), 14),
          intercept: banked && c.tell === "guard",
        };
      }
      return {
        rule: "听松辨影后藏剑，断岳可截重击。敌势不逾一半，藏剑更利，寻常守后也能断岳。",
        form,
      };
    case "breath":
      if (next && c.previous === "discern") {
        form = {
          id: "bankEdge", name: "归元分念", hint: "攻势减半，照见下招",
          adjustment: exchange(0, -16),
          setup: { reason: "照见下招", value: 0.11 },
        };
      }
      return {
        rule: "归元辨影后可分念。收去一半攻势守身，下合看清来招与各式得失。",
        reveal: banked,
        form,
      };
    case "spring":
      if (next && c.previous === "strike") {
        form = {
          id: "shedForce", name: "长春寄根",
          hint: canFollow ? "收攻转守，撑过此合回气" : "收攻养脉，余灵不足接复萌",
          adjustment: exchange(0, -6, weak ? 18 : 10),
          setup: canFollow ? { reason: "留根待发", value: weak ? 0.09 : 0.045 } : undefined,
        };
      } else if (rooted && c.previous === "guard") {
        form = {
          id: "releaseEdge", name: "长春复萌", hint: "反击破招，减攻换回气",
          adjustment: { ...exchange(-14, -5, late ? 24 : 16), whenCorrect: true },
        };
      }
      return {
        rule: "长春攻后可寄根，气势不逾一半时回气更多。下合复萌破招也可回气，须撑过来招，皆不耗草。",
        form,
      };
  }
}
