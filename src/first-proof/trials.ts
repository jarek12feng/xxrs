import { learnedForm, ascendants, combatArts, knownCombatArts, rareRelics, type Move } from "../combat";
import { trialScene } from "./realm-scenes";
import { gameArtContext } from "../combat/game";
import {
  combatTools,
  getEquipment,
  inspectEquipment,
  listEquipment,
  previewEquipment,
  type EquipmentId,
} from "../equipment";
import { activityInterruption } from "../scene-activity";
import type { State } from "../world";

// Fixed pupils of the array. Neither equipping an item nor advancing within a realm makes them stronger.
const trials = {
  cut: {
    title: "关前截刀",
    name: "劫药客",
    image: "characters/raider.webp",
    ground: "scene2d/qingzhang-pass-v1",
    kind: "human",
    // An untrained blade can finish in two beats with the sword, but not bare-handed.
    hp: [48, 82, 136, 216],
    force: [16, 25, 40, 65],
    pattern: ["discern", "strike", "guard", "strike"],
    tells: {
      discern: "刀影斜斜分作两道，车辙里却只溅起一点泥。",
      strike: "他跨过翻倒的药车，举刀时肋下空了。",
      guard: "刀背卷着碎石迎头砸下，车辕已裂了半寸。",
    },
    win: "断刀滚下山坡，车轮越过了关口。",
  },
  ward: {
    title: "井下镇流",
    name: "守井石傀",
    image: "characters/golem.webp",
    ground: "foundation-journey/well-echo-chamber",
    kind: "array",
    // Leave room for an early cultivator to survive the flood and strike the core.
    hp: [33, 63, 102, 164],
    force: [21, 31, 43, 68],
    pattern: ["discern", "guard", "strike", "discern"],
    tells: {
      discern: "三颗阵眼一齐亮起，只有左侧那颗在水底留了光。",
      guard: "石臂直落井心，倒卷的水墙挤满石室，来势骤重。",
      strike: "水落了，石傀还在拔石缝里的手，阵心大开。",
    },
    win: "石傀双臂垂下，井底重新响起了滴水声。",
  },
  reflect: {
    title: "潭边破相",
    name: "护泉青鳞蟒",
    image: "scene2d/spring-python-v1.png",
    ground: "qi-progression/medicine-valley-spring",
    kind: "beast",
    hp: [40, 71, 105, 165],
    force: [18, 29, 43, 66],
    pattern: ["guard", "discern", "strike", "guard"],
    tells: {
      guard: "潭水轰然立起，蛇尾裹着浪头直拍胸口。",
      discern: "水面钻出三颗蛇头，最远的那颗却没有倒影。",
      strike: "青蟒一口咬进树身，颈下白鳞尽露。",
    },
    win: "潭面三道影子合而为一，青蟒缩进了石窟。",
  },
} as const;
export type Trial = keyof typeof trials;
export function trialFor(realm: number, id: Trial) {
  const base = trials[id];
  return { ...base, ...(trialScene(realm, id) ?? {}) };
}
const routes: Record<EquipmentId, Trial> = {
  vial: "ward",
  sword: "cut",
  bell: "ward",
  cord: "reflect",
  mirror: "reflect",
  spiritPearl: "reflect",
  tideBlade: "cut",
  tideSeal: "ward",
};
const bonds: Record<Move, Trial> = { guard: "ward", strike: "cut", discern: "reflect" };
export function canProve(s: State) {
  return (
    s.adventure.step === "done" &&
    s.rift?.phase !== "active" &&
    !s.shortLoops.work &&
    !activityInterruption(s)
  );
}
export type Focus = {
  tool?: EquipmentId;
  name: string;
  trial: Trial;
  preview: boolean;
  equipped: State;
  without: State;
};

// The control differs by the selected implement alone. A borrowed projection never bypasses capacity.
export function focuses(s: State): Focus[] {
  if (!canProve(s)) return [];
  const list: Focus[] = [];
  const high = s.treasures.ascendant?.active;
  if (high)
    list.push({
      name: ascendants[high].name,
      trial: high === "jade" ? "ward" : "cut",
      preview: false,
      equipped: s,
      without: { ...s, treasures: { ...s.treasures, ascendant: undefined } },
    });
  const id = s.treasures.rare?.bonded;
  // A bond cannot respond to a basic action. Never offer a comparison with no compatible art.
  if (
    id &&
    knownCombatArts(
      gameArtContext(s, { previous: "none", opponent: "beast", tell: rareRelics[id].move }),
    ).some((art) => combatArts[art].move === rareRelics[id].move)
  )
    list.push({
      name: rareRelics[id].name,
      trial: bonds[rareRelics[id].move],
      preview: false,
      equipped: s,
      without: { ...s, treasures: { ...s.treasures, rare: undefined } },
    });
  const active = combatTools(s);
  const bag = listEquipment().filter((tool) => !active.includes(tool) && inspectEquipment(s, tool).rank);
  for (const tool of [...active.reverse(), ...bag]) {
    const preview = !active.includes(tool);
    const result = previewEquipment(s, [{ kind: preview ? "deploy" : "withdraw", id: tool }]);
    if (result.error) continue;
    const equipped = preview ? result.next : s;
    // A trial main weapon can replace a different main weapon. The control leaves the hand empty.
    const without = preview ? previewEquipment(equipped, [{ kind: "withdraw", id: tool }]).next : result.next;
    list.push({ tool, name: getEquipment(tool).name, trial: routes[tool], preview, equipped, without });
  }
  return list;
}

// Exercise the opening against a fixed, readable sequence. Both sides face exactly the same moves.
export function formTrial(f: Focus) {
  if (f.tool !== "vial" && f.tool !== "sword") return;
  const c = gameArtContext(f.equipped, { previous: "none", opponent: "human", tell: "guard" });
  const form = c.mainActive && learnedForm(c.main, f.tool, c.insight);
  if (!form) return;
  const cut = trialFor(f.equipped.realm, "cut");
  const reflect = trialFor(f.equipped.realm, "reflect");
  const sequence = (
    base: typeof cut | typeof reflect,
    pattern: readonly Move[],
    force: readonly number[] = base.force,
  ) => ({ ...base, pattern, force, title: form.name + " · " + base.title });
  const foe =
    form.art === "qiWave"
      ? sequence(reflect, f.tool === "sword" ? reflect.pattern : ["guard", "guard", "strike", "discern"])
      : form.art === "springBind"
        ? sequence(cut, ["strike", "guard", "discern", "strike"])
        : form.art === "vialStream"
          ? sequence(cut, ["discern", "guard", "strike", "discern"], [10, 16, 25, 40])
          : sequence(cut, f.tool === "sword" ? cut.pattern : ["guard", "strike", "discern", "strike"]);
  return { form, foe };
}
