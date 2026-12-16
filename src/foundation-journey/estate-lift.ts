import type { State } from "../world";
import type { StoneAction } from "../qi-journey/breath-stone";
import type { FloodAction } from "../qi-journey/high-water";

export type LiftBeat = "rise" | "ebb";
const lessons = {
  "stone:clinic": {
    beat: "ebb",
    memory: "听息石长鸣停了，温蘅才松开你的腕脉。眼前水声一歇，缠住木架的细根也松开了。",
    action: "你照温蘅当年缓息的节拍，等细根松开，才往上托。",
  },
  "stone:cart": {
    beat: "rise",
    memory: "当年巩砚等末车一起使劲。你看着最后一根扁担，水往上涌时，它才跟头两根一齐弯下来。",
    action: "你想起和巩砚推车的那一回，等到三根扁担一同弯下，喝了一声「起」！",
  },
  "stone:clay": {
    beat: "ebb",
    memory: "真石早让巩砚取走了，你却听过空座的回声。掌下也有两声，水一退，第二声便从架底透了出来。",
    action: "你循着旧石座掌印里听过的那道回声，趁水落时托住架底。",
  },
  "flood:span": {
    beat: "rise",
    memory: "山洪那年，郁青让你试滑索松手的那一下。眼前水刚顶上来，绳结就松开一线，等水落了又绞得死紧。",
    action: "你照着郁青教的松索手法，趁水涌起，让绳结滑过木桩。",
  },
  "flood:bank": {
    beat: "ebb",
    memory: "当初和温蘅修柳岸，柳桩要落在实处。眼下摸到的桩脚已经浮了，水退时，桩尖才抵住硬土。",
    action: "你照着当年修柳岸的手法，等水退下，先把桩脚按进硬土。",
  },
} as const satisfies Record<StoneAction | FloodAction, {beat: LiftBeat; memory:string; action:string}>;

export function estateLift(s: State) {
  const q = s.foundationJourney, route = q.growth.routes.estate;
  if (s.realm !== 1 || q.location !== "estate" || q.ferry < 4 || q.cultivation < 200 ||
      !route.prepared || route.choice || q.duel || s.secretPact.site !== "away" ||
      s.wayfaring.trip || s.wayfaring.passage) return;
  // A late visit to the empty stone seat is its own lesson. A letter alone isn't.
  const action = s.qiJourney.breathStone?.action ?? s.qiJourney.highWater?.action;
  return action && lessons[action];
}

export function liftRoots(beat: LiftBeat) {
  return { kind:"routeChoose", route:"estate", choice:"careful", lift:beat } as const;
}

export function liftedRootsResult(s:State) {
  const lesson = estateLift(s)!;
  return lesson.action + "你把筑基灵元分作两股，一股托住老根，一股引水绕过木架。药工趁势塞进新楔。守满一月，根床没少一株，三株灵草也省下了。";
}
