import { wenStory } from "../sect-return/mentor";
import { pupilAt } from "../nascent-journey/pupils";
import { chairYear, lives, luPresent, luLife } from "./cultivators";
import { watchDeadline } from "../nascent-journey/gate-witness";
import type { State } from "../world";
import { homeYears } from "../proof-chronicle/home-years";
import { bereaved } from "../ties/record";
import { companionYears } from "../friend-journey/years";
import { estateGeneration, shrineBed } from "../world-revisits/seasons";
import { firstRosterEnds } from "./first-roster";
import { teachingHandover } from "../golden-story/teaching";
import {
  luPostDeadline,
  queRemaining,
} from "../nascent-journey/people-history";

// Surface only changes crossed by this practice. Reading an old receipt never
// creates a meeting or turns an absent person's whereabouts into a death.
export function retreatYears(s: State, months: number) {
  return retreatNews(s, months).map(row => row.text);
}

export function retreatNews(s: State, months: number) {
  const start = s.month - months;
  const crossed = (m: number) => start < m && m <= s.month;
  const notes: { text: string; person?: string }[] = [];
  const add = (text: string, person?: string) => notes.push({ text, person });
  const pupil = pupilAt(s);
  const taught = s.nascentJourney.oldSites?.lessons?.taughtAt;
  if (pupil && taught !== undefined && taught <= start) {
    // Keep earlier hands visible even if a single retreat spans three generations.
    for (const years of [80, 20, 1]) {
      const at = taught + years * 12;
      if (crossed(at)) add(pupil.place + " · " + pupilAt(s, at)!.text, pupil.name);
    }
  }
  if (
    s.proofChronicle?.entries.some(
      (e) => e.fact === "pouch" && e.month <= start,
    )
  ) {
    const home = homeYears(s);
    if (homeYears(s, start).stage !== home.stage) add(home.now, "阿禾");
  }
  if (s.adventure.step === "done" && !wenStory(s).lost) {
    for (const [year, realm, note] of lives.wen.steps)
      if (realm === 2 && crossed(year * 12)) add("后山药庐 · " + note, "温蘅");
    if (crossed(lives.wen.end)) add("药庐报丧。温蘅寿终，享年五百。", "温蘅");
  }
  if (s.outerSea.met) {
    for (const [name, life] of [
      ["顾沧遥", lives.gu],
      ["叶问苓", lives.ye],
      ["纪闻霜", lives.frost],
    ] as const) {
      if (life === lives.frost && !s.conclave.introduced) continue;
      for (const [year, realm, record] of life.steps)
        if (
          (realm === 3 || (life === lives.ye && year === chairYear)) &&
          crossed(year * 12)
        )
          add(name + " · " + record, name);
    }
  }
  const initiation = s.qiJourney.narrative.initiation;
  const familiar = [
    ["郁青", lives.yu, s.adventure.road.met],
    ["季衡", lives.ji, initiation.practice !== "none" || initiation.kit !== "none"],
    ["陆迟", luLife(s), s.story.stage !== "unmet" && s.story.luchi !== "distant"],
  ] as const;
  for (const [name, life, known] of familiar) {
    if (!known) continue;
    for (const [year, , event] of life.steps) {
      if (year > 0 && crossed(year * 12))
        add("离乡" + year + "年 · " + (event.startsWith(name) ? event : name + "　" + event), name);
    }
  }
  const bed = shrineBed(s);
  if (
    bed &&
    s.adventure.step === "done" &&
    shrineBed(s, start)?.era !== bed.era
  )
    add("山祠药圃 · " + bed.text);
  if (
    s.foundationJourney.growth.routes.estate.processed ||
    s.foundationJourney.sides.estate.step
  ) {
    const past = estateGeneration(s, start);
    const now = estateGeneration(s);
    if (past && now && past.stage !== now.stage)
      add("药庄 · " + now.text, "许芦");
  }
  if (
    s.social.gender === "male" &&
    s.social.metMonth !== null &&
    s.social.metMonth <= start
  ) {
    const friend = companionYears(s);
    if (
      friend.known &&
      !s.ties?.loss &&
      !bereaved(s) &&
      crossed(s.month + friend.lifespan - friend.age) &&
      !["missing", "shelter"].includes(s.foundationJourney.whereabouts)
    )
      add(
        "苏婉宁的旧图还在。翻到最近的一页，落款已是许多年前，往后再无确讯。", "苏婉宁",
      );
  }
  if (crossed(firstRosterEnds) && s.adventure.step === "done")
    add("听松山换了值册。药庐接手的人把温蘅的旧针样夹进新方簿。", "温蘅");
  if (
    crossed(teachingHandover) &&
    s.goldenStory.teachingSources.includes("seat")
  )
    add("会谷换了讲席。沈观微的讲录还在，课上已有传讲人接问。", "沈观微");
  const j = s.nascentJourney,
    p = j.people;
  if (
    p?.postDeliveredAt !== undefined &&
    luPresent(s) &&
    crossed(luPostDeadline(p.postDeliveredAt) + 1)
  )
    add("古渡代收席换了人。陆迟经手的那页旧簿已归档。", "陆迟");
  if (
    (p?.que || p?.trail || j.valley.outcome === "shared") &&
    crossed(s.month + queRemaining(s))
  )
    add("阙行舟寿尽。药谷石阶上，再没添过他的脚印。", "阙行舟");
  const gate = j.gate;
  if (gate.witness && gate.witnessAt !== undefined) {
    const due = watchDeadline(j);
    if (crossed(due + 1))
      add(
        gate.watchPaidAt === undefined
          ? "旧闸的轮值簿换了新册。原先约好的那一关，已无人接应。"
          : "旧闸换了新册。守闸人的徒孙摊开旧约，把你的名字抄在第一页。叩门时仍可请他接应。",
      );
    else if (j.confluence && crossed(gate.witnessAt + 150 * 12 + 1))
      add(
        gate.watchPaidAt === undefined
          ? "旧闸第一班人卸了差。接应还剩最后一班，立碑前仍可去闸边续守。"
          : "旧闸第一班人卸了差。新来的守闸人照着旧簿，在你名字旁又添了一道朱印。",
      );
  }
  return notes;
}

// This is the horizon of the available correspondence, not a prediction of death.
export function companionHorizon(s: State, months: number) {
  if (
    months < 1 ||
    s.social.gender !== "male" ||
    s.social.metMonth === null ||
    s.ties?.loss ||
    bereaved(s) ||
    ["missing", "shelter"].includes(s.foundationJourney.whereabouts)
  )
    return;
  const friend = companionYears(s);
  const left = friend.lifespan - friend.age;
  if (friend.known && left > 0 && left <= months)
    return "苏婉宁的旧图快记到末页了。这段岁月过去，驿簿里或许再无她的近讯。";
}
