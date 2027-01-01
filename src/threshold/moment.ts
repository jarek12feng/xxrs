import type { State } from "../world";
import type { SoundCue } from "../sound-cues";
import type { CinemaMusic, Screening } from "../presentation/cinema";
import { isRetreat } from "../high-realms/retreat";
import { heartMemory } from "../high-realms/heart-mirror";
import { crossings } from "../high-realms/passage";

import { active } from "../economy/peers/house";
import { chiRoad } from "../second-volume/return-visits";
import { peerArt } from "../second-volume/attire";

import { past } from "../economy/fortune";
import { names } from "../economy/legacy";
import type { Vessel } from "../economy/holdings";

export type Sequence =
  | { shot: "mind"; shadow: boolean; method?: State["journey"]["main"]; thunder?: boolean }
  | { shot: "honour" }
  | {
      shot: "tool";
      tool: Vessel | "jade" | "sky" | "embryo";
      nascent: boolean;
      phase: "forge" | "bind" | "name" | "spirit";
    }
  | { shot: "lamp"; phase: "teach" | "return" | "send"; peer: string }
  | {
      shot: "past";
      place: "wine" | "empty" | "snow" | "slay" | "spare" | "court";
      peer?: string;
    }
  | { shot: "forge" }
  | {
      shot: "pass";
      who: "su" | "qin";
      step: number;
      end: "clear" | "held" | "apart";
      parting?: "leave" | "withdraw" | "lost";
      alone: boolean;
      thunder: boolean;
    }
  | {
      shot: "retreat";
      months: number;
      age: number;
      nascent: boolean;
      warm: boolean;
      target: number;
      fast: boolean;
      insight?: "blade" | "spring" | "breath";
    }
  | { shot: "memory"; cut: boolean; memory: ReturnType<typeof heartMemory> };

type Cue = readonly [number, SoundCue];
export type Moment = Sequence & {
  title: string;
  description: string;
  seconds: number;
  music: CinemaMusic;
  cues: readonly Cue[];
};
export function shot(
  scene: Sequence,
  title: string,
  description: string,
  seconds: number,
  music: CinemaMusic,
  ...cues: Cue[]
): Screening {
  return {
    kind: "moment",
    moment: { ...scene, title, description, seconds, music, cues },
  };
}

// Only successful commands reach the director. Project just the crossed threshold,
// including the state BEFORE a passage is cleared, never a second battle simulation.
export function momentFilm(
  old: State,
  s: State,
  action: string,
): Screening | undefined {
  if (
    old === s ||
    old.life !== s.life ||
    old.status !== "alive" ||
    s.status !== "alive" ||
    s.social.gender !== "male"
  )
    return;
  const a = old.high,
    b = s.high;
  if (!a || !b) return;
  if (
    a.scene === "contract" &&
    a.bond !== "qin" &&
    b.bond === "qin" &&
    b.scene === "forgeHome"
  )
    return shot(
      { shot: "forge" },
      "同炉共火",
      "刀剑同悬。秦照晚将炉钥放进你掌心。",
      12,
      "cinema-vow",
      [0.6, "minor-gather"],
      [2.4, "blade-ring"],
      [4.35, "cloth-lift"],
      [8.42, "vow"],
      [10.3, "ring-awaken"],
    );
  const visit = reunion(old, s, action) ?? milestone(old, s, action);
  if (visit) return visit;
  const r = a.passage;
  if (
    r &&
    ((a.scene === "crossing" &&
      (b.scene !== "crossing" || b.passage?.step !== r.step)) ||
      (a.scene === "otherGate" && a.scene !== b.scene))
  ) {
    const who = r.wife,
      q = who === "qin",
      step = r.step;
    const end =
      b.scene === "otherGate"
        ? "held"
        : b.passage ||
            ["qinCross", "suCross", "qinLed", "firstSu", "suAhead"].some(
              (k) => b.marks.includes(k) && !a.marks.includes(k),
            )
          ? "clear"
          : "apart";
    const last = end === "clear" && step === 2;
    const alone = r.mode !== "together";
    const thunder = q && a.marks.includes("qinThunder");
    const title = (q ? "秦照晚" : "苏婉宁") + " · " + crossings[step]![1];
    // The attempt already played before the choice at the rift.
    if (end === "apart" && a.scene === "otherGate") {
      const leave = action === "waitYears", withdraw = action === "withdraw";
      const parting = leave ? "leave" : withdraw ? "withdraw" : "lost";
      return shot(
        { shot: "pass", who, step, end, alone, thunder, parting },
        title,
        leave
          ? (q ? "一缕归念越过界缝，绕上听雪。" : "一缕归念越过界缝，落在她的掌心。")
          : withdraw ? "你收回灵光，界缝在两人之间合上。" : "两岸的灵光差了一寸。界缝合上了。",
        4.8,
        leave ? "cinema-farewell" : "cinema-heart",
        [0.45, leave ? "cloth-lift" : "minor-gather"],
        [2.03, leave ? (q ? "blade-ring" : "water-drop") : withdraw ? "cloth-lift" : "stone-echo"],
      );
    }
    const chime: Cue[] =
      last && q
        ? [
            [4.3, "blade-ring"],
            [5.22, "blade-ring"],
            [6.2, "ring-awaken"],
          ]
        : [];
    return shot(
      { shot: "pass", who, step, end, alone, thunder },
      title,
      (q
        ? [
            "听雪刀光映着界缝。",
            "刀背震颤，掌中灵光渐定。",
            "听雪映出满天星火。",
          ][step]!
        : [
            "两轮月下，水纹沿笔尖展开。",
            "定神珠亮起，水纹拢回掌心。",
            "一笔点落，群星相连。",
          ][step]!) + (end === "clear" ? "界壁开了一线。" : end === "held" ? "界缝将合，她还在另一岸。" : "界壁重新合拢。"),
      last ? 10 : 5.8,
      end !== "clear"
        ? "cinema-heart"
        : last
          ? "cinema-grand-gate"
          : q
            ? "cinema-north"
            : "cinema-sluice",
      [0.48, q ? "blade-pass" : "map-brush"],
      [
        1.83,
        thunder && step === 1
          ? "old-thunder"
          : q
            ? "blade-ring"
            : "furrow-water",
      ],
      [
        3.56,
        end !== "clear" ? "stone-echo" : last ? "minor-gather" : "ring-awaken",
      ],
      ...chime,
      ...(last ? ([[7.38, "cloth-lift"]] as Cue[]) : []),
    );
  }
  if (!a.heart && b.heart && a.scene === "heart") {
    const cut = b.heart.choice === "cut",
      memory = heartMemory(old);
    return shot(
      { shot: "memory", cut, memory },
      "碎丹 · " + memory.name,
      cut ? "一剑斩断旧影。" : "旧影没入丹纹。",
      3.3,
      "cinema-heart",
      [0.24, "minor-gather"],
      [1.45, cut ? "sword-passing" : "minor-settle"],
      [2.3, "old-thunder"],
    );
  }
  const months = s.month - old.month;
  if (
    months >= 120 &&
    isRetreat(action) &&
    b.power > a.power
  ) {
    const warm = action === "nurture";
    const insight = action === "insight" || action === "schoolRetreat" ? s.journey.main : undefined;
    return shot(
      {
        shot: "retreat",
        warm,
        insight:
          insight === "breath" || insight === "blade" || insight === "spring"
            ? insight
            : undefined,
        months,
        age: s.age,
        nascent: s.realm === 3,
        target: b.power,
        fast: action === "fast" || action === "rushCrystal",
      },
      warm ? "温火养丹" : "山中岁月",
      "石门闭合。花叶荣枯，窗下积起一层浮尘。",
      warm ? 6 : months >= 600 ? 5 : 3.5,
      "cinema-return",
      [0.18, "stone-echo"],
      [1.35, "water-drop"],
      [
        warm ? 4.42 : months >= 600 ? 3.68 : 2.4,
        warm
          ? "ring-awaken"
          : insight === "blade"
            ? "blade-ring"
            : insight === "spring"
              ? "spring-return"
              : insight === "breath"
                ? "breath-draw"
                : "minor-settle",
      ],
    );
  }
}

function reunion(old: State, s: State, action: string) {
  const a = old.high!,
    b = s.high!;
  const gained = (key: string) =>
    !a.marks.includes(key) && b.marks.includes(key);
  const teach = a.scene === "wick" && gained("taughtLamp");
  if (teach || (a.scene === "oldCourt" && gained("returnAid"))) {
    const peer = peerArt(old, "贺崇", "ready");
    if (peer)
      return shot(
        { shot: "lamp", phase: teach ? "teach" : "return", peer },
        teach ? "回灯式" : "北台 · 再演回灯",
        teach
          ? "贺崇换手，最后一道余雷沿着剑脊折回天上。"
          : "贺崇手指一松，那点火光落进你袖中。",
        7,
        teach ? "cinema-north" : "cinema-return",
        [0.6, "blade-pass"],
        [2.36, "old-thunder"],
        [4.46, "blade-ring"],
        [5.68, "minor-settle"],
      );
  }
  if (
    action === "lendLamp" &&
    a.passage &&
    !a.passage.backed &&
    b.passage?.backed
  ) {
    const peer = peerArt(
      old,
      a.passage.wife === "qin" ? "秦照晚" : "苏婉宁",
      "ready",
    );
    if (peer)
      return shot(
        { shot: "lamp", phase: "send", peer },
        "回灯 · 隔界",
        "一道余雷穿过界缝。她抬手接住了。",
        5.5,
        "cinema-sluice",
        [0.52, "minor-gather"],
        [1.91, "old-thunder"],
        [3.65, "ring-awaken"],
      );
  }
  if (a.scene === b.scene) return;
  if (b.scene === "surrender")
    return shot(
      { shot: "past", place: "snow" },
      "三寸雪",
      "听雪脱手。你的锋芒停在秦照晚咽前三寸。",
      6.2,
      "cinema-heart",
      [0.48, "blade-ring"],
      [1.98, "blade-pass"],
      [3.34, "water-drop"],
    );
  if (a.scene === "surrender") {
    if (gained("qinDead"))
      return shot(
        { shot: "past", place: "slay" },
        "断刀",
        "雪落在断刃上。",
        4.6,
        "cinema-heart",
        [0.72, "sword-passing"],
        [1.38, "vault-bronze"],
      );
    if (gained("qinDepart"))
      return shot(
        { shot: "past", place: "spare", peer: peerArt(old, "秦照晚") },
        "收势",
        "秦照晚拔起听雪，独自下了北岭。",
        4.6,
        "cinema-farewell",
        [0.45, "cloth-lift"],
        [1.44, "blade-ring"],
      );
  }
  if (
    b.scene === "promise" &&
    b.marks.includes("suHe") &&
    active(s, "su") &&
    b.bond === "none"
  )
    return shot(
      { shot: "past", place: "wine" },
      "碎丹前夜 · 迟来的一杯酒",
      "灯下，两柄剑搁在同一处。",
      6.5,
      "cinema-return",
      [0.72, "cloth-lift"],
      [3.51, "water-drop"],
      [4.1, "minor-settle"],
    );
  if (b.scene === "oldFerry" && chiRoad(s).lost)
    return shot(
      { shot: "past", place: "empty" },
      "青石渡 · 空盏",
      "渡口空着一张凳子。风翻起了信角。",
      6,
      "cinema-farewell",
      [1.5, "cloth-lift"],
      [4.12, "water-drop"],
    );
  if (
    b.scene === "oldCourt" &&
    !b.marks.includes("heClosed") &&
    !b.marks.includes("heDead") &&
    !active(s, "he")
  )
    return shot(
      { shot: "past", place: "court" },
      "北台 · 旧剑",
      "碑前留着一柄磨旧的木剑。",
      5,
      "cinema-farewell",
      [1.12, "sword-passing"],
      [3.36, "stone-echo"],
    );
}

function milestone(old: State, s: State, action: string) {
  const a = old.high!,
    b = s.high!;
  const gained = (key: string) =>
    !a.marks.includes(key) && b.marks.includes(key);
  const shadow = gained("shadowTaken");
  if (
    (a.scene === "afterbolt" && b.scene === "emerge" && (action === "divideThunder" || action === "keepThunder")) ||
    shadow
  )
    return shot(
      shadow ? { shot: "mind", shadow } : { shot: "mind", shadow, method: s.journey.main, thunder: action === "keepThunder" },
      shadow ? "出窍分影" : "元婴 · 分念千里",
      shadow ? "镜中身踏水而出。" : "余雷散尽，千里外的青石渡传来一声钟响。",
      7.5,
      shadow ? "cinema-grand-nascent" : "cinema-river",
      [0.58, "minor-gather"],
      [2.31, "veil-slip"],
      [3.71, "cloth-lift"],
      [5.52, shadow ? "water-drop" : "ward-bell"],
      ...(action === "keepThunder" && !shadow ? [[6.48, "ward-bell"] as const] : []),
    );
  const elder =
    old.estate?.history?.duty !== "elder" &&
    s.estate?.history?.duty === "elder";
  if (elder || gained("masterSeal"))
    return shot(
      { shot: "honour" },
      elder
        ? "澄渊 · 受长老印"
        : b.marks.includes("sectSeat")
          ? "外海别院 · 掌印"
          : "本脉 · 受长老印",
      "门人行礼，大印落入掌中。",
      7.5,
      "cinema-homecoming",
      [0.52, "vault-bronze"],
      [2.22, "cloth-lift"],
      [4.81, "seal-press"],
      [5.83, "minor-settle"],
    );
  const h = s.estate?.history;
  type Tool = Extract<Sequence, { shot: "tool" }>;
  const form = (tool: Tool["tool"], phase: Tool["phase"]) => {
    const title =
      tool === "sky"
        ? "太虚梭"
        : tool === "jade"
          ? "山河砚"
          : tool === "embryo"
            ? "潮纹剑胚"
            : names[tool];
    const cue: SoundCue =
      tool === "tideSeal"
        ? "seal-press"
        : tool === "spiritPearl"
          ? "pearl-reflect"
          : tool === "jade"
            ? "ink-rise"
            : tool === "sky"
              ? "rift-draw"
              : "tide-blade";
    const tag = {
      forge: tool === "embryo" ? "出炉" : "认主",
      bind: "定本命",
      name: "应炉鸣",
      spirit: "点灵",
    }[phase];
    return shot(
      { shot: "tool", tool, phase, nascent: s.realm === 3 },
      title + " · " + tag,
      title + "在掌中轻轻一颤。",
      phase === "forge" ? 4.5 : 6.5,
      phase === "spirit" ? "cinema-grand-nascent" : "cinema-grand-elixir",
      [0.24, "minor-gather"],
      [1.78, cue],
      [3.38, phase === "forge" ? "minor-settle" : "ring-awaken"],
    );
  };
  if (h?.vessel && !old.estate?.history?.vessel) return form(h.vessel, "bind");
  if (h?.vessel && !past(old, "trueName") && past(s, "trueName"))
    return form(h.vessel, "name");
  if (!old.estate?.soul && s.estate?.soul) return form(s.estate.soul, "spirit");
  if (gained("relicJade")) return form("jade", "forge");
  if (gained("relicSky")) return form("sky", "forge");
  const blade = s.itemGrowth.golden.blade;
  if (
    blade !== old.itemGrowth.golden.blade &&
    (blade === "embryo" || blade === "attuned")
  )
    return form(blade === "embryo" ? "embryo" : "tideBlade", "forge");
  if (action === "temper" && !old.outerSea.attuned && s.outerSea.attuned)
    return form("tideSeal", "forge");
  if (a.scene === "pearl" && b.scene === "mirror")
    return form("spiritPearl", "forge");
}
