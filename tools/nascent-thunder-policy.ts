/** Deterministic test policy using the same visible forecasts as the UI. */
import type { State, Intent } from "../src/core";
import { thunderExchange } from "../src/nascent-soul/thunder";
export function chooseThunderMove(s: State) {
  const b = s.nascentSoul.thunder.battle!;
  return (["guard", "strike", "discern"] as const)
    .map((move) => {
      const p = thunderExchange(s, move, true)!;
      return {
        move,
        score:
          p.incoming >= b.hp + p.healing
            ? -10000
            : p.damage >= b.enemy
              ? 10000 - p.incoming / (b.combatScale ?? 1)
              : (p.damage +
                Math.min(p.healing, b.maxHp - b.hp) * 1.5 -
                p.incoming * 1.8) / (b.combatScale ?? 1),
      };
    })
    .sort((a, b) => b.score - a.score)[0]!.move;
}

// Apply after historical edits, whose indices refer to the original recordings.
// Trial lightning and every non-combat command are preserved.
export function readFormalTrial(steps: Intent[], choices: string) {
  const isMove = (cmd: Intent) =>
    cmd.type === "nascentSoul" && cmd.action.kind === "thunderMove";
  let end = steps.length;
  while (end && !isMove(steps[end - 1]!)) end--;
  let start = end;
  while (start && isMove(steps[start - 1]!)) start--;
  if (end - start < 6) throw Error("No formal thunder trial in recording");
  const chosen = [...choices].map((key): Intent => {
    const move = key === "s" ? "strike" : key === "d" ? "discern" : key === "g" ? "guard" : null;
    if (!move) throw Error("Invalid thunder response");
    return { type: "nascentSoul", action: { kind: "thunderMove", move } };
  });
  return [...steps.slice(0, start), ...chosen, ...steps.slice(end)];
}

// Branch from the actual checkpoint. A difference in armour or injuries can
// change wave boundaries, so never assume a fixed number of formal turns.
export function* forecastTrial(steps: Intent[], current: () => State): Generator<[number,Intent]> {
  let serial = 0;
  let replaced = false;
  for (const cmd of steps) {
    if (cmd.type === "nascentSoul" && cmd.action.kind === "thunderMove") {
      if (replaced) continue;
      if (current().nascentSoul.thunder.battle?.kind === "tribulation") {
        replaced = true;
        for (let turn = 0; turn < 36 && current().nascentSoul.thunder.battle; turn++) {
          yield [serial++, {type:"nascentSoul",action:{kind:"thunderMove",move:chooseThunderMove(current())}}];
        }
        continue;
      }
    } else replaced = false;
    yield [serial++, cmd];
  }
}
