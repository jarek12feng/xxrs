import type { ExchangeMotion } from "../combat/volume-feedback";
import { guardianFor } from "../combat/guardians";
import { transfer } from "../economy/holdings";
import type { State } from "../world";
import { draw, openRival, startRealmBattle, type Move } from "../combat";
import { foundationPower } from "../foundation-journey/power";
import type { BattleId } from "../foundation-journey/state";
import { openingLine, opponents, type Enemy } from "./opponents";
import type { Scene, Person } from "./state";

type Result = (won: boolean, withdrew: boolean) => void;
export interface Choice extends ExchangeMotion {
  id: string;
  text: string;
  hint: string;
  prediction?: string;
  advice?: string;
  blocked: string;
  months: number;
  run: () => void;
  special?: (id: string) => State;
  foe?: Enemy;
  finish?: Result;
  side?: boolean;
  section?: "行装" | "师门";
  practice?: number;
  rotation?: (elapsed: number) => number;
}
export function page(s: State) {
  const q = s.foundationJourney,
    v = s.second!,
    b = s.qiJourney.volume!,
    f = v.flags,
    j = s.journey,
    main = j.main as "blade" | "spring" | "breath",
    g = s.goldenCore,
    pact = s.secretPact;
  const frame = {
    puzzle: undefined as ReturnType<
      typeof import("../puzzles/shallows").waterBoard
    >,
    route: "",
    title: "",
    story: "",
    actor: "",
    background: "",
    tell: "",
    publicTell: undefined as import("../combat/types").Move | undefined,
    cast: undefined as import("../combat/signs").VisibleCast | undefined,
    reading: "",
    outlook: "",
    art: "",
    motion: "",
    current: undefined as Move | "hidden" | undefined,
  };
  const list: Choice[] = [];
  function show(
    title: string,
    story: string,
    background: string,
    actor = "",
    art = "",
  ) {
    Object.assign(frame, { title, story, actor, background, art });
  }
  function add(
    id: string,
    text: string,
    hint: string,
    run: () => void,
    blocked = "",
    months = 0,
  ) {
    const a: Choice = { id, text, hint, run, blocked, months };
    list.push(a);
    return a;
  }
  function go(scene: Scene, last = "", cue: typeof b.cue = "minor-settle") {
    v.scene = scene;
    b.last = last;
    b.cue = cue;
  }
  function won(...ids: BattleId[]) {
    for (const id of ids) if (!q.won.includes(id)) q.won.push(id);
  }
  function roll() {
    const r = draw(s.seed);
    s.seed = r.seed;
    return Math.floor(r.value * 100);
  }
  function cost(n: number, h = 0) {
    return s.stones < n
      ? "还差 " + (n - s.stones) + " 石"
      : s.herbs < h
        ? "还差 " + (h - s.herbs) + " 株灵草"
        : "";
  }
  function pay(n: number, to: Person = "hall") {
    transfer(s, -n);
    v.cash[to] += n;
  }
  function earn(n: number, from: Person = "hall") {
    const amount = Math.min(n, v.cash[from]);
    transfer(s, amount);
    v.cash[from] -= amount;
  }
  function fight(
    id: string,
    text: string,
    hint: string,
    key: Enemy,
    finish: Result,
    blocked = "",
    before = () => {},
    months = 0,
  ) {
    const enemy = opponents[key];
    const row = add(
      id,
      text,
      hint,
      () => {
        before();
        v.duel = {
          ...startRealmBattle(s, foundationPower(s).hp, enemy.hp, 1),
          ...openRival(s.version, enemy.name),
          source: id,
          foe: key,
          roll: roll(),
          effect: "",
        };
        b.cue = "guard";
        b.last = guardianFor(enemy.name, id)?.arrival ?? openingLine(key, id) ?? hint;
      },
      blocked || (s.injury >= 3 ? "伤重，先疗伤" : ""),
      months,
    );
    row.foe = key;
    row.finish = finish;
    return row;
  }
  return {
    s,
    q,
    v,
    b,
    f,
    j,
    main,
    g,
    pact,
    list,
    frame,
    show,
    add,
    go,
    won,
    roll,
    cost,
    pay,
    earn,
    fight,
  };
}
export type Page = ReturnType<typeof page>;
