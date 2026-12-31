
import { expect, it } from "vitest";
import { createGame, type State } from "../src/core";
import { startRealmBattle } from "../src/combat";
import { tacticalPreview, readiness } from "../src/combat/game";

import { earnedTurn, earnedArts, earnedName } from "../src/techniques/earned";
const g = createGame("沈青禾", "sword", 127, "perceptive", "male");
g.realm = 2;
g.proofChronicle ??= { entries: [] };

it("五篇功诀分别改变真实战斗的第三合、第四合攻防，错招或时机不对无增益", () => {
  for (const id of Object.keys(earnedArts) as Array<keyof typeof earnedArts>) {
    const art = earnedArts[id],
      turn = id.startsWith("crown") ? 2 : 3;
    const move = art.move,
      effect = move === "strike" ? "guard" : "strike";
    const s = structuredClone(g);
    s.proofChronicle!.entries.push({ fact: id, month: s.month, realm: 2 });
    const battle = { ...startRealmBattle(s, readiness(s).hp, 400), turn };
    const go = (state: State) =>
      tacticalPreview(state, {
        encounter: { attack: 50, hp: 400, pattern: [move] },
        battle,
        move,
        effect,
        useHerbs: false,
      });
    const plain = go(g)!,
      boosted = go(s)!;
    expect(earnedName(boosted.note)).toBe(art.name);
    expect(boosted.damage - plain.damage).toBe(100 * art.damage);
    expect(plain.incoming - boosted.incoming).toBe(100 * art.block);
    expect(earnedTurn(s, turn - 1, effect, move, true)).toBeUndefined();
    expect(earnedTurn(s, turn, move, move, true)).toBeUndefined();
    expect(earnedTurn(s, turn, effect, move, false)).toBeUndefined();
  }
});
