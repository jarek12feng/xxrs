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
> & { nascentJourney?: { confluence?: true } };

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
  const fee = s.realm === 2 ? 42 + 5 * edge : late ? 20 + 4 * edge : 20;
  // A deep foundation sustains the golden array long enough to race the northern dais.
  const discount = s.realm === 2 ? 5 * thrift : thrift;
  const cost = Math.ceil((wage * (fee - discount)) / 100);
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
