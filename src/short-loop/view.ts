import { shortLoopQuote } from "./rules";
import type { State } from "../world";
import { acceptsMarketJobs, loopDef, loopDefs, loopPlaces, loopStepOptions } from "./content";
import {
  currentFatigue,
  SHORT_LOOP_FATIGUE_MAX,
  SHORT_LOOP_STUDY_MAX,
} from "./state";

/** Read-only projection: what the player may take, and where the current job stands. */
export function shortLoopView(s: State) {
  const work = s.shortLoops.work;
  const last = s.shortLoops.last;
  const def = work ? loopDef(work.def) : undefined;
  const step = def && work ? def.steps[work.step] : undefined;
  const active =
    def && work && step
      ? {
          id: def.id,
          title: def.title,
          step: work.step,
          total: def.steps.length,
          strain: currentFatigue(s),
          failedAt: def.failedAt,
          prompt: step.prompt,
          options: loopStepOptions(s, step).map((o) => ({
            id: o.id,
            error: shortLoopQuote(s, `step:${o.id}`).error,
            label: o.label,
            hint: o.hint,
            benefit: o.lesson?.benefit,
            months: o.months,
            cost: o.cost ?? {},
            strain: o.strain ?? 0,
            // The job is lost before this step pays out; say so before the click.
            willFail: currentFatigue(s) + (o.strain ?? 0) >= def.failedAt,
          })),
          reward: def.reward,
          bonus: def.bonus ?? {},
          injuryOnFail: !!def.injuryOnFail,
        }
      : null;
  const showFeedback = active?.step === 1 && (active.id === "cart" || active.id === "ledger") ||
    !work && loopDefs.some(job => last.includes(job.failed));
  return {
    here: loopDefs
      .filter((d) => acceptsMarketJobs(s) && loopPlaces[d.place](s) && !d.retired?.(s))
      .map((d) => ({
        id: d.id,
        title: d.title,
        brief: d.brief,
        use: d.use,
        locked: shortLoopQuote(s, `accept:${d.id}`).error,
        months: d.acceptMonths,
        durationMin: d.acceptMonths + d.steps.reduce((n, step) => n + Math.min(...step.options.map(o => o.months)), 0),
        durationMax: d.acceptMonths + d.steps.reduce((n, step) => n + Math.max(...step.options.map(o => o.months)), 0),
        cost: d.acceptCost ?? {},
        rushPrices: [...new Set(d.steps.flatMap(step => step.options.flatMap(option =>
          option.cost?.stones ? [option.cost.stones] : [],
        )))],
        reward: d.reward,
        bonus: d.bonus ?? {},
        injuryOnFail: !!d.injuryOnFail,
        failedAt: d.failedAt,
        availableAt: s.shortLoops.availableAt[d.id] ?? 0,
        done: s.shortLoops.completed[d.id] ?? 0,
        doneText: d.done,
      })),
    active,
    // A save or content change may leave work pointing at a step that no longer
    // exists. The board still needs a way to hand the job back.
    stranded: !!work && !active,
    fatigue: currentFatigue(s),
    fatigueMax: SHORT_LOOP_FATIGUE_MAX,
    studyFull: s.study >= SHORT_LOOP_STUDY_MAX,
    last,
    feedback: showFeedback ? last : "",
  };
}
