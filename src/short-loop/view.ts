import type { State } from "../world";
import { loopDef, loopDefs, loopPlaces } from "./content";

/** Read-only projection: what the player may take, and where the current job stands. */
export function shortLoopView(s: State) {
  const work = s.shortLoops.work;
  const def = work ? loopDef(work.def) : undefined;
  const step = def && work ? def.steps[work.step] : undefined;
  return {
    here: loopDefs
      .filter((d) => loopPlaces[d.place](s))
      .map((d) => ({
        id: d.id,
        title: d.title,
        brief: d.brief,
        use: d.use,
        locked: d.requires && !d.requires(s) ? (d.locked ?? "") : "",
        months: d.acceptMonths,
        cost: d.acceptCost ?? {},
        reward: d.reward,
        bonus: d.bonus ?? {},
        injuryOnFail: !!d.injuryOnFail,
        failedAt: d.failedAt,
        availableAt: s.shortLoops.availableAt[d.id] ?? 0,
        done: s.shortLoops.completed[d.id] ?? 0,
      })),
    active:
      def && work && step
        ? {
            id: def.id,
            title: def.title,
            step: work.step,
            total: def.steps.length,
            strain: work.strain,
            failedAt: def.failedAt,
            prompt: step.prompt,
            options: step.options.map((o) => ({
              id: o.id,
              label: o.label,
              hint: o.hint,
              months: o.months,
              strain: o.strain ?? 0,
            })),
            reward: def.reward,
            bonus: def.bonus ?? {},
            injuryOnFail: !!def.injuryOnFail,
          }
        : null,
    last: s.shortLoops.last,
  };
}
