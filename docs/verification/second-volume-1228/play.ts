import { counter } from "../counter";
import { play } from "../first-volume-1228/play";
import { dispatch, type State } from "../../../src/core";
import { view } from "../../../src/second-volume/rules";
import { validState, migrateSave } from "../../../src/core";

function pills(s: State) {
  return s.goldenCore.pills;
}
export function journey(
  main: string,
  seed: number,
  style: string,
  observe?: (s: State, action: string) => void,
  reload = false,
  skipForgeAndTraining = false,
  keepGrudge = false,
  bond: "friends" | "early" | "late" = "early",
) {
  const first = play(main, seed, style),
    { work, lost } = first;
  let s = first.state;
  const start = s.month,
    coins = s.stones;
  const steps: string[] = [],
    fights: string[] = [];
  const route =
    main === "blade" ? "snow" : main === "spring" ? "estate" : "frontier";
  for (let i = 0; i < 540; i++) {
    const { v, list, b, q, f } = view(s),
      scene = v.scene;
    if (scene === "end") {
      return {
        state: s,
        main,
        seed,
        style,
        work,
        lost,
        start,
        coins,
        age: s.age,
        months: s.month - start,
        stones: s.stones,
        work2: v.work,
        fail: v.losses,
        foes: v.lost,
        wins: v.wins,
        place: v.place,
        attempts: s.goldenCore.attempts,
        prize: q.moon?.prize,
        pact: s.secretPact.outcome,
        bond: q.bond,
        steps,
        fights,
      };
    }
    const valid = (id: string) => list.some((x) => x.id === id && !x.blocked);
    let action = "";
    if (v.duel) action = counter(list);
    else if (s.injury && valid("rest")) action = "rest";
    else {
      const order: Partial<Record<typeof scene, string[]>> = {
        peak: [style === "fair" ? "follow" : "home"],
        spring: [main],
        oath: ["inquiry"],
        ferry: ["pair"],
        division: [style === "give" ? "pan" : "mine"],
        inherit: [main],
        seal: ["break"],
        forge: ["watch"],
        commission: !f.closed
          ? ["give", "normal"]
          : skipForgeAndTraining
            ? ["practice"]
            : list.some((a) => a.id === "train")
              ? ["train"]
              : list.some((a) => a.id === "sword")
                ? [main === "blade" ? "sword" : "vial"]
                : ["practice"],
        roads: [route],
        estate: ["relicScout", "scout", "trackBeast", "claim", "side"],
        snow: ["relicScout", "scout", "trackBeast", "claim", "side"],
        frontier: ["relicScout", "scout", "trackBeast", "claim", "side"],
        ore: ["take"],
        chart: ["public"],
        outer: ["promise", "ask", "enter"],
        pact: [
          style === "cold" ? "steal" : style === "give" ? "yield" : "defend",
        ],
        inn: [keepGrudge ? "grudge" : "clear", "practice"],
        invite: ["wait"],
        threshold: ["probe", "amendSeal"],
        cliff: ["ebb", "plain"],
        split: ["rope", "scroll", "he"],
        letter: ["return", "silence"],
        heart: bond === "friends" ? ["friends"] : ["yes", "friends"],
        moon: ["open"],
        pool: ["measure", "dive"],
        gift: ["edge", "echo"],
        meet: ["join"],
        ring: ["bout"],
        award: ["prize", "site", "guard", "parts"],
        medicine: ["retain", "garden"],
        garden: ["look", "share"],
        stable: ["practice", "forward", main === "blade" ? "temperSword" : "temperVial", "seekShard", "train"],
        flow: ["channel", "sign", "finish", "practice"],
        ceremony: ["return"],
        core: [
          "shareCharts",
          ...(bond === "late" ? [] : ["vow"]),
          "self",
          "commission",
          "borrow",
          "repair",
          "rent",
          "start",
        ],
        river: ["rise", "end"],
        ascend: ["resolve", "method", "medicine", "press", "commit"],
      };
      const plan = order[scene];
      action =
        plan?.find(valid) ??
        (!plan ? list.find((x) => !x.blocked && !x.side)?.id : "") ??
        "";
      if (
        scene === "core" &&
        !pills(s) &&
        !action &&
        (s.materials?.foundation ?? 0) < 8
      )
        action = "gather";
      if (scene === "cliff" && !action && valid("herbs")) action = "herbs";
      if (!action && valid("work3")) action = "work3";
    }
    if (!valid(action) || !action || i === 539) {
      console.error(
        scene,
        list.map((a) => [a.id, a.blocked]),
        s.stones,
        s.age,
        s.limit,
      );
      throw Error("stopped " + steps.slice(-14));
    }
    observe?.(s, action);
    const next = dispatch(s, {
      type: "volume",
      id: "volume-two-" + i,
      step: b.step,
      action,
    });
    if (next === s) throw Error("Rejected " + action);
    steps.push(action);

    if (v.duel && !next.second!.duel)
      fights.push(
        v.duel.foe +
          "/" +
          (v.duel.turn + 1) +
          "/" +
          v.duel.hp +
          "/" +
          next.second!.losses,
      );
    if (!validState(next)) {
      console.error("INVALID", scene, action);
      throw Error("invalid");
    }
    s = reload ? migrateSave(JSON.parse(JSON.stringify(next)))! : next;
  }
  throw Error("unreachable");
}
