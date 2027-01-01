import type { State, Technique } from "../world";
import type { Volume, Scene, Mark } from "./state";
import { draw } from "../combat";
import type { ExchangeMotion } from "../combat/volume-feedback";
export interface Choice extends ExchangeMotion {
  id: string;
  text: string;
  hint: string;
  advice?: string;
  risk?: boolean;
  blocked: string;
  months: number;
  run: () => void;
}
export function actions(s: State) {
  const q = s.qiJourney,
    v = q.volume!,
    f = v.flags,
    j = s.journey;
  const list: Choice[] = [];
  function add(
    id: string,
    text: string,
    hint: string,
    run: () => void,
    blocked = "",
    months = 0,
  ) {
    const choice: Choice = { id, text, hint, run, blocked, months };
    list.push(choice);
    return choice;
  }
  function go(scene: Scene, last = "", cue: Volume["cue"] = "minor-settle") {
    v.scene = scene;
    v.last = last;
    v.cue = cue;
  }
  function link(
    id: string,
    text: string,
    hint: string,
    to: Scene,
    last = "",
    ...keys: Mark[]
  ) {
    add(id, text, hint, () => {
      mark(...keys);
      go(to, last);
    });
  }
  function mark(...keys: Mark[]) {
    for (const k of keys) f[k] = true;
  }
  function clear(...keys: Mark[]) {
    for (const k of keys) delete f[k];
  }
  function learn(t: Technique) {
    if (!j.known.includes(t)) j.known.push(t);
    if (t === "guard" || t === "herb" || t === "lantern") j.support = t;
    else j.main = t;
  }
  function roll() {
    const r = draw(s.seed);
    s.seed = r.seed;
    return Math.floor(r.value * 100);
  }
  function cost(stones: number, herbs = 0) {
    const gaps = [
      s.stones < stones && (stones - s.stones) + " 石",
      s.herbs < herbs && (herbs - s.herbs) + " 株草",
    ].filter(Boolean);
    return gaps.length ? "还差 " + gaps.join("、") : "";
  }
  const main = j.main;
  const cord = s.qi >= 120 && !!(f.repair || f.borrow);
  return {
    s,
    v,
    q,
    f,
    j,
    list,
    add,
    go,
    link,
    mark,
    clear,
    learn,
    roll,
    cost,
    main,
    cord,
  };
}
export type Page = ReturnType<typeof actions>;
