import { journey } from "../second-volume-1228/play";
import {
  dispatch,
  validState,
  migrateSave,
  type State,
} from "../../../src/core";
import { highView } from "../../../src/high-realms/rules";
import { volumeFilm } from "../../../src/high-realms/films";
export function run(
  main: string,
  seed: number,
  style: string,
  observe?: (s: State, action: string) => void,
  options: Record<string, string[]> = {},
  decide?: (s: State, page: ReturnType<typeof highView>) => string | undefined,
) {
  const first = journey(
    main,
    seed,
    style === "friend" ? "fair" : "give",
    undefined,
    true,
    false,
    false,
    style === "friend" ? "friends" : style === "late" ? "late" : "early",
  );
  let s = first.state;
  const events: string[] = [],
    films: string[] = [];
  let low = s.stones,
    minimum = s.stones,
    formed = 0,
    work = 0;
  for (let i = 0; i < 800; i++) {
    const p = highView(s),
      { v, b, list } = p;
    const scene = v.scene;
    if (s.realm === 2) low = Math.min(low, s.stones);
    else minimum = Math.min(minimum, s.stones);
    if (!formed && s.realm === 3) {
      formed = s.month;
      work = v.work;
      minimum = s.stones;
    }
    if (scene === "finish")
      return {
        main,
        seed,
        style,
        initial: first.bond,
        low,
        minimum,
        formed,
        goldWork: work,
        films,
        bond: v.bond,
        end: v.end,
        month: s.month,
        stones: s.stones,
        work: v.work,
        wins: v.wins,
        losses: v.losses,
        events,
        marks: v.marks,
      };
    const valid = (id: string) => list.find((a) => a.id === id && !a.blocked);
    const order: Record<string, string[]> = {
      answer: ["both", "stay"],
      auction: ["bid"],
      bid: [style === "friend" ? "pass" : "raise", "pass"],
      pool: ["embryo", "sword", "lotus", "pool"],
      brew: ["self", "hire"],
      he: [style === "friend" ? "give" : "he"],
      seal: [main === "breath" ? "manual" : "seal"],
      late: [
        main === "spring" ? "earth" : main === "breath" ? "mind" : "force",
      ],
      thunder: [main === "spring" ? "safe" : "hard"],
      ...options,
    };
    const planned =
      valid(decide?.(s, p) ?? "") ??
      order[scene]?.map(valid).find(Boolean) ??
      list.find((a) => !a.side);
    const action = v.duel
      ? "auto"
      : s.injury && valid("rest")
        ? "rest"
        : v.tries >= 2 &&
            v.focus < Math.min(4, v.tries) &&
            list.some((a) => a.id === "focus")
          ? !valid("focus")
            ? "work4"
            : "focus"
          : planned?.blocked
            ? "work4"
            : planned?.id;
    if (!action || !valid(action) || v.tries > 7) {
      console.log(
        scene,
        list.map((x) => [x.id, x.blocked]),
        s.stones,
        events.slice(-5),
      );
      throw Error("stopped " + scene);
    }
    observe?.(s, action);
    const n = dispatch(s, {
      id: "late-" + i,
      type: "volume",
      action,
      step: b.step,
    });
    if (n === s || !validState(n)) {
      console.error("invalid", scene, action, n === s, n.high?.duel);
      throw Error("invalid");
    }
    const film = volumeFilm(s, n);
    if (film) films.push(film.kind);
    if (v.duel && !n.high!.duel)
      events.push(
        [scene, v.duel.turn + 1, n.high!.losses, n.qiJourney.volume!.last].join(
          "/",
        ),
      );
    s = migrateSave(JSON.parse(JSON.stringify(n)))!;
  }
  throw Error("loop");
}
