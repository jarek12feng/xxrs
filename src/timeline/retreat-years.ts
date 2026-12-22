import { wenStory } from "../sect-return/mentor";
import { chairYear, lives, luPresent } from "./cultivators";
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
  const start = s.month - months;
  const crossed = (m: number) => start < m && m <= s.month;
  const notes: string[] = [];
  if (
    s.proofChronicle?.entries.some(
      (e) => e.fact === "pouch" && e.month <= start,
    )
  ) {
    const home = homeYears(s);
    if (homeYears(s, start).stage !== home.stage) notes.push(home.now);
  }
  if (s.adventure.step === "done" && !wenStory(s).lost) {
    for (const [year, realm, note] of lives.wen.steps)
      if (realm === 2 && crossed(year * 12)) notes.push("后山药庐 · " + note);
    if (crossed(lives.wen.end)) notes.push("药庐报丧。温蘅寿终，享年五百。");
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
          notes.push(name + " · " + record);
    }
  }
  const bed = shrineBed(s);
  if (
    bed &&
    s.adventure.step === "done" &&
    shrineBed(s, start)?.era !== bed.era
  )
    notes.push("山祠药圃 · " + bed.text);
  if (
    s.foundationJourney.growth.routes.estate.processed ||
    s.foundationJourney.sides.estate.step
  ) {
    const past = estateGeneration(s, start);
    const now = estateGeneration(s);
    if (past && now && past.stage !== now.stage)
      notes.push("药庄 · " + now.text);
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
      notes.push(
        "苏婉宁的旧图还在。翻到最近的一页，落款已是许多年前，往后再无确讯。",
      );
  }
  if (crossed(firstRosterEnds) && s.adventure.step === "done")
    notes.push("听松山换了值册。药庐接手的人把温蘅的旧针样夹进新方簿。");
  if (
    crossed(teachingHandover) &&
    s.goldenStory.teachingSources.includes("seat")
  )
    notes.push("会谷换了讲席。沈观微的讲录还在，课上已有传讲人接问。");
  const j = s.nascentJourney,
    p = j.people;
  if (
    p?.postDeliveredAt !== undefined &&
    luPresent(s) &&
    crossed(luPostDeadline(p.postDeliveredAt) + 1)
  )
    notes.push("古渡代收席换了人。陆迟经手的那页旧簿已归档。");
  if (
    (p?.que || p?.trail || j.valley.outcome === "shared") &&
    crossed(s.month + queRemaining(s))
  )
    notes.push("阙行舟寿尽。药谷石阶上，再没添过他的脚印。");
  const gate = j.gate;
  if (gate.witness && gate.witnessAt !== undefined) {
    const due = watchDeadline(j);
    if (crossed(due + 1))
      notes.push(
        gate.watchPaidAt === undefined
          ? "旧闸的轮值簿换了新册。原先约好的那一关，已无人接应。"
          : "旧闸换了新册。守闸人的徒孙摊开旧约，把你的名字抄在第一页。叩门时仍可请他接应。",
      );
    else if (j.confluence && crossed(gate.witnessAt + 150 * 12 + 1))
      notes.push(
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
