import { married } from "../../ties/record";
import type { State } from "../../world";
import { activityInterruption, combatOwner } from "../../scene-activity";
import { bellError, isBellMove, takeBell } from "./bell";
import { wickMove, wickError, takeWick } from "./wick";
import { wickReceipt } from "./wick-story";
import { bellReceipt } from "./bell-story";
import { debtReceipt } from "./story";
import {
  atPlatform,
  canContest,
  holdsMark,
  oldGrudge,
  result,
  type DebtMove,
} from "./record";

export function debtError(s: State, a: DebtMove) {
  const r = s.conclave.rival;
  if (
    !r ||
    !oldGrudge(s) ||
    s.realm !== 2 ||
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.ascension ||
    combatOwner(s) ||
    s.wayfaring.trip ||
    s.wayfaring.passage ||
    s.spirit.trial ||
    s.itemGrowth.trial
  )
    return "眼下无法回应贺崇";
  if (isBellMove(a)) return bellError(s, a);
  if (wickMove(a)) {
    if (a === "teach" && !married(s)) return "贺崇已封北台，不受外谱。";
    if (
      !atPlatform(s) ||
      r.answer ||
      s.nascentSoul.attempt ||
      s.nascentSoul.trial
    )
      return "只可在雷台议约之前验灯";
    return activityInterruption(s) || wickError(s, a);
  }
  if (atPlatform(s)) {
    if (a === "contest" && !canContest(s))
      return "只有独取分潮符、旧怨未解，才能引雷过界";
    if (a === "reverse" && !holdsMark(s)) return "手中没有分潮符纹";
    return (
      activityInterruption(s) ||
      (!r.answer && ["witness", "reverse", "refuse", "contest"].includes(a)
        ? ""
        : "雷台之约已经议定")
    );
  }
  if (s.conclave.location !== "vault" || s.conclave.depth !== 0 || result(s))
    return "分潮符已不在眼前";
  return (r.bank ? ["lift", "sink", "split"] : ["lamp", "wake"]).includes(a)
    ? ""
    : "先辨明哪一根缆拖着铜符";
}
export function runDebt(input: State, a: DebtMove, id: string) {
  if (!id || input.seen.includes(id) || debtError(input, a)) return input;
  const s = structuredClone(input),
    r = s.conclave.rival!;
  if (wickMove(a)) takeWick(s, a);
  else if (isBellMove(a)) takeBell(s, a);
  else
    switch (a) {
      case "lamp":
      case "wake":
        r.bank = a;
        break;
      case "lift":
      case "sink":
      case "split":
        r.claim = a;
        break;
      case "witness":
      case "contest":
      case "reverse":
      case "refuse":
        r.answered = s.month;
        r.answer = married(s)
          ? a
          : a === "witness"
            ? "boundary"
            : a === "contest"
              ? "intercept"
              : a;
        if (r.answer === "witness") {
          s.secretPact.settled = true;
          s.secretPact.pursuit = "closed";
        }
        break;
      default:
        return input;
    }
  const text = wickMove(a)
    ? wickReceipt(s)
    : isBellMove(a)
      ? bellReceipt[a]
      : debtReceipt(s);
  if (a === "witness") s.secretPact.last = text;
  if (r.answer || wickMove(a)) s.nascentSoul.last = text;
  else s.conclave.last = text;
  s.log.unshift({ month: s.month, kind: "story", text });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
