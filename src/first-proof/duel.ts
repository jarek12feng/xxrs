import { earnedName } from "../techniques/earned";
import {
  activeForm,
  ascendants,
  ascendantTrigger,
  combatArts,
  executeBattleAction,
  moves,
  startRealmBattle,
  type CombatArt,
  type Move,
} from "../combat";
import { chainWindow, gameArtContext, gameArts, readiness, tacticalPreview } from "../combat/game";
import type { State } from "../world";
import { focuses, formTrial, trialFor, type Focus } from "./trials";
import { previewEquipment } from "../equipment";

export type Choice = Move | CombatArt;
export function start(f: Focus, rehearse = false) {
  const drill = rehearse ? formTrial(f) : undefined;
  const foe = drill?.foe ?? trialFor(f.equipped.realm, f.trial);
  const s = f.equipped;
  const hp = foe.hp[s.realm];
  const side = (player: State) => ({
    battle: startRealmBattle(player, readiness(player).hp, hp),
    herbs: 3,
    outcome: "ongoing" as "ongoing" | "win" | "loss",
    art: undefined as CombatArt | undefined,
    technique: undefined as string | undefined,
    previous: "none" as string,
    damage: 0,
    incoming: 0,
    healing: 0,
  });
  return { drill, performed: false, foe, hp, player: side(s), control: side(f.without), action: "" };
}
export type Duel = ReturnType<typeof start>;
// The gift preview and the actual yard share the same two exchanges.
// Stop suggesting a sequence as soon as the player takes a different line.
export function lessonMove(f: Focus, d: Duel): Choice | undefined {
  if (f.equipped.realm || d.drill || d.player.outcome !== "ongoing" ||
      (f.tool !== "sword" && f.tool !== "vial")) return;
  if (!d.player.battle.turn) return "discern";
  if (d.player.battle.turn !== 1 || d.player.previous !== "discern") return;
  const art = f.tool === "sword" ? "swordRush" : "vialStream";
  return options(f, d).some(o => o.id === art && !o.error) ? art : tell(d).expected;
}

export function giftTrial(s: State, tool: "sword" | "vial") {
  if (s.realm || s.journey.relics[tool] || s.expedition.cleared !== 1 || s.journey.learning.relic) return;
  const gear = previewEquipment(s, [{ kind: "acquire", id: tool }, { kind: "equip", id: tool }]);
  if (gear.error) return;
  const focus = focuses(gear.next).find(f => f.tool === tool);
  if (!focus) return;
  let duel = start(focus);
  const sequence: Choice[] = [];
  const names: string[] = [];
  for (let i = 0; i < 2; i++) {
    const id = lessonMove(focus, duel);
    if (!id) break;
    const next = strike(focus, duel, id);
    if (next === duel) return;
    sequence.push(id);
    names.push(Object.hasOwn(moves, id) ? moves[id as Move] : combatArts[id as CombatArt].name);
    duel = next;
  }
  if (!sequence.length) return;
  const result = comparison(duel);
  return { moves: sequence, result, line: duel.foe.title + " · " + names.join(" → ") + " · " + result };
}
type Side = Duel["player"];
export function tell(d: Duel) {
  const expected = d.foe.pattern[Math.min(d.player.battle.turn, d.foe.pattern.length - 1)]!;
  return { expected, text: d.foe.tells[expected] };
}
function context(s: State, d: Duel, side: Side) {
  return gameArtContext(
    { ...s, herbs: side.herbs },
    {
      chain: chainWindow(side.battle),
      previous: side.previous,
      tell: tell(d).expected,
      opponent: d.foe.kind,
      terrain: d.foe.kind === "human" ? "plain" : "wet",
    },
  );
}
export function options(f: Focus, d: Duel) {
  if (d.player.outcome !== "ongoing") return [];
  return [
    ...Object.entries(moves).map(([id, name]) => ({ id: id as Move, name, error: "", hint: "" })),
    ...gameArts(context(f.equipped, d, d.player)),
  ];
}
function fight(s: State, d: Duel, side: Side, move: Move, art?: CombatArt): Side {
  if (side.outcome !== "ongoing") return side;
  const c = context(s, d, side);
  const usable = art && gameArts(c).some((o) => o.id === art && !o.error) ? art : undefined;
  // Attacking the exposed core after the flood makes a defensive second move viable.
  const flood = d.foe.kind === "array" && side.battle.turn === 1;
  const exposed = d.foe.kind === "array" && side.battle.turn === 2 && move === "strike";
  const attack = d.foe.force[s.realm] + (flood ? [8, 14, 18, 30][s.realm] : 0);
  const result = executeBattleAction(
    side.battle,
    side.herbs,
    { turnLimit: d.foe.pattern.length, resolution: "journey" },
    () =>
      tacticalPreview(
        { ...s, herbs: side.herbs },
        {
          counterplay: { foe: d.foe.kind, realm: s.realm },
          battle: side.battle,
          move,
          effect: side.previous,
          encounter: { attack, hp: d.hp, pattern: d.foe.pattern },
          adjustments: exposed ? [{ phase: "exchange", damage: 6, incoming: 0, note: "阵心大开" }] : [],
          art: usable ? { id: usable, context: c } : undefined,
        },
      ),
  );
  if (!result) return side;
  const { battle, outcome, damage, incoming, healing, remainingHerbs: herbs } = result;
  return { battle, outcome, damage, incoming, healing, herbs, art: usable, technique: earnedName(result.exchange.note), previous: move };
}

// Carry each side's own losses, herbs and last move. Never revive a defeated control to count later hits.
export function strike(f: Focus, d: Duel, id: Choice): Duel {
  const choice = options(f, d).find((o) => o.id === id);
  if (!choice || choice.error) return d;
  const art = Object.hasOwn(combatArts, id) ? (id as CombatArt) : undefined;
  const move = art ? combatArts[art].move : (id as Move);
  const player = fight(f.equipped, d, d.player, move, art);
  if (player === d.player) return d;
  const high = f.equipped.treasures.ascendant?.active;
  const reaction =
    high && ascendantTrigger(high, d.player.previous, move) ? " · " + ascendants[high].art : "";
  const performed =
    d.performed || !!(art && d.drill && activeForm(context(f.equipped, d, d.player), art) === d.drill.form);
  return {
    ...d,
    performed,
    player,
    control: fight(f.without, d, d.control, move, art),
    action: choice.name + reaction + (player.technique ? " · " + player.technique : ""),
  };
}

export function comparison(d: Duel) {
  const a = d.player,
    b = d.control;
  if (a.outcome === "win" && b.outcome === "loss") return "同样出手，带器破阵，撤器败退。";
  if (a.outcome === "win" && b.outcome === "ongoing") return "带器已破阵，撤器还须接招。";
  if (a.outcome !== "win" && b.outcome === "win") return "撤器时已破阵，换个出手时机再试。";
  if (a.outcome === "win" && b.outcome === "win" && a.battle.turn > b.battle.turn)
    return "撤器时早了 " + (a.battle.turn - b.battle.turn) + " 合破阵。";
  const hp = a.battle.hp - b.battle.hp,
    enemy = b.battle.enemy - a.battle.enemy;
  return (
    [
      hp ? (hp > 0 ? "多留气势 " : "少留气势 ") + Math.abs(hp) : "",
      enemy ? (enemy > 0 ? "多削势 " : "少削势 ") + Math.abs(enemy) : "",
    ]
      .filter(Boolean)
      .join(" · ") || "两边余势相同。"
  );
}
