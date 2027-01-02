import { offerTrace } from "./chamber-trace";
import { weaveHint } from "./relic-weave";
import {probeRoom} from "./touch";
import type {Chamber} from "../insights/lessons";
import { shortcut, nextTrail } from "./shortcuts";
import { offering } from "../insights/treasures";
import { lessons as insights, rubbed } from "../insights/lessons";
import { halls, isHall } from "./lineage";
import {
  cutOff,
  raceHint,
  raceSpan,
  implement,
  rubbingMonths,
} from "./competition";
import { done, hasAct } from "../household/record";
import type { State } from "../world";
import type { Page } from "./page";
import { borrowedWay, connections } from "./fieldcraft";
import { isSkySite, secretAt } from "../nascent-journey/sky-road";
import { tripSite, type Site } from "../wayfaring/volume-atlas";
import { tideSchedule } from "../tide-survey/calendar";
import { short, transfer } from "../economy/holdings";
import { deadlines } from "./contested";
import { lives } from "../timeline/cultivators";

import {traces} from "./traces";
export {traces} from "./traces";
type Entry = {
  since: number;
  race?: number;
  lead?: "paid" | "read";
  path?: "solo" | "art" | "relic" | "ally" | "late";
  step?: number;
  side?: 0 | 1;
};
export type Routes = Partial<Record<string, Entry>>;
const lessons = ["lamp", "snow", "ruler", "chime", "pear", "shed"];
export function validRoutes(s: State, version: number) {
  const v = s.high!,
    t = v.trip;
  if (
    t &&
    Object.hasOwn(t, "detour") &&
    (t.step !== 0 ||
      version < 188 ||
      t.detour !== true ||
      !Object.hasOwn(traces, t.place) ||
      !v.routes?.[t.place] ||
      v.routes[t.place]!.path ||
      !!v.duel)
  )
    return false;
  if (!Object.hasOwn(v, "routes")) return true;
  if (
    version < 188 ||
    !v.routes ||
    typeof v.routes !== "object" ||
    Array.isArray(v.routes) ||
    !Object.keys(v.routes).length
  )
    return false;
  return Object.entries(v.routes).every(([k, r]) => {
    const reach = isSkySite(k)
      ? secretAt(k).path.length
      : lessons.includes(k)
        ? 3
        : 0;
    if (
      !r ||
      typeof r !== "object" ||
      Array.isArray(r) ||
      !Number.isSafeInteger(r.since) ||
      r.since < 0 ||
      r.since > s.month ||
      Object.keys(r).some(
        (key) =>
          !["race", "since", "lead", "path", "side", "step"].includes(key),
      ) ||
      (Object.hasOwn(r, "race") &&
        (version < 191 ||
          !Object.hasOwn(traces, k) ||
          !Number.isSafeInteger(r.race) ||
          r.race! < v.started ||
          r.race! > r.since ||
          r.since - r.race! > traces[k]!.months))
    )
      return false;
    if (!Object.hasOwn(traces, k) && !reach) return false;
    if (
      Object.hasOwn(r, "lead") &&
      (!Object.hasOwn(traces, k) || !["read", "paid"].includes(r.lead!))
    )
      return false;
    if (
      Object.hasOwn(r, "path") &&
      (!Object.hasOwn(traces, k) ||
        !["solo", "art", "relic", "ally", "late"].includes(r.path!) ||
        (r.path === "ally" && !["twinRiver", "heavenScale"].includes(k)))
    )
      return false;
    if (
      Object.hasOwn(r, "step") &&
      (!Number.isInteger(r.step) || r.step! <= 0 || r.step! > reach)
    )
      return false;
    if (
      Object.hasOwn(r, "side") !== Object.hasOwn(r, "step") ||
      (r.step && r.side !== 0 && r.side !== 1)
    )
      return false;
    const arrived = s.qiJourney.volume?.trail?.[tripSite(k) as Site];
    if (r.path === "late" && s.month <= cutOff(s, k, traces[k]!.months))
      return false;
    if (
      r.race !== undefined &&
      r.path &&
      r.path !== "late" &&
      arrived !== undefined &&
      arrived > cutOff(s, k, traces[k]!.months)
    )
      return false;
    if (arrived === undefined) return !!r.lead && !r.step && !r.path;
    return !r.lead || arrived >= r.since;
  });
}
function entry(p: Page, k: string, departure = p.s.month): Entry {
  const routes = (p.v.routes ??= {});
  return (routes[k] ??= {
    since: p.s.month,
    ...(traces[k] ? { race: departure } : {}),
  });
}
export function saveTrack(p: Page) {
  const t = p.v.trip;
  if (!t?.step || !(isSkySite(t.place) || lessons.includes(t.place))) return;
  const r = entry(p, t.place);
  if ((r.step ?? 0) < t.step) {
    r.step = t.step;
    r.side = t.side;
  }
}
export function arrival(p: Page, k: string, text: string, span: number) {
  const r = p.v.routes?.[k],
    fresh = p.roll() < 50 ? 0 : 1;
  const end = isSkySite(k)
    ? secretAt(k).path.length
    : lessons.includes(k)
      ? 3
      : 0;
  const step =
    r?.step ?? (end && p.v.drafts?.some((d) => d.key === k) ? end : 0);
  p.v.trip = { place: k, step, side: r?.side ?? fresh };
  p.b.last = step ? "循上回留下的印记，已过 " + step + " 处旧路。" : text;
  p.b.cue = "sword-passing";
  if (traces[k]) entry(p, k, p.s.month - span);
}
export function distance(s: State, k: string, months: number) {
  const r = s.high?.routes?.[k];
  if (months < 3 || !traces[k]) return months;
  const known = s.qiJourney.volume!.trail?.[tripSite(k) as Site] !== undefined;
  const wind = s.realm === 3 && (s.high!.power >= 1200 || known);
  return Math.min(shortcut(s,k)?.months ?? months, Math.max(1, months - (wind ? 1 : 0) - (known || r?.lead ? 1 : 0)));
}
export function raceNotice(s: State, k: string, months: number) {
  const a = traces[k];
  if (!a || s.high?.routes?.[k]?.path || s.high?.routes?.[k]?.step) return "";
  return raceHint(s, k, a.months, s.month + months);
}
export function tideForecast(month: number) {
  const t = tideSchedule(month);
  return t.opens > month
    ? "候潮 " + (t.opens - month) + " 月，第 " + t.opens + " 月潮退"
    : "潮窗尚余 " + (t.closes - month) + " 月";
}
export function readTrail(p: Page, k: string, start: number, how: "read" | "paid") {
  if (how === "paid") transfer(p.s, -200);
  entry(p, k, start).lead = how;
  p.b.cue = "discern";
  p.b.last =
    (how === "paid" ? "散修展开半幅旧图。" : "一缕灵光落在图上。") +
    traces[k]!.source + " " + raceNotice(p.s, k, distance(p.s, k, raceSpan(k)));
}
export function report(p: Page, k: string) {
  const a = traces[k],
    r = p.v.routes?.[k];
  if (
    !a ||
    r?.lead ||
    r?.path ||
    p.b.trail?.[tripSite(k) as Site] !== undefined
  )
    return;
  // A seal can hold the ink channel open once there, but cannot
  // locate the hidden pool or replace a map before departure.
  const tool = k==="inkstone" ? undefined : implement(p.s, k);
  const start = p.s.month;
  const method =
    k === "undercurrent" && hasAct(p.s, "archive")
      ? "合上掌门所赠的半卷潮图"
      : k === "undercurrent" && (p.has("lesson-ruler") || p.has("fordRule"))
        ? "以古渡尺痕校潮"
        : k === "undercurrent" && p.has("frostPage")
          ? "对照霜页水纹"
          : k === "undercurrent" && (p.has("fordShared") || p.has("fordKept"))
            ? "循双岸潮图"
            : p.s.journey.main === a.way
              ? {
                  blade: "听松 · 辨剑痕",
                  spring: "长春 · 识木气",
                  breath: "归元 · 听回响",
                }[a.way]
              : tool === "spiritPearl"
                ? "定神珠 · 辨虚实"
                : tool === "tideSeal"
                  ? "镇潮印 · 压住回水"
                  : tool === "tideBlade"
                    ? "潮纹剑 · 辨断痕"
                    : p.s.realm === 3
                      ? "分念探路"
                      : "";
  const writ = !method && hasAct(p.s, "writ") && !hasAct(p.s, "recall");
  const read = !!method || writ;
  const learn = (how: "read" | "paid") => {
    if (writ) done(p.s, "recall");
    readTrail(p, k, start, how);
  };
  p.add(
    "scout-" + k,
    method || (writ ? "捏碎师门玉符" : "向行脚修士买图"),
    read ? "不耗年月 · 辨明来路" : "二中品 · 购得旧图",
    () => learn(read ? "read" : "paid"),
    read ? "" : short(p.s, 200, 0),
  );
  if (!read)
    p.add(
      "watch-" + k,
      "自行守候异象",
      "一月 · 不费灵石",
      () => learn("read"),
      "",
      1,
    );
}
export function knowsPlace(s: State, k: string) {
  return (
    !!s.high?.routes?.[k]?.lead ||
    s.qiJourney.volume?.trail?.[tripSite(k) as Site] !== undefined
  );
}
export function knowsShadow(marks: readonly string[]) {
  return marks.includes("sky-hangingStone") || marks.includes("crystal");
}
export function routeInfo(s: State, k: string, months: number) {
  const v = s.high!,
    r = v.routes?.[k],
    a = traces[k],
    first = s.qiJourney.volume?.trail?.[tripSite(k) as Site];
  const known = knowsPlace(s, k);
  const chain = isHall(k) ? halls[k] : [k];
  const locked = chain.filter((id) => !v.marks.includes("unsealed-" + id));
  const draft = v.drafts?.find((d) => locked.includes(d.key));
  const steps = isSkySite(k) ? secretAt(k).path.length : 0;
  const remaining =
    locked.length && !draft
      ? lessons.includes(k)
        ? Number((r?.step ?? 0) < 3)
        : Math.max(0, steps - (r?.step ?? 0))
      : 0;
  const fee = s.realm === 2 ? short(s, 1200, 0) : short(s, 0, 1);
  const seal = k !== "letter" && locked.length > 0;
  const ready = s.month + months + remaining + (seal ? locked.length : 0);
  const covered = rubbed(s,k)
    ? locked.filter(id => !v.drafts?.find(d => d.key === id)?.failures).length
    : 0;
  const deposits = locked.length - covered;
  const pledged = seal && fee ? ready + 6 * deposits : ready;
  const stale = r?.path === "late",
    part = r?.path === "ally";
  const due =
    s.realm === 3 && v.opening !== undefined
      ? deadlines({ v, has: (flag) => v.marks.includes(flag) })
      : [];
  const risk = due.flatMap((m, i) =>
    m !== undefined &&
    s.month <= m &&
    pledged > m &&
    !v.marks.includes(["stars", "spring", "well"][i]!)
      ? [["封炉", "药谷改道", "碑林封山"][i]!]
      : [],
  );
  const link = shortcut(s,k);
  const canRub = a && seal && !r?.path && !r?.step && !draft && s.month + months <= cutOff(s,k,a.months);
  const notes = [
    canRub || (rubbed(s, k) && seal) ? weaveHint(s, k) : "",
    canRub
      ? "先取旁室拓片，本地每重封印首次免押，失手只耗一月。"
      : "",
    link ? link.name + "，至多" + link.months + "月。" : "",
    canRub
      ? "手拓需" +
        rubbingMonths(s, k) +
        "月，辨痕试探一月，循阵纹可当场取拓，失手耗一月" +
        (implement(s, k) ? "，御器需一月" : "") +
        (s.journey.main === a.way ? "，本门可当场取拓" : "") +
        "。"
      : "",
    known || !a ? connections(s, k) : "",
    canRub && borrowedWay(s, k) ? "旧法可在旁室当场取拓。" : "",
    risk.length ? "即使顺利，归时也已错过" + risk.join("、") + "。" : "",
    k === "undercurrent" && v.marks.includes("heldJade")
      ? "玉匣在手，调息石台炼髓另需半年。"
      : "",
    k === "stranger"
      ? "出门循迹另耗三月、" +
        (knowsShadow(v.marks) ? "一百六十" : "四百八十") +
        "中品。"
      : "",
    k === "starRuins" ? "争侧盘若败，主盘也会失落。" : "",
    k === "twinRiver" || k === "heavenScale"
      ? "守阵一战若败，传承将被取走。"
      : "",
    part
      ? k === "twinRiver"
        ? "已约纪闻霜分灯，不能再独取。"
        : "已约阙行舟分图，不能再独取。"
      : stale
        ? "旁室拓片已失，正门仍在。"
        : r?.path
          ? "有旁室拓片，参详不另耗月。"
          : "",
    link ? "" : a && months > 0 && s.realm === 3 && (v.power >= 1200 || first !== undefined)
      ? "元婴分念赶路，已省一月" +
        (first !== undefined || r?.lead ? "。循旧迹再省一月。" : "。")
      : a && (first !== undefined || r?.lead)
        ? "循来路省一月。"
        : "",
    draft
      ? "阵心留有 " + draft.moves.length + " 手试排"
      : r?.step
        ? "旧路已辨 " + r.step + " 处"
        : first !== undefined
          ? "上回曾至此地"
          : "",
    locked.length < chain.length
      ? "已解 " + (chain.length - locked.length) + " 重"
      : "",
    remaining ? "循迹顺利另需 " + remaining + " 月" : "",
    seal
      ? "尚有 " +
        locked.length +
        " 印，落印各一月。" +
        (covered ? "余下" + covered + "印初次免押。" : "") +
        (deposits ? (covered ? "其余" : canRub ? "未取拓片须" : "") + "押" +
          (s.realm === 2 ? "十二中品" : "一上品") +
          (fee ? "，" + fee + "，可改押神念，每印另备六月" : "，解对退还") : "")
      : "",
    k === "undercurrent" && !v.marks.includes("heldJade")
      ? "依此推算第 " +
        pledged +
        " 月到潮口，" +
        tideForecast(pledged) +
        "。缓潜另需三月，炼髓半年。"
      : "",
    k === "inkstone" || k === "shuttle"
      ? "器髓另耗" +
        (offering(s,k==="inkstone"?"jade":"sky").price / 100) +
        "中品、两月，败则散尽。"
      : "",

    k === "twinRiver" && s.month + months + locked.length >= lives.frost.end
      ? "灯芯将尽，恐赶不及与纪闻霜相会。"
      : "",
  ];
  return {
    known,
    notes: notes.filter(Boolean),
    source: known ? a?.source : a?.sign,
  };
}
export function chamber(p: Page, k: string) {
  const a = traces[k]!,
    r = p.v.routes![k]!,
    t = p.v.trip!;
  const due = cutOff(p.s, k, a.months);
  const late = p.s.month > due;
  const slow = rubbingMonths(p.s, k);
  const river = k === "twinRiver",
    hall = river || k === "heavenScale";
  const who = river ? "纪闻霜" : "阙行舟";
  const tool = implement(p.s, k);
  p.show(
    a.room,
    late
      ? "一枚陌生的宗印还冒着热气。拓片已被揭走，石壁只剩半圈白灰。"
      : a.find +
          (hall
            ? river
              ? "纪闻霜用剑鞘挑起灯芯。“我替你照水底，灯油分我。”"
              : "阙行舟拽住断索。“我送你过去。图若还在，分我半卷。”"
            : "一道遁光正往这边来。") +
          " 第 " +
          due +
          " 月末，来人便到。",
    a.art,
    hall && !late ? who : "",
    "hollow-stone",
  );
  function finish(path: NonNullable<Entry["path"]>, text: string) {
    delete t.detour;
    r.path = path;
    p.b.cue = path === "late" ? "stone-echo" : "discern";
    p.b.last = text + (path !== "late" ? " 悟得「"+insights[k]!.name+"」· "+insights[k]!.gift+"。本地每重初印免押。"+nextTrail(p.s,k) : "");
    if (path !== "late" && k === "palace") p.b.last += " 再破正殿寒阵，才有引雷霜纹。";
    if (path !== "late" && k === "hangingStone") p.b.last += " 苔篆护珠，借天炉星火可护剑，合归潮霜纹可护印。再合碑心四篆定界。";
    if (path !== "late" && isSkySite(k) && t.step === 0) {
      t.step = 1;
      saveTrack(p);
      p.b.last += " 暗路越过了第一重。";
    }
  }
  if (!late) {
    const art = p.s.journey.main;
    if (art === a.way)
      p.add(
        "artPass",
        art === "blade"
          ? "听松 · 斩开旧痕"
          : art === "spring"
            ? "长春 · 唤醒枯根"
            : "归元 · 循回响入隙",
        "取拓片，免参详",
        () =>
          finish(
            "art",
            art === "blade"
              ? "剑气沿旧痕钻进去，石门向两旁裂开。"
              : art === "spring"
                ? "一缕青芽拱出石缝，门轴轻轻一响。"
                : "你收住最后半声回响。暗门应声而开。",
          ),
      ).point = hall ? [48, 45] : [25, 59];
    if (tool)
      p.add(
        "relicPass",
        tool === "tideSeal"
          ? "镇潮印 · 镇住水眼"
          : tool === "tideBlade"
            ? "潮纹剑 · 截断残锋"
            : "定神珠 · 照破虚壁",
        p.s.month === due ? "催动一月，来不及取拓" : "行器一月，取拓片",
        () =>
          finish(
            "relic",
            tool === "tideBlade"
              ? "剑上潮纹一闪，残锋齐齐断开。"
              : tool === "tideSeal"
                ? "水落下去，露出一条暗渠。"
                : "珠光透过虚墙，照见背面的刻痕。",
          ),
        p.s.month === due ? "来客先至，另想办法" : "",
        1,
      ).point = hall ? [48, 53] : [53, 45];
    offerTrace(p,text=>finish("solo",text));
    if(p.s.month < due) probeRoom(p,k as Chamber,text=>finish("solo",text));
    const memory = borrowedWay(p.s, k);
    if (memory)
      p.add("oldPass", "照旧痕取拓", memory, () => finish("solo", memory));
    if (hall)
      p.add("allyPass", "应下分取之约", "同行取拓，胜后须分传承", () =>
        finish(
          "ally",
          river
            ? "你托住灯，纪闻霜涉水拓下船底的字。"
            : "他握紧断索，等你踩稳才松手。",
        ),
      ).point = [48, 65];
    p.add(
      "slowPass",
      "逐寸拓下旧痕",
      p.s.month + slow > due ? "来人会先取走拓片" : "拓印阵理",
      () =>
        p.s.month > due
          ? finish("late", "差了一步。拓纸上只剩别人的指印。")
          : finish("solo", "你揭下薄薄一层石衣。"),
      "",
      slow,
    );
  } else
    p.add("readAsh", "辨认新留的宗印", "拓片已失，仍可循正门解阵", () =>
      finish("late", "白灰下有一道浅痕，通往正门。"),
    ).point = [49, 61];
  p.add("exitRoom", "退回原处", "不耗年月", () => {
    delete t.detour;
    p.b.last = "你把脚从门缝里抽了回来。";
  });
}
export function detour(p: Page, k: string) {
  const a = traces[k],
    r = p.v.routes?.[k];
  if (!a || r?.path || p.v.trip?.step) return;
  const id = p.add(
    "sideRoom",
    "探" + a.room,
    p.s.month > cutOff(p.s,k,a.months) ? "拓片已失，仍可辨痕" :
      (k === "hangingStone" ? "取苔篆护定神珠" : "悟" + insights[k]!.gift) + "，每重初印免押 · " + raceNotice(p.s, k, 0),
    () => {
      entry(p, k);
      p.v.trip!.detour = true;
      p.b.cue = "stone-echo";
      p.b.last = a.sign + "。";
    },
  );
  if (!isSkySite(k)) id.point = [24, 57];
  else if (!p.v.trip!.step) id.point = k === "starSea" ? [19, 56] : [16, 44];
}
