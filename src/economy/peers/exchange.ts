import type { State } from "../../world";
import type { Page } from "../../high-realms/page";
import { book } from "../market";
import { season } from "../livelihood";
import { transfer } from "../holdings";
import { active, cast, change, get, note, pay, tier, type Peer } from "./house";

const receivers: Peer[] = [
  "gu",
  "qin",
  "he",
  "ji",
  "ruan",
  "que",
  "shen",
  "su",
];
export interface Disclosure {
  peer: Peer;
  stage: number;
}
export function validDisclosures(s: State, version: number) {
  const v = s.high!;
  if (!Object.hasOwn(v, "disclosures")) return true;
  const rows = v.disclosures;
  return (
    version >= 183 &&
    v.wins >= 2 &&
    Array.isArray(rows) &&
    rows.length > 0 &&
    rows.length <= 8 &&
    rows.every(
      (r, i) =>
        !!r &&
        receivers.includes(r.peer) &&
        !!get(s, r.peer) &&
        Number.isInteger(r.stage) &&
        r.stage > (rows[i - 1]?.stage ?? 0) &&
        r.stage <= season(s) &&
        rows.findIndex((x) => x.peer === r.peer) === i,
    )
  );
}

// A peer must have the money in hand. Their earlier purchase also reduces
// their ability to bid at the next auction. No time passes between offer and payment.
export function exchangeMoves(p: Page) {
  const { s, v, b, main } = p,
    stage = season(s);
  if (v.wins < 2 || v.disclosures?.at(-1)?.stage === stage || !s.estate?.peers)
    return;
  const add = book(p, "传承"),
    gold = s.realm === 2;
  // A second copy of the same opening no longer commands the first price.
  const shared = (v.disclosures ?? []).filter(r => (r.stage <= 4) === gold).length;
  const coins = gold ? 4800 - 1200 * Math.min(shared, 2) : 6000,
    stones = gold ? 0 : shared ? 1 : 2;
  const lesson = { blade: "藏锋起手", breath: "回气间隙", spring: "续脉手诀" }[
    main
  ];
  const names = receivers.filter((id) => {
    const h = get(s, id);
    return (
      h &&
      active(s, id) &&
      h.wound <= s.month &&
      h.relation >= 0 &&
      tier(s, id) >= s.realm &&
      h.upper >= stones &&
      change(s, id) >= coins + 2400 &&
      !v.disclosures?.some((r) => r.peer === id)
    );
  });
  for (const id of names
    .sort((a, b) => get(s, b)!.upper - get(s, a)!.upper)
    .slice(0, 2)) {
    const name = cast[id][0];
    add(
      "teachMove-" + id,
      "与" + name + "参演" + lesson,
      (stones ? stones + "上品、" : "") + coins / 100 + "中品" +
        (shared ? " · 旧招折价" : " · 再传折价") +
        " · 此阶一次 · 再战首合强攻易被拆",
      () => {
        if (!pay(s, id, coins, stones)) throw Error("阵资不足");
        transfer(s, coins, stones);
        (v.disclosures ??= []).push({ peer: id, stage });
        note(s, id, "买下你的" + lesson + "，将拆招的手法记在了玉简上。");
        b.cue = "discern";
        b.last =
          name + "递来阵资。你试着再走一遍开手式，对方先一步封住了你的去路。";
      },
    );
  }
}
