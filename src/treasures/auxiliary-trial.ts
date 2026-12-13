import { activeCombatScale, type Move } from "../combat";
import { evaluateEquipment, type Treasure } from "../equipment";
import type { State } from "../world";

export const auxiliaryScenes = {
  bell: {
    finding: "指腹擦过钟沿，一圈山纹亮起。钟声落定，桌上的茶水还留着一圈没散的涟漪。",
    cue: "一把细沙迎面洒来。钟声刚起，山纹正往下沉。",
    move: "guard",
    hit: "你沉腕收势。细沙撞上钟影，在鞋尖前落了半圈。",
    miss: "钟影还悬在肘后，沙子已打在袖口。沉腕守住试试。",
  },
  cord: {
    finding: "你解开索扣，窗缝里钻进的风挽住索梢。手一松，索梢反倒绷直了。",
    cue: "悬木荡回，索梢已经缠上木端。此时绳上正好借力。",
    move: "strike",
    hit: "你趁势一引，悬木擦肩而过。回手那一分力也被索子带走了。",
    miss: "悬木摆过，绳索又垂了下来。趁绳绷紧时反击。",
  },
  mirror: {
    finding: "镜里映出两盏灯。你掩住灯芯，只有一道影子跟着暗下去。",
    cue: "两道灯影左右相叠，只有左边那道随风摇晃。",
    move: "discern",
    hit: "你循着摇动的灯影一照，虚光散开，灯座上的细缝亮如银线。",
    miss: "两道虚光叠在了一起。先辨影，看看哪一盏会随风动。",
  },
} as const;

/** Show only this equipped item's contribution, excluding the rest of the loadout. */
export function auxiliaryTrial(s: State, id: Treasure, move: Move) {
  const scene = auxiliaryScenes[id];
  const correct = move === scene.move;
  const source = evaluateEquipment(s, { kind: "turn", move, correct }).sources
    .find(part => part.source === id && part.effect === "auxiliary");
  if (!source) return;
  const unit = activeCombatScale(s);
  const signed = (n: number) => (n > 0 ? "+" : "−") + Math.abs(n * unit);
  const changes = [
    source.damage && `伤害 ${signed(source.damage)}`,
    source.incoming && `承伤 ${signed(source.incoming)}`,
  ].filter(Boolean).join("、");
  return { correct, text: correct ? scene.hit : scene.miss, changes };
}
