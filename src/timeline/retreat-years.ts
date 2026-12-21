import { watchDeadline } from "../nascent-journey/gate-witness";
import type { State } from "../world";
import { homeYears } from "../proof-chronicle/home-years";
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
