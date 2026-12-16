import type { State } from "../world";
import { activityInterruption } from "../scene-activity";
import { peiChronology, raceWindows } from "./pei-path";

export type Haul = "left" | "right" | "lift";
export type BridgeLesson = { month: number; haul: Haul };
export type BridgeCommand = { type: "bridgeHaul"; id: string; haul: Haul };

// The empty skiff survives until the next flood. Only the bronze mooring ring
// remains after that. Either scene can reveal the same returning current.
function waterAt(s: State, month: number) {
  const path = peiChronology(s);
  if (
    !path ||
    path.bridge !== "peer" ||
    month < path.month ||
    month >= path.goldenAt
  )
    return;
  const ford = raceWindows(s).find((w) => w.id === "ford");
  if (ford && month >= ford.end) return;
  const old = month >= path.month + 12;
  const left = (s.social.arena.races!.bridge!.move === "late") !== old;
  return { old, side: left ? ("left" as const) : ("right" as const) };
}

export function hasEddy(s: State) {
  const a = s.social?.arena;
  return (
    Object.hasOwn(a ?? {}, "bridgeLesson") || a?.races?.ford?.move === "loop"
  );
}

export function validEddy(s: State) {
  const { bridgeLesson: lesson, races } = s.social.arena;
  if (!hasEddy(s)) return true;
  if (
    Number(s.version) < 113 ||
    !lesson ||
    typeof lesson !== "object" ||
    Array.isArray(lesson) ||
    Object.keys(lesson).length !== 2 ||
    !Number.isSafeInteger(lesson.month) ||
    lesson.month > s.month ||
    (races?.ford && lesson.month > races.ford.month)
  )
    return false;
  const water = waterAt(s, lesson.month);
  if (!water) return false;
  if (lesson.haul !== "lift") return lesson.haul === water.side;
  const foundation = s.proofChronicle?.entries;
  return (
    s.realm >= 1 &&
    Array.isArray(foundation) &&
    foundation.some((e) => e?.fact === "foundation" && e.month <= lesson.month)
  );
}

export function bridgeEddy(s: State) {
  const a = s.social.arena;
  if (
    s.realm > 1 ||
    !a.races?.bridge ||
    a.races.ford ||
    a.bridgeLesson ||
    activityInterruption(s)
  )
    return;
  const water = waterAt(s, s.month);
  if (!water) return;
  const lift =
    s.realm === 1 &&
    !!s.proofChronicle?.entries.some(
      (e) => e.fact === "foundation" && e.month <= s.month,
    );
  return {
    ...water,
    lift,
    title: water.old ? "桥下的铜环" : "桥墩旁的空船",
    call: water.old
      ? "渡工把一截磨断的麻绳递过来。「那回空船早就拖回去了。可每换一根新缆，过几天就断。劳你瞧瞧水底？」"
      : "渡工正拿竹篙去够船尾。「船上没人！劳你搭把手，一使劲儿它就往桥墩上撞。」",
    clue:
      water.side === "left"
        ? "右边的白沫贴着石脚打转。左边那片黄叶沉下去，竟从你脚边浮了上来。"
        : "左边的草茎被压得贴住石脚。右边漂走的半截芦苇，又从岸边冒了出来。",
  };
}

export function bridgeResult(s: State) {
  const lesson = s.social.arena.bridgeLesson;
  if (!lesson) return;
  const old = waterAt(s, lesson.month)?.old;
  const lifted = lesson.haul === "lift";
  const hand = lifted
    ? "你一翻掌，整道水帘升起。"
    : "你顺着回水一兜，缆绳松了。";
  return (
    hand +
    (old
      ? "铜环翻了个面，露出背后的毛刺。渡工拿锉磨平了它。「原来底下还有股水，专往岸边走！」"
      : "空船贴岸滑了回来。渡工一把接住船头。「怪了，这一段撑断过两根篙，你倒让河水给咱推船！」")
  );
}

export function haulBridge(s: State, haul: Haul) {
  const water = bridgeEddy(s);
  if (!water || (haul !== water.side && !(haul === "lift" && water.lift)))
    return false;
  s.social.arena.bridgeLesson = { month: s.month, haul };
  return true;
}
