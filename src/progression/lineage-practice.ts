import { validEchoRecord, type EchoRecord } from "./echo-record";
import { rootHarvest, sharedRoot } from "./root-harvest";
import { lineageStage as stage, swordRefinement } from "./sword-harvest";
import type { State, Command } from "../world";
import {
  daoForms,
  isLineageForm,
  retemper,
  retemperMonths,
  retemperError,
} from "../golden-core/lineage";
import { quoteSettlement, settleResources, formatStones } from "../economy";
import { equipmentControl } from "../equipment/control";
import { monthlyWorkIncome } from "../preparation-rates";
import { activityInterruption } from "../scene-activity";
import { nascentRetreatAvailable } from "../nascent-journey/growth";
import { advanceMonths } from "../timeline";
import { absorb, practiceRoom } from "./field-practice";

export interface LineagePractice {
  // One harvest, blade or commission per minor stage, across the two realms.
  last?: number;
  planted?: number;
  edge?: true;
  accounts?: number;
  relic?: true;
  root?: true;
  echo?: EchoRecord;
}
type Action = "plant" | "refine" | "sell" | "relic" | "retemper";
export type LineageCommand = { type: "lineage"; id: string; action: Action };
type Log = (s: State, text: string) => void;
const wait = (s: State) => (s.realm === 2 ? 84 : 156);
const quota = (s: State) => (s.realm === 2 ? 24 : 36);
// The flexible rescue costs more than keeping one named witness on duty.
export const maxFundraisingMonths = 18 * 12;
export const relicPrice =
  monthlyWorkIncome({ realm: 3 }) * maxFundraisingMonths;
const goldGuard = (s: State) =>
  s.realm === 2 &&
  (!s.outerSea.met ||
    s.lizhao.location !== "away" ||
    s.conclave.location !== "away");
export function practiceBlock(s: State) {
  return (
    activityInterruption(s) ||
    (s.realm < 2 ||
    s.ascension ||
    s.rift?.phase === "active" ||
    s.shortLoops.work
      ? "须结束眼前之事"
      : goldGuard(s)
        ? "与古渡道友相识后，离开试炼现场再行修持"
        : s.realm === 3 && !nascentRetreatAvailable(s)
          ? "先回古渡静室"
          : "")
  );
}
export function lineagePlan(s: State) {
  const line = s.daoLineage;
  const form = line?.form ?? s.journey.main;
  if (s.realm < 2 || !isLineageForm(form)) return;
  const p = line?.practice;
  const used = p?.last === stage(s);
  const wage = monthlyWorkIncome(s);
  const late = s.realm === 3;
  const blocked =
    practiceBlock(s) || (s.journey.main !== form ? "请换回凝丹时的主修" : "");
  const plantPrice = wage * 12,
    refinePrice = form === "breath" ? wage * 24 : 0;
  const retemperPrice = wage * 24;
  const sale = wage * (late ? 120 : 72);
  const months =
    p?.planted !== undefined
      ? Math.max(0, p.planted + wait(s) - s.month)
      : wait(s);
  const need = quota(s) - (p?.accounts ?? 0);
  const tier = s.nascentJourney.confluence ? 2 : late ? 1 : 0;
  const root = rootHarvest(s);
  const gain = Math.min(
    practiceRoom(s),
    {
      spring: [90, 180, 96 - (root?.withdrawn ? sharedRoot : 0)],
      blade: swordRefinement,
      breath: [100, 195, 102],
    }[form][tier]!,
  );
  const ready =
    form === "spring"
      ? months === 0
      : form === "blade"
        ? !!p?.edge
        : need === 0;
  const locked =
    blocked || (!line ? "先凝炼本命丹纹" : used ? "此境已收功" : "");
  const harvest = locked || (!ready ? "尚未准备好" : "");
  const errors: Record<Action, string> = {
    retemper:
      blocked ||
      retemperError(s, form) ||
      (s.limit - s.age <= retemperMonths
        ? "余寿不足十二年"
        : s.stones < retemperPrice
          ? "灵石不足"
          : ""),
    plant:
      locked ||
      (form !== "spring" || p?.planted !== undefined
        ? "不可重复栽种"
        : quoteSettlement(s, { herbs: 12, stones: plantPrice }).error),
    refine:
      harvest ||
      (!gain
        ? "已到瓶颈"
        : s.injury && form === "blade"
          ? "先养好剑伤"
          : s.stones < refinePrice
            ? "尚缺开阵灵石"
            : ""),
    sell:
      harvest ||
      (form === "blade"
        ? "剑意不可转让"
        : quoteSettlement(s, {}, { stones: sale }).error),
    relic:
      blocked ||
      (!line || !late || s.nascentJourney.pilgrimage.monument
        ? "元婴立碑前方能温养"
        : p?.relic
          ? "已温养"
          : !equipmentControl(s).ids.length
            ? "须携出战器物"
            : s.stones < relicPrice
              ? "灵石不足"
              : ""),
  };
  return {
    form,
    p,
    used,
    blocked,
    root,
    plantPrice,
    refinePrice,
    retemperPrice,
    sale,
    months,
    need,
    gain,
    ready,
    errors,
  };
}
function write(s: State, p: LineagePractice) {
  s.daoLineage = { ...s.daoLineage!, practice: p };
}
export function runLineage(
  s: State,
  c: LineageCommand,
  tick: (s: State) => State,
  log: Log,
) {
  const q = lineagePlan(s);
  if (
    !q ||
    typeof c.action !== "string" ||
    !Object.hasOwn(q.errors, c.action) ||
    q.errors[c.action]
  )
    return s;
  let n = structuredClone(s);
  n.seen = [...s.seen, c.id].slice(-512);
  const p = { ...q.p };
  const name = daoForms[q.form].name;
  if (c.action === "retemper") {
    const result = advanceMonths(n, retemperMonths, {
      tick,
      interrupt: (state) => activityInterruption(state),
    });
    n = result.state;
    if (
      result.stopped ||
      retemperError(n, q.form) ||
      n.stones < q.retemperPrice
    ) {
      log(n, "丹火暂熄，灵石尚未投入。");
      return n;
    }
    settleResources(n, { stones: q.retemperPrice });
    retemper(n, q.form);
    log(n, "十二年丹火重开，" + name + "的纹路再次亮起。");
    return n;
  }
  if (c.action === "plant") {
    settleResources(n, { stones: q.plantPrice, herbs: 12 });
    p.planted = n.month;
    log(n, "药根埋入灵田。" + q.months / 12 + "年后可采，出行时仍会生长。");
  } else if (c.action === "relic") {
    settleResources(n, { stones: relicPrice });
    p.relic = true;
    log(n, "丹火渗入器中。携出战器物叩门，可救回一关失手。");
  } else {
    if (c.action === "sell") {
      settleResources(n, {}, { stones: q.sale });
      log(
        n,
        (q.form === "spring" ? "灵药交付药行" : "阵图交付坊市") +
          "，得" +
          formatStones(q.sale) +
          "灵石。",
      );
    } else {
      settleResources(n, { stones: q.refinePrice });
      absorb(n, q.gain);
      if (q.root) p.root = true;
      log(
        n,
        name +
          " · " +
          { spring: "采药入丹", blade: "剑势归鞘", breath: "合阵回元" }[
            q.form
          ] +
          "，" +
          (n.realm === 3 ? "婴元" : "修为") +
          " +" +
          q.gain +
          "。",
      );
    }
    p.last = stage(n);
    delete p.accounts;
    delete p.planted;
    delete p.edge;
  }
  write(n, p);
  return n;
}
// Progress follows real settlement, including shortened batches and successful withdrawals.
export function settleLineage(old: State, n: State, c: Command, log: Log) {
  const line = old.daoLineage;
  if (
    !line ||
    n.life !== old.life ||
    n.status !== "alive" ||
    !n.daoLineage ||
    c.type === "lineage"
  )
    return;
  if (n.realm !== old.realm) {
    const p = line.practice;
    if (p) write(n, p.last === undefined ? {} : { last: p.last });
    return;
  }
  if (line.form !== old.journey.main || line.practice?.last === stage(n))
    return;
  const p = { ...line.practice };
  if (
    line.form === "breath" &&
    c.type === "advance" &&
    (c.activity === "work" || c.spiritArray) &&
    n.month > old.month
  ) {
    p.accounts = Math.min(quota(n), (p.accounts ?? 0) + n.month - old.month);
    if (p.accounts === quota(n) && line.practice?.accounts !== p.accounts)
      log(n, "阵图已成。回洞府可自用或交付坊市。");
    write(n, p);
  }
  if (line.form === "blade" && !p.edge) {
    const deep =
      c.type === "rift" &&
      c.action.step === "take" &&
      old.rift?.phase === "active" &&
      old.rift.path.some(
        (x) => x === "deeper" || x === "undertow" || x === "venture",
      );
    const boss =
      n.outerSea.cleared > old.outerSea.cleared ||
      (!old.lizhao.cleared && n.lizhao.cleared);
    if (deep || boss) {
      p.edge = true;
      write(n, p);
      log(n, (n.realm === 3 ? "剑鸣未歇，元婴随之睁眼。" : "敌势尽破，剑鸣入丹。") +
        (n.injury ? "伤愈后" : "") + "可在洞府收剑入定。");
    }
  }
}
export function validLineagePractice(s: State, version: number) {
  const line = s.daoLineage;
  if (!line || !Object.hasOwn(line, "practice")) return true;
  const p = line.practice;
  if (
    !p ||
    typeof p !== "object" ||
    Array.isArray(p) ||
    !s.nascentJourney?.growth ||
    !s.conclave ||
    Object.keys(p).some(
      (k) =>
        ![
          "last",
          "edge",
          "accounts",
          "planted",
          "relic",
          "root",
          "echo",
        ].includes(k),
    )
  )
    return false;
  if (
    p.last !== undefined &&
    (!Number.isInteger(p.last) || p.last < 0 || p.last > stage(s))
  )
    return false;
  if (Object.hasOwn(p, "root") || Object.hasOwn(p, "echo")) {
    const j = s.nascentJourney;
    if (version < 130 || s.realm !== 3 || !j.confluence || p.last !== 6)
      return false;
    if (Object.hasOwn(p, "root") && (p.root !== true || line.form !== "spring"))
      return false;
    if (Object.hasOwn(p, "echo") && !validEchoRecord(s)) return false;
  }
  if (p.relic !== undefined && (p.relic !== true || s.realm !== 3))
    return false;
  if (
    p.last === stage(s) &&
    (p.accounts !== undefined ||
      p.edge !== undefined ||
      p.planted !== undefined)
  )
    return false;
  if (p.edge !== undefined && (line.form !== "blade" || p.edge !== true))
    return false;
  if (
    p.planted !== undefined &&
    (line.form !== "spring" ||
      !Number.isSafeInteger(p.planted) ||
      p.planted < Math.max(line.temperedAt, line.formedAt) ||
      p.planted > s.month)
  )
    return false;
  if (
    p.accounts !== undefined &&
    (line.form !== "breath" ||
      !Number.isInteger(p.accounts) ||
      p.accounts < 1 ||
      p.accounts > quota(s))
  )
    return false;
  return true;
}
