import type { State } from "../world";
import { monthlyWorkIncome } from "../preparation-rates";
import { spiritReadiness } from "../spirit/profile";

type Practitioner = Pick<
  State,
  | "realm"
  | "path"
  | "wisdom"
  | "study"
  | "sense"
  | "spirit"
  | "mastery"
  | "foundation"
  | "stones"
> & {
  nascentJourney?: { confluence?: true; works?: {complete: boolean}; war?: State["nascentJourney"]["war"] };
  riftSeals?: State["riftSeals"];
  fieldPractice?: State["fieldPractice"];
};

/** The array is hired for one retreat only. A trained sword gains speed,
 * while solid roots cut a wood cultivator's consumption. */
export function spiritArray(s: Practitioner) {
  const wood = s.path === "wood";
  const thrift = wood ? Math.min(4, Math.floor(s.foundation / 6)) : 0;
  const edge = wood ? 0 : Math.min(3, Math.floor(s.mastery / 4));
  const control = Math.min(
    6,
    Math.floor(spiritReadiness(s).effectiveSense / 6),
  );
  const insight = (s.wisdom >= 8 ? 2 : 0) + s.study;
  const wage = monthlyWorkIncome(s);
  // A more powerful golden array draws more stones when channelling a sword.
  const late = !!s.nascentJourney?.confluence;
  // Keeping a living root on both banks only costs stones while the array runs.
  const crossing = s.fieldPractice?.nascent;
  const irrigation =
    late && crossing?.form === "spring" && crossing.choice === "seek" ? 16 : 0;
  const fee =
    s.realm === 2 ? 42 + 5 * edge : late ? 20 + 4 * edge + irrigation : 20;
  // A deep foundation sustains the golden array long enough to race the northern dais.
  const discount = s.realm === 2 ? 5 * thrift : thrift;
  const rawCost = Math.ceil((wage * (fee - discount)) / 100);
  // A seal can channel the storm into the array. A working pilot and
  // secured sites can feed it too, independent of the gate route taken.
  const support: string[] = [];
  let relief = 0;
  if (late && s.realm === 3) {
    if (s.riftSeals?.includes(3)) { relief += 25; support.push("分神引雷"); }
    if (s.nascentJourney?.works?.complete) { relief += 20; support.push("样阵回流"); }
    const sites = Object.values(s.nascentJourney?.war?.claims ?? {}).filter(Boolean).length;
    if (sites) { relief += Math.min(3, sites) * 5; support.push("宝地供灵"); }
  }
  const cost = Math.ceil(rawCost * (100 - relief) / 100);
  const base = late ? 22 : 45;
  const skillFactor = late ? 1 : 3;
  const edgeFactor = late ? 2 : 9;
  // The late array still accelerates circulation. It cannot replace watching
  // the two banks, and excess sword speed no longer multiplies the whole gain.
  const bonus =
    base +
    skillFactor * (control + insight) +
    edge * edgeFactor +
    (s.realm === 0 ? thrift * 4 : 0);
  return {
    cost,
    rawCost, relief, support,
    irrigation,
    bonus,
    base,
    fee,
    skillFactor,
    edgeFactor,
    affordable: Math.floor(s.stones / cost),
    wage,
    thrift,
    edge,
    control,
    insight,
  };
}
