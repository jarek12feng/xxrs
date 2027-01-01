import type { State } from "../world";
import type { Road } from "./road-chapter";
import { actions } from "../first-volume/actions";
import { begin } from "../first-volume/combat";
import { tell } from "../first-volume/encounters";
import { exchangeOptions } from "../first-volume/exchange";
import { freshConclave } from "../conclave/state";
import { freshOuterSea } from "../outer-sea/state";
import { freshTreasures } from "../treasures/state";
import { senseLimit } from "../spirit";
import { moves } from "../combat";

// Only a projection goes back to the first volume. Keep the player's school,
// training, first relic and its temper. Leave the later realms' equipment
// behind. Replay consumes the projection's herbs and RNG, never the original.
function onTheRiver(s: State) {
  const v = s.qiJourney.volume!;
  const p = actions({
    ...s, realm: 0, qi: 240, foundation: 0, mastery: Math.min(s.mastery, 4),
    sense: Math.min(s.sense, senseLimit(0)),
    outerSea: freshOuterSea(), conclave: freshConclave(), treasures: freshTreasures(),
    qiJourney: { ...s.qiJourney, volume: { ...v, flags: { ...v.flags } } },
  });
  begin(p, "chi");
  return p;
}

type Turn = ReturnType<typeof exchangeOptions>["choices"][number];
type Option = Parameters<Road["beat"]>[2][number];

export function ferryCast(s: State) {
  return s.seed % 2 ? "staffParry" : "staffSweep";
}

export function ferrySpar(s: State, path: readonly string[]) {
  const p = onTheRiver(s);
  const { v } = p;
  let round = exchangeOptions(p);
  let last: Turn | undefined;
  let read = false;
  const start = Math.max(path.lastIndexOf("staffMatch:spar"), path.lastIndexOf("staffAgain:spar"));
  for (let i = start + 1; i < path.length; i++) {
    const id = path[i]!.split(":")[0]!;
    if (id === "staffRead") {
      read = true;
      continue;
    }
    const row = id === "staffAuto" ? round.automatic : round.choices.find(c => id === "staffTurn-" + c.id);
    if (!row) break;
    last = row;
    const { battle, exchange, remainingHerbs, outcome } = row.result;
    v.hp = battle.hp;
    v.enemy = battle.enemy;
    v.turn = battle.turn;
    v.prev = row.move;
    if (exchange.correct) v.edge++;
    if (row.blocked) p.clear("shield");
    p.s.herbs = remainingHerbs;
    if (outcome !== "ongoing") break;
    v.roll = p.roll();
    round = exchangeOptions(p);
  }
  const outcome = last?.result.outcome ?? "ongoing";
  const options: Option[] = [];
  let line: string;
  if (outcome === "ongoing") {
    const hidden = !!round.choices[0]?.concealed;
    const seeing = path.at(-1) === "staffRead:spar";
    const cue = tell(v, false, hidden && !seeing);
    line = (seeing ? "手腕微沉，正是方才收篙的那一下。" :
      v.turn ? "" : "你把修为压回炼气，水里映出两张少年的脸。") + "陆迟" + cue + "。";
    for (const row of round.choices) {
      const herb = row.forecast.herbs;
      options.push(["staffTurn-" + row.id, row.name, "spar", "",
        (row.id === row.move ? "" : moves[row.move]) + (herb ? " 拟用草 " + herb : "")]);
    }
    if (hidden && !read) options.push(["staffRead", "忆起篙势", "spar", "", "看清此招 · 限一次"]);
    if (round.automatic) options.push(["staffAuto", "随心应招", "spar", "", "自动一合"]);
    options.push(["staffYield", "让他一剑", "quiet"]);
  } else {
    line = outcome === "win"
      ? "你的剑停在他领口前。陆迟低头瞧了一眼，竟笑出声来。“再来？”"
      : "袖口凉了一下。陆迟用剑脊拍了你一记。“这回可看清了？”";
    options.push(["staffSalute", "收剑，向他一揖", "quiet"]);
    // A repeat starts with the very same roll so another answer can be tried.
    // Reserve ten exchanges, one read, the return to the table and its decision.
    if (path.length <= 24) options.push(["staffAgain", "再拆一回", "spar"]);
  }
  const hit = last?.result;
  const receipt = last && hit ? last.name + (hit.exchange.correct ? "破招" : hit.exchange.counter ? "遭反制" : "未破招") +
    " · 陆迟−" + hit.damage + (hit.incoming ? " · 你−" + hit.incoming : " · 你未伤") +
    (hit.healing ? " · 回气+" + hit.healing : "") + "。" : "";
  return {
    line: (path.at(-1) === "staffRead:spar" ? "" : receipt) + line,
    title: "江心 · 气血　你 " + v.hp + "　陆迟 " + v.enemy,
    options, outcome, last, turn: v.turn,
  };
}
