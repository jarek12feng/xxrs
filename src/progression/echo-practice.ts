import type { State } from "../world";
import { remainingWatch } from "../nascent-journey/gate-witness";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { quoteSettlement, settleResources, formatStones } from "../economy";
import { equipmentControl } from "../equipment/control";
import { monthlyWorkIncome } from "../preparation-rates";
import { advanceMonths } from "../timeline";
import { lineagePlan } from "./lineage-practice";
import { absorb, practiceRoom } from "./field-practice";
import { lineageStage } from "./sword-harvest";
import { formatLifeMonths } from "./cultivation";

import { echoTiming, type EchoRecord } from "./echo-record";
export type EchoCommand = {
  type: "echoPractice";
  choice: EchoRecord["first"] | NonNullable<EchoRecord["reply"]>;
  id: string;
};

// One diagram, also usable for the ordinary one-off sale or refinement.
// The later reply comes from the opposite bank after the full-scale trial.
export function echoPractice(s: State) {
  const j = s.nascentJourney,
    p = s.daoLineage?.practice;
  if (
    s.realm !== 3 ||
    !j.confluence ||
    s.daoLineage?.form !== "breath" ||
    s.journey.main !== "breath" ||
    !j.works.complete ||
    sceneOwner(s) ||
    s.adventure.rescue ||
    p?.echo?.reply ||
    s.fieldPractice?.nascent?.elapsed
  )
    return;
  const v = j.growth.cultivation,
    prior = p?.echo;
  if (
    prior
      ? v < 1800 || v >= echoTiming.reply.until || j.fullWorks.phase !== 3
      : v >= echoTiming.first.until
  )
    return;
  const q = lineagePlan(s);
  if (!q || q.blocked || (!prior && q.used)) return;
  const timing = prior ? echoTiming.reply : echoTiming.first;
  const { at, months } = timing;
  const taught = prior?.first === "teach";
  const years = prior ? Math.floor((s.month - prior.month) / 12) : 0;
  const wage = monthlyWorkIncome(s);

  const title = prior ? "隔岸回音" : "一图两岸";
  const scene = !prior
    ? "窗纸上映出两道水纹。渡工捧来半幅湿图。「仙师，若能把两岸的水声画在一张纸上，夜船就不怕走岔了。」"
    : taught
      ? (years >= 60 ? "新一班渡工" : "渡工") +
        "把两页阵图合在案上。纸角留着你当年教的折痕。「您听，今夜两岸都应了。」"
      : "当年封在图中的水声忽然有了回响。隔岸有人敲了三下船舷，案上的法器也跟着轻鸣。";
  const option = (
    choice: EchoCommand["choice"],
    label: string,
    points: number,
    wages: number,
    detail: string,
  ) => {
    const gain = Math.min(practiceRoom(s), points);
    const stones = wage * wages;
    const error =
      s.limit - s.age <= months
        ? "余寿不足"
        : choice === "temper" && (p?.relic || !equipmentControl(s).ids.length)
          ? p?.relic
            ? "本命器已温养"
            : "须携出战器物"
          : quoteSettlement(
              s,
              { stones: Math.max(0, -stones) },
              { stones: Math.max(0, stones) },
            ).error;
    const text = [
      formatLifeMonths(months),
      gain ? "婴元 +" + gain : "",
      stones
        ? (stones > 0 ? "得" : "耗") + formatStones(Math.abs(stones)) + "灵石"
        : "",
      detail,
    ]
      .filter(Boolean)
      .join(" · ");
    return { choice, label, gain, stones, error, text };
  };
  const options = prior
    ? [
        option("unite", "纳两岸回声入定", taught ? 72 : 36, 0, "阵图消散"),
        option(
          "temper",
          "借回声温养本命器",
          0,
          taught ? -60 : -156,
          "携器叩门可救一关失手",
        ),
      ]
    : [
        option(
          "teach",
          "把阵图教给渡工",
          0,
          60,
          "归一后可收 72 婴元，或以" +
            formatStones(wage * 60) +
            "灵石温养本命器",
        ),
        option(
          "listen",
          "封存潮声，独自参悟",
          84,
          0,
          "归一后可收 36 婴元，或以" +
            formatStones(wage * 156) +
            "灵石温养本命器",
        ),
      ];
  const left = remainingWatch(s);
  const price = prior ? -options[1]!.stones : 0;
  const work =
    price > s.stones && !p?.relic && equipmentControl(s).ids.length
      ? Math.ceil((price - s.stones) / wage)
      : 0;
  const clash = left !== undefined && months + work > left;
  return {
    work,
    clash,
    at,
    ready: v >= at,
    prior,
    months,
    scene,
    title,
    options,
    years,
    until: timing.until,
  };
}

export function runEcho(
  s: State,
  c: EchoCommand,
  tick: (s: State) => State,
  log: (s: State, text: string) => void,
) {
  const q = echoPractice(s);
  const o = q?.options.find((row) => row.choice === c.choice);
  if (!q?.ready || !o || o.error || !c.id || s.seen.includes(c.id)) return s;
  const draft = structuredClone(s);
  draft.seen = [...s.seen, c.id].slice(-512);
  const { state: n, stopped } = advanceMonths(draft, q.months, {
    tick,
    interrupt: activityInterruption,
  });
  if (stopped || echoPractice(n)?.at !== q.at) {
    if (n.status === "alive") log(n, "潮声中断，阵图还在，尚未动用灵石。");
    return n;
  }
  if (
    settleResources(
      n,
      { stones: Math.max(0, -o.stones) },
      { stones: Math.max(0, o.stones) },
    ).error
  )
    return n;
  const p = (n.daoLineage!.practice ??= {});
  if (c.choice === "teach" || c.choice === "listen") {
    p.last = lineageStage(n);
    delete p.accounts;
    p.echo = { first: c.choice, month: n.month };
  } else {
    p.echo!.reply = c.choice;
    if (c.choice === "temper") p.relic = true;
  }
  if (o.gain) absorb(n, o.gain);
  log(n, q.title + " · " + o.label + "。" + o.text + "。");
  return n;
}
