import type { State } from "../world";
import type { MessageDraft } from "../correspondence/sources";

export type FloodAction = "flood:span" | "flood:bank";
export type HighWater = { action: FloodAction; month: number };
export const isFloodAction = (action: string): action is FloodAction =>
  action === "flood:span" || action === "flood:bank";

export const repairMonths = 60;
export function floodMonth(s: State) {
  const entries = s.proofChronicle?.entries;
  if (!Array.isArray(entries)) return;
  const month = entries.find((e) => e?.fact === "pouch")?.month;
  // The first spring freshet after at least nine months on the new circuit.
  if (typeof month === "number")
    return Math.ceil((month + 9 - 3) / 12) * 12 + 3;
}

export function hasHighWater(s: State) {
  return Object.hasOwn(s.qiJourney ?? {}, "highWater");
}

// The dated report proves that this life actually crossed the boundary.
// A single long retreat may receive just the final letter.
export function floodOpening(s: State) {
  if (!s.qiJourney.cultivation?.middle) return;
  const opened = floodMonth(s);
  if (
    opened === undefined ||
    opened > s.month ||
    !Array.isArray(s.correspondence?.letters)
  )
    return;
  const record = s.correspondence.letters.find(
    (l) => l?.id === "flood:ford" || l?.id === "flood:pass",
  );
  if (
    record &&
    record.received ===
      (record.id === "flood:ford" ? opened : opened + repairMonths) &&
    record.received <= s.month
  )
    return opened;
}

export function validHighWater(s: State) {
  if (!hasHighWater(s)) return true;
  const w = s.qiJourney.highWater;
  const opened = floodOpening(s);
  return (
    opened !== undefined &&
    !!w &&
    typeof w === "object" &&
    !Array.isArray(w) &&
    Object.keys(w).length === 2 &&
    isFloodAction(w.action) &&
    Number.isSafeInteger(w.month) &&
    w.month > opened &&
    w.month <= s.month &&
    w.month <= opened + repairMonths &&
    s.correspondence.letters.some(
      (l) => l?.id === "flood:ford" && l.received === opened,
    ) &&
    !s.correspondence.letters.some((l) => l?.id === "flood:pass")
  );
}

export function floodRoad(s: State) {
  const work = s.qiJourney.highWater;
  if (work) return work.action === "flood:span" ? "span" : "bank";
  const opened = floodOpening(s);
  if (opened === undefined) return;
  return s.month >= opened + repairMonths ? "ridge" : "repair";
}

export function floodError(s: State) {
  if (
    s.realm ||
    s.adventure.step !== "done" ||
    s.qiJourney.node ||
    s.qiJourney.cultivation.work ||
    floodRoad(s) !== "repair"
  )
    return "山下已无待修的药道";
  return "";
}

export function mendRoad(s: State, action: FloodAction) {
  s.qiJourney.highWater = { action, month: s.month };
  const late = s.month - 1 >= floodOpening(s)! + 24;
  if (action === "flood:span") {
    const step =
      s.journey.main === "blade"
        ? "剑气托起横梁"
        : s.qiJourney.traces?.includes("moss")
          ? "你踏着逆水步把索头送到对崖"
          : "你运起小周天，将长索抛过断崖";
    return (
      step +
      (late ? "，郁青从新凿的石阶上把它接住。" : "，郁青把索绕上老松。") +
      "头车悬在半空，滑过了涧口。郁青把半尺滑索塞进你掌心。「遇见逆风，试试松手那一下。」"
    );
  }
  const step =
    s.journey.main === "spring"
      ? "长春真气沿根须铺开"
      : s.journey.main === "breath"
        ? "你听准两股回流交错的空隙，把柳桩打进河床"
        : "你气走周天，把柳桩压进河床";
  return (
    step +
    (late
      ? "。温蘅从山脊背来最后一篓柳条。"
      : "。温蘅带着药童把柳条编进桩间。") +
    "泥水渐清，岸根冒出几眼小泉。温蘅递过一只竹筒。「这口泉有两股气。别急着一口咽下。」"
  );
}

export function floodPassage(s: State) {
  if (s.qiJourney.gates !== 1 || s.qiJourney.trial) return;
  switch (floodRoad(s)) {
    case "span":
      return {
        label: "淬脉行气 · 借索荡过",
        cost: "郁青的滑索，回气至多 12，先削势 10",
        recovery: 12,
        lead: 10,
      };
    case "bank":
      return {
        label: "淬脉行气 · 分饮双泉",
        cost: "温蘅的泉筒，回气至多 24",
        recovery: 24,
        lead: 0,
      };
    case "ridge":
      return {
        label: "淬脉行气 · 沿凿痕换步",
        cost: "药队的山脊步，回气至多 15",
        recovery: 15,
        lead: 0,
      };
  }
}

export function floodMail(s: State, before?: State): MessageDraft[] {
  if (
    !before ||
    s.qiJourney.highWater ||
    before.realm ||
    s.realm ||
    s.month <= before.month ||
    before.life !== s.life ||
    !before.qiJourney.cultivation.middle ||
    before.adventure.step !== "done"
  )
    return [];
  const opened = floodMonth(before);
  if (
    opened === undefined ||
    s.month < opened ||
    before.month >= opened + repairMonths
  )
    return [];
  const starts = before.month < opened && before.qiJourney.gates < 2;
  if (!starts && floodOpening(before) === undefined) return [];
  const end = opened + repairMonths;
  const base = {
    sender: "郁青",
    destination: "story",
    reliability: "personal",
  } as const;
  if (before.month < end && end <= s.month)
    return [
      {
        ...base,
        id: "flood:pass",
        kind: "news",
        received: end,
        expires: null,
        title: "山脊上第一趟药车",
        body: "五年前那场山洪把涧桥冲走了。我们一人凿一级，终于在山脊上凿出条车道。末车的小子教我逆风换脚，拿炭在纸背画了三步，你也试试。",
      },
    ];
  if (starts)
    return [
      {
        ...base,
        id: "flood:ford",
        kind: "opportunity",
        received: opened,
        expires: end,
        title: "山洪过后，涧桥断了",
        body: "人都回来了。药车只好绕远，脚夫们在山脊凿路，少说得五年。听松山下的车边挂了截断索，温蘅也带回几根活柳。你得空来看看？",
      },
    ];
  return [];
}
