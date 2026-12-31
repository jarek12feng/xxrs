import type { State } from "../../world";
import { returningWave, secretBeat, trialBeat } from "../../combat";

export const subjects = {
  gate: ["裂界关", "护婴关", "定标关"],
  echo: ["照神阵", "界外身", "小界心魔", "碑中身", "碑中真影"],
  storm: ["试雷阵", "双岸雷潮"],
  forge: ["七针残阵", "遗府镇门阵", "炉中器影", "地肺阴火", "器中劫雷", "七火阵", "母印七火"],
  relic: ["山河砚灵", "太虚梭灵", "霜纹禁", "回星阵", "双星回流", "归潮碑灵", "倒潮遗阵", "回潮掌印", "守闸印灵", "照霜门渡阵"],
  foundation: ["残损护山阵", "落剑残意", "回风阵", "沉井水镜", "试法阵", "照玄阵眼", "逆流", "回脉劫"],
};
const kinds = new Map<string, keyof typeof subjects>();
for (const kind of Object.keys(subjects) as (keyof typeof subjects)[])
  for (const name of subjects[kind]) kinds.set(name, kind);

export function encounter(game: State, actor: string, background: string) {
  const h = game.high;
  let name = actor;
  if (h && !h.duel) {
    if (actor === "劫雷" && (h.trip?.place === "thunderWell" || (!h.trip && h.scene === "twoPlaces")))
      name = "双岸雷潮";
    if (!actor && !h.trip) {
      if (h.scene === "test" && background === "tribulation-platform-v1") name = "试雷阵";
      if (h.scene === "rescue" && background === "infant-mirror") name = "照神阵";
    }
  }
  const kind = kinds.get(name);
  if (kind) return { name, kind };
}

// Match the public sequence of the active duel, including aid fights in the same scenery.
export function visibleBeat(game: State) {
  const high = game.high?.duel;
  const low = game.high ? undefined : game.second?.duel;
  const d = high ?? low;
  if (!d) return { phase: "idle", turn: 0, remaining: 1, reversed: false };
  const { turn, enemy, maxEnemy } = d;
  const key = d.rival ? "" : high?.source ?? low?.foe ?? "";
  const beat = high && trialBeat(key, turn);
  const site = !beat ? secretBeat(high ? game.realm : 1, key, turn) : undefined;
  const wave = high && returningWave(key, turn);
  const phase = beat || site ? (beat?.impact || site?.impact ? "impact" : "lead") : wave ? "wave" : "open";
  const reversed = site?.reversed ?? (wave && turn > 0 ? !!secretBeat(game.realm, key, turn - 1)?.reversed : false);
  return { phase, turn, remaining: maxEnemy ? enemy / maxEnemy : 1, reversed };
}
