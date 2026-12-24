import type { State } from "../world";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { advanceMonths } from "../timeline";
import { isLineageForm, type LineageForm } from "../golden-core/lineage";
import { rareRelics, type Rare, draw } from "../combat";
import { collect } from "../treasures/rare";

import { formatStones, quoteSettlement, settleResources } from "../economy";
import { monthlyWorkIncome } from "../preparation-rates";
import { absorb, practiceRoom } from "./field-practice";
import { formatLifeMonths } from "./cultivation";

const stages = ["skiff", "roots", "light", "bell"] as const;
type Stage = (typeof stages)[number];
type Choice =
  "crew" | "chart" | "medicine" | "sell" | "study" | "watch" | "relic";
type Entry = { choice: Choice; month: number; form: LineageForm };
export type TideLetters = Partial<Record<Stage, Entry>>;
export type TideCommand = Omit<Entry, "month"> & {
  type: "tideLetter";
  stage: Stage;
  id: string;
};
const prizes = { spring: "lamp", blade: "bell", breath: "mirror" } as const;
const practices = {
  spring: ["引藤缆住船头", "催生芦根护住浮灯"],
  blade: ["斩开缠舵的铁索", "劈开压向灯舟的浪脊"],
  breath: ["循水声牵舟入湾", "分念引亮两岸的灯"],
};
const chartWork = {
  spring: "循水脉育根",
  blade: "沿潮痕拆剑",
  breath: "重排回流阵",
};
// A calendar fixed at creation, independent of battle rolls and the order of opening panels.
export function tideThreshold(s: State, stage: Stage) {
  const i = stages.indexOf(stage);
  const shift = draw(((s.birthSeed ?? 1) ^ ((i + 1) * 7919)) >>> 0).seed % 3;
  return [52, 320, 154, 993][i]! + shift * [8, 12, 22, 26][i]!;
}
function site(s: State) {
  if (s.realm === 1)
    return ["ferry", "home", "frontier"].includes(s.foundationJourney.location);
  return (
    s.realm === 2 &&
    s.outerSea.met &&
    ["home", "ferry"].includes(s.outerSea.location)
  );
}
export function tideLetter(s: State) {
  if (
    !site(s) ||
    !isLineageForm(s.journey.main) ||
    s.ascension ||
    s.shortLoops.work ||
    s.adventure.rescue ||
    s.rift?.phase === "active" ||
    activityInterruption(s) ||
    sceneOwner(s)
  )
    return;
  const form = s.journey.main;
  const gold = s.realm === 2,
    prev = s.tideLetters;
  const opening = gold ? "light" : "skiff",
    follow = gold ? "bell" : "roots";
  const first = prev?.[opening];
  if (prev?.[follow]) return;
  const stage: Stage = first ? follow : opening;
  const level = gold ? s.outerSea.cultivation : s.foundationJourney.cultivation;
  const at = tideThreshold(s, stage);
  if (!first && level >= tideThreshold(s, follow)) return;
  const crew = first?.choice === "crew";
  const helped = prev?.skiff?.choice === "crew";
  const years = first ? Math.floor((s.month - first.month) / 12) : 0;
  const heir = years >= 60;
  const descendants =
    years >= 120
      ? "船上换过几代人，旧名只在簿首。"
      : heir
        ? "船老大接过旧结：「这是我师父教的头一个扣。」"
        : years >= 30
          ? "来人拿牙咬住缆绳，鬓角的白发贴在腮边。"
          : "掌船人把缆绳往肩上一甩。";
  const title = {
    skiff: "断缆药舟",
    roots: "红绳药篓",
    light: "雾中灯船",
    bell: "旧闸交灯",
  }[stage];
  const scene = {
    skiff:
      "渡口送来一截湿绳。药舟搁在回水湾，船工在补舵。另一头，潮水正从刻有行功图的石壁退去。",
    roots: crew
      ? descendants + " 红绳结压在药篓底下。「欠您的这一篓，今日送到了。」"
      : "潮图一角透出一条细线。药行掌柜把算盘推过来：「原图留下，我照价收。」",
    light:
      (helped
        ? "海雾里，灯桅上系着药舟一脉的红绳结。"
        : "海雾吞了灯船的影子。") +
      "守闸人敲了两下铜盘：「引他们进港，还是趁落潮下去拓那道阵纹？」",
    bell: crew
      ? descendants +
        " 当值者递过一盏铜灯：「旧闸的轮值簿上，还留着您的名字。」"
      : "海图上的阵纹与潮下石匣一一相合。石匣只能开一次，取了器，刻在盖上的功诀就会随水散去。",
  }[stage];
  const option = (
    choice: Choice,
    label: string,
    months: number,
    detail: string,
    gain = 0,
    stones = 0,
    relic?: Rare,
  ) => {
    const reward = { stones };
    const error =
      s.limit - s.age <= months
        ? "余寿不足"
        : choice === "medicine" && (s.goldenCore.medicine || s.goldenCore.pills)
          ? "主药或丹药已备"
          : choice === "study" && !gain
            ? "先突破当前瓶颈"
            : choice === "relic" && !relic
              ? "已集齐三器"
              : quoteSettlement(s, {}, reward).error;
    return {
      choice,
      label,
      months,
      detail: formatLifeMonths(months) + " · " + detail,
      error,
      gain,
      reward,
      relic,
    };
  };
  const gain = Math.min(practiceRoom(s), gold ? 68 : 42);
  const study = option(
    "study",
    chartWork[form],
    gold ? 60 : 24,
    "修为 +" + gain + "，拓本用尽",
    gain,
  );
  const wages = monthlyWorkIncome(s) * (crew ? 36 : 72);
  const sale = option(
    "sell",
    crew ? "交药换阵资" : "交出潮图",
    6,
    "得 " + formatStones(wages) + " 灵石",
    0,
    wages,
  );
  const relic = ([prizes[form], "lamp", "bell", "mirror"] as Rare[]).find(
    (k) => !s.treasures.rare?.found.includes(k),
  );
  const take = option(
    "relic",
    "开匣取器",
    48,
    relic
      ? "得「" + rareRelics[relic].name + "」 · " + rareRelics[relic].hint
      : "已集齐",
    0,
    0,
    relic,
  );
  const options = !first
    ? [
        option(
          "crew",
          practices[form][gold ? 1 : 0]!,
          gold ? (helped ? 12 : 36) : 12,
          gold
            ? "护灯船返港，日后可免资续守旧闸"
            : "救船留红绳，日后可取凝丹主药",
        ),
        option(
          "chart",
          gold ? "入海拓阵纹" : "趁落潮拓图",
          gold ? 18 : 6,
          gold ? "圆满前可取器或悟诀" : "中期可卖原图或依图修炼",
        ),
      ]
    : gold
      ? [
          crew
            ? option(
                "watch",
                "把铜灯交给守闸人",
                24,
                "元婴旧闸可免资续守，仍须亲自赴约",
              )
            : study,
          take,
        ]
      : [
          crew
            ? option(
                "medicine",
                "留下凝露芝心",
                12,
                "得凝丹主药，可免闯药圃，仍须炼丹",
              )
            : study,
          sale,
        ];
  return {
    stage,
    at,
    level,
    form,
    title,
    scene,
    options,
    years,
    until: first ? undefined : tideThreshold(s, follow),
    ready: level >= at,
  };
}
export function runTideLetter(
  s: State,
  c: TideCommand,
  tick: (s: State) => State,
  log: (s: State, text: string) => void,
) {
  const row = tideLetter(s);
  const o = row?.options.find((o) => o.choice === c.choice);
  if (
    !row?.ready ||
    row.stage !== c.stage ||
    c.form !== row.form ||
    !o ||
    o.error ||
    !c.id ||
    s.seen.includes(c.id)
  )
    return s;
  const draft = structuredClone(s);
  draft.seen = [...s.seen, c.id].slice(-512);
  const { state: n, stopped } = advanceMonths(draft, o.months, {
    tick,
    interrupt: activityInterruption,
  });
  if (stopped || tideLetter(n)?.stage !== c.stage) {
    if (n.status === "alive") log(n, row.title + " · 途中有事，回头还可接续。");
    return n;
  }
  if (settleResources(n, {}, o.reward).error) return n;
  if (o.gain) absorb(n, o.gain);
  if (o.choice === "medicine") {
    n.goldenCore.gathered++;
    n.goldenCore.medicine++;
  }
  if (o.relic) n.treasures.rare = collect(n.treasures.rare, o.relic);
  n.tideLetters = {
    ...n.tideLetters,
    [row.stage]: { choice: o.choice, form: c.form, month: n.month },
  };
  const result =
    o.choice === "crew"
      ? s.realm === 1
        ? "船工把半截绳头编成一个红结，交到你手里。"
        : "一盏接一盏，港口的灯又亮起来了。"
      : o.choice === "chart"
        ? "潮水没过石壁。墨迹已干。"
        : "";
  log(n, row.title + " · " + o.label + "。" + result + o.detail.replace(/。$/, "") + "。");
  return n;
}
export function validTideLetters(s: State, version: number) {
  if (
    Object.hasOwn(s, "birthSeed") &&
    (!Number.isSafeInteger(s.birthSeed) ||
      s.birthSeed! < 1 ||
      s.birthSeed! > 0xffffffff)
  )
    return false;
  if (!Object.hasOwn(s, "tideLetters")) return true;
  const rows = s.tideLetters;
  if (
    version < 129 ||
    !rows ||
    typeof rows !== "object" ||
    Array.isArray(rows) ||
    !Object.keys(rows).length ||
    Object.keys(rows).some((k) => !stages.includes(k as Stage))
  )
    return false;
  let last = 0;
  for (const stage of stages) {
    if (!Object.hasOwn(rows, stage)) continue;
    const row = rows[stage],
      gold = stage === "light" || stage === "bell";
    const first = rows[gold ? "light" : "skiff"];
    if (
      !row ||
      typeof row !== "object" ||
      Array.isArray(row) ||
      Object.keys(row).length !== 3 ||
      !first ||
      s.realm < (gold ? 2 : 1) ||
      !isLineageForm(row.form) ||
      !Array.isArray(s.journey?.known) ||
      !s.journey.known.includes(row.form) ||
      !Number.isSafeInteger(row.month) ||
      row.month <= last ||
      row.month > s.month ||
      (gold
        ? !(s.goldenCore?.formedAt != null && row.month > s.goldenCore.formedAt)
        : s.goldenCore?.formedAt != null &&
          row.month >= s.goldenCore.formedAt) ||
      !(
        (gold ? s.outerSea?.cultivation : s.foundationJourney?.cultivation) >=
        tideThreshold(s, stage)
      )
    )
      return false;
    const choices =
      stage === "bell"
        ? [first.choice === "crew" ? "watch" : "study", "relic"]
        : stage === "roots"
          ? [first.choice === "crew" ? "medicine" : "study", "sell"]
          : ["crew", "chart"];
    if (
      !choices.includes(row.choice) ||
      (row.choice === "medicine" && !s.goldenCore?.gathered) ||
      (row.choice === "relic" && !s.treasures?.rare?.found?.length)
    )
      return false;
    last = row.month;
  }
  return true;
}
