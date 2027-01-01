import { peerRealm } from "../second-volume/peer-realm";
import type { State } from "../world";
import type { Gender } from "../social";
import type { Screening } from "./cinema";

export async function prepareFilm(canvas: HTMLCanvasElement, film: Screening, gender: Gender, game?: State) {
  const rank = (name: string) => gender === "male" && game ? peerRealm(game, name) : undefined;
  if (film.kind === "moment") {
    const { prepareMoment } = await import("../threshold/paint");
    return prepareMoment(canvas,film.moment);
  }
  if (film.kind === "north") {
    const { prepareNorth } = await import("../nascent-journey/war/cinema");
    return prepareNorth(canvas, !!film.tideArray, rank("贺崇") === "元婴");
  }
  if (film.kind === "heart") {
    const { prepareHeart } = await import("../nascent-soul/heart-cinema");
    const echo = film.mirror && game
      ? await (await import("../threshold/memory")).vision(game, film.mirror)
      : undefined;
    return prepareHeart(canvas, film.memories ?? [], echo);
  }
  if (film.kind === "ascend" && gender === "male") {
    const { prepareFinale } = await import("../gate-cinema/finale");
    return prepareFinale(canvas);
  }
  if (film.kind === "oneness") {
    const { prepareOneness } = await import("../gate-cinema/oneness");
    return prepareOneness(canvas, game);
  }
  if (film.kind === "homecoming") {
    const { prepareHomecoming } = await import("../sect-return/cinema");
    return prepareHomecoming(canvas);
  }
  if (film.kind === "stillRiver") {
    const { prepareStillRiver } = await import("../cloud-prologue/still-river");
    const volume = game?.qiJourney.volume;
    const flags = volume?.scene === "shore" ? volume.flags : undefined;
    return prepareStillRiver(canvas, flags?.boat ? "boat" : flags?.rope ? "basket" : undefined);
  }
  if (film.kind === "conclave") {
    const { prepareConclave } = await import("../conclave/cinema/arrival");
    return prepareConclave(canvas, rank("顾沧遥") === "元婴", rank("纪闻霜") === "元婴");
  }
  if (film.kind === "halfGate") {
    const { prepareHalfGate } = await import("../gate-cinema/half-gate");
    return prepareHalfGate(canvas, !!film.nearDark);
  }
  if (film.kind === "gate" || film.kind === "stay" || film.kind === "teach" || film.kind === "ascend") {
    const { prepareGate } = await import("../gate-cinema/paint");
    return prepareGate(canvas, film.kind, gender);
  }
  if (film.kind === "well" || film.kind === "vow" || film.kind === "yinVow") {
    const { prepareOath } = await import("../oath-cinema/paint");
    return prepareOath(canvas, film.kind === "well" ? "well" : "vow", gender, film.variant, film.promise, film.vowAttire);
  }
  if (film.kind === "return" || film.kind === "farewell") {
    const { prepareMemory } = await import("../memory-cinema/paint");
    const su = film.kind === "farewell" ? rank("苏婉宁") : undefined;
    return prepareMemory(canvas, film.kind, gender, film.variant,
      su === "元婴" ? "nascent" : su === "金丹" ? "golden" : undefined);
  }
  if (film.kind === "comingOfAge") {
    const { prepareComingOfAge } = await import("../cloud-prologue/coming-of-age");
    return prepareComingOfAge(canvas);
  }
  if (film.kind === "opening") {
    const { preparePrologue } = await import("../cloud-prologue/paint");
    return preparePrologue(canvas);
  }
  if (film.kind === "golden" || film.kind === "foundation") {
    const { prepareRealm } = await import("../realm-cinema/paint");
    return prepareRealm(canvas, film.kind, gender, film.beforeSeated);
  }
  const { prepareHorizon } = await import("../horizon-cinema/paint");
  return prepareHorizon(canvas, film.kind, gender, film.bySteps);
}
