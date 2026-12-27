// One actor's contribution, in base combat units. A negative block exposes the
// caster. The encounter owns scaling, lethal checks, payment and post-hit healing.
export interface TechniqueMove {
  name: string;
  cost: number;
  power: number;
  brokenPower?: number;
  block?: number;
  heal?: number;
  form?: TechniqueForm;
  source?: TechniqueSource;
}

export function techniqueContact(
  move: TechniqueMove,
  interrupted = false,
  gear?: { power?: number; block?: number },
) {
  return {
    power: (interrupted ? move.brokenPower ?? move.power : move.power) + (gear?.power ?? 0),
    block: (interrupted ? 0 : (move.block ?? 0)) + (gear?.block ?? 0),
  };
}

// A school supplies a default. A particular move can replace both gesture and trace.
// No actor id, render object or scoring function is needed to replay a cast.
const forms = {
  blade: ["thrust", "sword"],
  body: ["push", "palm"],
  renew: ["gather", "vine"],
  spell: ["release", "wave"],
  spirit: ["focus", "eye"],
  array: ["inscribe", "stars"],
  blood: ["draw", "flame"],
  beast: ["direct", "fang"],
  wild: ["pounce", "claw"],
  corpse: ["draw", "curse"],
  construct: ["inscribe", "gear"],
} as const;
export type TechniqueSchool = keyof typeof forms;
export interface TechniqueSource {
  technique?: string;
  school: TechniqueSchool;
  color?: string;
}
type SchoolForm = (typeof forms)[TechniqueSchool];
const lineageEffects = ["unite","twins","divide","vein","axis","frost","lotus","orbit"] as const;
export type LineageEffect = typeof lineageEffects[number];
export function isLineageEffect(effect?: string):effect is LineageEffect {
  return !!effect && (lineageEffects as readonly string[]).includes(effect);
}
export interface TechniqueForm {
  gesture: SchoolForm[0];
  effect: SchoolForm[1] | "current" | "needles" | "bloom" | "rebound" | "shell" | "lantern" | "pollen" | LineageEffect;
}
export function isManualRelease(effect?: TechniqueForm["effect"]) {
  return effect === "needles" || effect === "bloom" || effect === "rebound" ||
    effect === "shell" || effect === "lantern" || effect === "pollen" || isLineageEffect(effect);
}
export interface TechniqueCast extends TechniqueForm {
  name: string;
  technique?: string;
  color: string;
  intensity: "light" | "full" | "burst";
}
export function techniqueCast(
  source: TechniqueSource,
  move: Pick<TechniqueMove, "name" | "form">,
  intensity: TechniqueCast["intensity"],
): TechniqueCast {
  const [gesture, effect] = forms[source.school];
  return {
    technique: source.technique,
    name: move.name,
    color: source.color ?? "#ffe2a1",
    gesture: move.form?.gesture ?? gesture,
    effect: move.form?.effect ?? effect,
    intensity,
  };
}
