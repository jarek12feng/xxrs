import { observations, assistance } from "./field-observations";
import { rootHarvest, sharedRoot } from "./root-harvest";
import { lineageStage, swordHarvest } from "./sword-harvest";
import { thunderShellBenefit } from "../nascent-soul/thunder-shell";
import { settleResources, formatStones } from "../economy";
import { monthlyWorkIncome } from "../preparation-rates";
import type { Command, State, QueueAction } from "../world";
import { activityInterruption } from "../scene-activity";
import { advanceMonths } from "../timeline";
import { nascentCap, nascentRetreatAvailable } from "../nascent-journey/growth";
import { foundationCap, goldenCap, qiCap } from "./caps";

const stages = ["qi", "foundation", "golden", "nascent"] as const;
type Stage = (typeof stages)[number];
type Form = "spring" | "blade" | "breath";
type Choice = "retreat" | "seek";
export type FieldCommand = {
  id: string;
  type: "fieldPractice";
  choice: Choice;
  hire?: true;
};
interface Practice {
  form: Form;
  opened: number;
  progress: number;
  prepared?: number;
  started?: number;
  elapsed?: number;
  choice?: Choice;
  hired?: true;
  spent?: true;
}
export type FieldPractice = Partial<Record<Stage, Practice>>;
const paths = {
  qi: {
    name: "泉底回流",
    window: 48,
    ripen: 12,
    gain: 60,
    cost: 96,
    journey: "循水脉入泉底",
    prize: "泉心护脉 · 无伤、灵流无紊乱时，服丹筑基必成",
  },
  foundation: {
    name: "雪岭芝踪",
    window: 96,
    ripen: 24,
    gain: 100,
    cost: 240,
    journey: "守候雪岭芝开",
    prize: "带回凝露芝心，免闯药圃，仍须开炉炼丹",
  },
  golden: {
    name: "离照雷痕",
    window: 180,
    ripen: 48,
    gain: 150,
    cost: 648,
    journey: "沿雷痕寻蜕",
    prize: "",
  },
  nascent: {
    name: "天门回潮",
    window: 480,
    ripen: 96,
    gain: 360,
    cost: 1800,
    journey: "坐观天门潮汐，传下引渡之法",
    prize: "引渡人 · 叩门三关任选一次失手，循传人灯火再试",
  },
};
const required = { spring: 3, blade: 1, breath: 6 };
function reached(s: State, key: Stage) {
  switch (key) {
    case "qi":
      return s.qiJourney?.gates === 2;
    case "foundation":
      return (
        Array.isArray(s.foundationJourney?.won) &&
        s.foundationJourney.won.includes("exit")
      );
    case "golden":
      return s.lizhao?.cleared;
    case "nascent":
      return (
        !!s.nascentJourney?.gate?.response &&
        s.nascentJourney.gate.response !== "none"
      );
  }
}
function dates(p: Practice, path: (typeof paths)[Stage]) {
  const close = p.opened + path.window;
  return {
    deadline:
      p.form === "blade" && p.prepared !== undefined
        ? Math.min(close, p.prepared + 3)
        : close,
    ready:
      p.prepared === undefined
        ? undefined
        : p.prepared + (p.form === "spring" ? path.ripen : 0),
  };
}
// The fire seed can only be attuned before the late-stage Li Zhao journey.
function practicePath(s:State,key:Stage){
  if(key!=="golden"||s.discoveries?.eye!=="attuned")return paths[key];
  return {...paths.golden,cost:96,journey:"借玄海火种照出雷纹，直入离照寻蜕"};
}
export function currentPractice(s: State, hire = false) {
  const key = stages[s.realm]!;
  const p = s.fieldPractice?.[key];
  if (!p) return;
  const path = key==="golden" ? {...practicePath(s,key), prize:thunderShellBenefit(s)} : paths[key];
  const { ready, deadline } = dates(p, path);
  const months = required[p.form] - p.progress;
  const room = practiceRoom(s);
  const late = s.realm === 3 && s.nascentJourney.confluence;
  const root = rootHarvest(s);
  const base = late ? 108 - (root?.picked ? sharedRoot : 0) : path.gain;
  const swordBonus = p.form === "blade" && (!late || !!s.daoLineage?.practice?.edge);
  const sword = p.form === "blade" ? swordHarvest(s) : undefined;
  const gain = Math.min(sword?.gain ?? (swordBonus ? (base * 3) / 2 : base), room);
  const gathered = p.form === "spring" ? Math.min(path.gain / 2, room) : 0;
  const price =
    p.form === "breath" ? [6, 18, 36, 72][s.realm]! * monthlyWorkIncome(s) : 0;
  const cost = path.cost / (p.hired || hire ? 2 : 1) - (p.elapsed ?? 0);
  const expired = !p.choice && !p.elapsed && s.month > deadline;
  const activity: "gather" | "work" | "cultivate" | "train" =
    p.form === "spring"
      ? "gather"
      : p.form === "breath"
        ? "work"
        : s.mastery >= 12
          ? "cultivate"
          : "train";
  // A long sit can itself start the three-month sword window. For the
  // herb bed, leave room for both gathering and ripening before it closes.
  const lastStart = deadline - months - (p.form === "spring" && months ? path.ripen : 0);
  const sitUntil = activity === "cultivate" && months
    ? Math.min(deadline, s.month + months + 3) : lastStart;
  const blocked =
    activityInterruption(s) ||
    (s.ascension || s.rift?.phase === "active"
      ? "先了结眼前之事"
      : s.realm === 3 && !nascentRetreatAvailable(s)
        ? "先回洞府"
        : p.choice
          ? "机缘已用"
          : expired
            ? "机缘已散"
            : s.journey.main !== p.form
              ? "须换回当时的主修功法"
              : "");
  const error =
    blocked || (ready === undefined || s.month < ready ? "火候未到" : "");
  return {
    p,
    path,
    sign: observations[key][p.form][0],
    discovery: observations[key][p.form][1],
    help: assistance[key],
    months,
    activity,
    ready,
    deadline,
    expired,
    lastStart,
    sitUntil,
    gain,
    swordBonus, sword, root,
    gathered,
    price,
    cost,
    blocked,
    retreatError: error ||
      (key === "qi" && s.qiJourney.sealUse ? "回流已入借岁阵，仍可追索泉心" : "") ||
      (p.elapsed ? "已动身" : !gain ? "已到瓶颈" : ""),
    seekError:
      error ||
      (hire && (!price || p.elapsed || s.stones < price)
        ? "协力所需灵石不足"
        : s.limit - s.age <= cost
          ? "余寿不够返程"
          : key === "foundation" &&
              (s.goldenCore.medicine || s.goldenCore.pills)
            ? "已有主药或丹药"
            : ""),
  };
}
type Log = (s: State, text: string) => void;
// Last month in which the player can still finish preparing or claim the offer.
// Gathering, sword practice and paid work can themselves fulfil the preparation.
export function practiceSafeUntil(
  offer: ReturnType<typeof currentPractice>,
  month: number,
  activity: QueueAction | "" = "cultivate",
  array = false,
) {
  if (!offer || offer.p.choice || offer.p.elapsed || month > offer.lastStart ||
      (offer.ready ?? 0) > offer.deadline) return;
  if (!offer.months) return offer.deadline;
  if (activity === "cultivate" && !array) return offer.sitUntil;
  if (activity !== offer.activity && !(array && offer.p.form === "breath"))
    return offer.lastStart;
  if (offer.p.form === "blade") return Math.min(offer.deadline, month + offer.months + 3);
  return offer.lastStart + offer.months;
}

// Credit only actual months. A long batch cannot move the start of the sword window.
export function settlePractice(old: State, n: State, c: Command, log: Log) {
  if (n.status !== "alive" || old.life !== n.life || old.realm !== n.realm)
    return;
  const key = stages[n.realm]!;
  const form = n.journey.main;
  if (form !== "blade" && form !== "spring" && form !== "breath") return;
  const path = paths[key];
  const p = old.fieldPractice?.[key];
  if (!p && reached(n, key) && !reached(old, key)) {
    n.fieldPractice = {
      ...n.fieldPractice,
      [key]: { form, opened: n.month, progress: 0 },
    };
    log(
      n,
      path.name +
        "露出端倪。" + observations[key][form][0] + "回洞府可收功或追索。须在" +
        path.window / 12 +
        "年内定夺。",
    );
    return;
  }
  if (
    !p ||
    p.choice ||
    p.form !== form ||
    c.type !== "advance" ||
    p.prepared !== undefined
  )
    return;
  const { deadline } = dates(p, path);
  const add = Math.min(
    required[form] - p.progress,
    Math.min(deadline, n.month) - old.month,
  );
  if (
    add > 0 &&
    (form === "spring"
      ? c.activity === "gather"
      : form === "blade"
        ? c.activity === (old.mastery >= 12 ? "cultivate" : "train")
        : c.activity === "work" || c.spiritArray === true)
  ) {
    const updated = { ...p, progress: p.progress + add };
    if (updated.progress === required[form]) {
      updated.prepared = old.month + add;
      if (form === "blade")
        log(n, "剑鸣未息。三个月内回洞府定夺，逾期剑意便散。");
    }
    n.fieldPractice = { ...n.fieldPractice, [key]: updated };
  }
}
export function practiceRoom(s:State){
  const g = s.nascentJourney.growth;
  return s.realm === 0
      ? qiCap(s) - s.qi
      : s.realm === 1
        ? foundationCap(s) - s.foundationJourney.cultivation
        : s.realm === 2
          ? goldenCap(s) - s.outerSea.cultivation
          : nascentCap(g.cultivation) - g.cultivation;
}
export function absorb(n: State, gain: number) {
  if (n.realm === 0) n.qi += gain;
  if (n.realm === 1) n.foundationJourney.cultivation += gain;
  if (n.realm === 2) n.outerSea.cultivation += gain;
  if (n.realm === 3) {
    const g = n.nascentJourney.growth;
    g.cultivation += gain;
    if (g.cultivation === nascentCap(g.cultivation)) g.remainder = 0;
  }
}
export function runPractice(
  s: State,
  c: FieldCommand,
  tick: (s: State) => State,
  log: Log,
) {
  if (c.hire !== undefined && (c.hire !== true || c.choice !== "seek"))
    return s;
  const q = currentPractice(s, c.hire);
  if (
    !q ||
    (c.choice === "seek"
      ? q.seekError
      : c.choice === "retreat"
        ? q.retreatError
        : true)
  )
    return s;
  let n = structuredClone(s);
  const p = n.fieldPractice![stages[n.realm]!]!;
  n.seen = [...s.seen, c.id].slice(-512);
  p.started ??= n.month;
  if (c.choice === "retreat") {
    absorb(n, q.gain);
    if(q.sword && !q.sword.spent && n.daoLineage) {
      const practice={...n.daoLineage.practice,last:lineageStage(n)};
      delete practice.edge;
      n.daoLineage.practice=practice;
    }
    log(
      n,
      q.path.name + " · 收功入定，修为 +" + q.gain + (q.sword ? "。本阶段剑势已收。" : "。")+"追索的线索随之消散。",
    );
  } else {
    if (c.hire) {
      if (settleResources(n, { stones: q.price }).error) return s;
      p.hired = true;
    }
    const result = advanceMonths(n, q.cost, {
      tick,
      interrupt: (state) => activityInterruption(state),
    });
    n = result.state;
    if (result.remaining) {
      p.elapsed = (p.elapsed ?? 0) + result.elapsed;
      log(n, q.path.journey + "途中有事，回洞府可接续。");
      return n;
    }
    delete p.elapsed;
    if (n.realm === 1) {
      n.goldenCore.gathered++;
      n.goldenCore.medicine++;
    }
    if (q.gathered) absorb(n, q.gathered);
    const extra = q.gathered
      ? "长春诀随行运转，修为 +" + q.gathered + "。"
      : p.hired
        ? q.help + "，耗" + formatStones(q.price) + "灵石。"
        : "";
    log(
      n,
      q.path.journey +
        "，历时" +
        q.path.cost / (p.hired ? 24 : 12) +
        "年。" + q.discovery +
        q.path.prize +
        "。" +
        extra,
    );
  }
  p.choice = c.choice;
  return n;
}
export function validFieldPractice(s: State, version: number) {
  if (!Object.hasOwn(s, "fieldPractice")) return true;
  const fields = s.fieldPractice;
  if (
    version < 126 ||
    !fields ||
    typeof fields !== "object" ||
    Array.isArray(fields) ||
    !Object.keys(fields).length
  )
    return false;
  const month = (m: number | undefined): m is number =>
    Number.isSafeInteger(m) && m! >= 0 && m! <= s.month;
  for (const key of Object.keys(fields) as Stage[]) {
    const p = fields[key];
    if (
      !stages.includes(key) ||
      stages.indexOf(key) > s.realm ||
      !p ||
      typeof p.form !== "string" ||
      !Object.hasOwn(required, p.form) ||
      !month(p.opened) ||
      !reached(s, key) ||
      (key === "nascent" &&
        s.nascentJourney.gate.witnessAt !== undefined &&
        p.opened !== s.nascentJourney.gate.witnessAt) ||
      (key === "qi" &&
        s.qiJourney.originRoad &&
        p.opened !== s.qiJourney.originRoad.at) ||
      Object.keys(p).some(
        (k) =>
          ![
            "form",
            "opened",
            "prepared",
            "progress",
            "choice",
            "started",
            "elapsed",
            "spent",
            "hired",
          ].includes(k),
      )
    )
      return false;
    if (p.prepared !== undefined && !month(p.prepared)) return false;
    const path = practicePath(s,key),
      { ready, deadline } = dates(p, path);
    if (
      !Number.isSafeInteger(p.progress) ||
      p.progress < 0 ||
      p.progress > required[p.form] ||
      (p.progress === required[p.form]) !== (p.prepared !== undefined) ||
      p.opened + p.progress > Math.min(deadline, s.month) ||
      (p.prepared !== undefined &&
        (p.prepared < p.opened + p.progress || p.prepared > deadline))
    )
      return false;
    if (p.choice !== undefined && p.choice !== "seek" && p.choice !== "retreat")
      return false;
    if (
      p.spent !== undefined &&
      (p.spent !== true ||
        p.choice !== "seek" ||
        (key !== "golden" && key !== "nascent"))
    )
      return false;
    if (
      p.hired !== undefined &&
      (p.form !== "breath" ||
        p.hired !== true ||
        !(p.elapsed || p.choice === "seek"))
    )
      return false;
    const duration = path.cost / (p.hired ? 2 : 1);
    if (
      p.elapsed !== undefined &&
      (!month(p.elapsed) || !p.elapsed || p.elapsed >= duration || !!p.choice)
    )
      return false;
    if (p.choice || p.elapsed) {
      if (
        ready === undefined ||
        !month(p.started) ||
        p.started < ready ||
        p.started > deadline ||
        p.started + (p.choice === "seek" ? duration : (p.elapsed ?? 0)) >
          s.month
      )
        return false;
      if (
        key === "foundation" &&
        p.choice === "seek" &&
        !s.goldenCore?.gathered
      )
        return false;
    } else if (p.started !== undefined) return false;
  }
  return true;
}
