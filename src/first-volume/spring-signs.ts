import { learnedForm, signNames } from "../combat";
import { insightOf, signs } from "../field-signs/signs";
import { places } from "../field-signs/places";
import { rememberTrace } from "../qi-journey/traces";
import type { State } from "../world";
import type { Page } from "./actions";

// One surge, one observation. Reuse the physical traces so a finding from
// another route can neither be earned twice nor raise its own depth twice.
const pool = {
  scaleDew: {
    name: "白翎",
    clue: "白翎压着两道水纹，水过翎尖才分开。",
    miss: "按住翎根",
    again: "翎根一沉，两道水纹就散了。两股水在哪里相撞？",
  },
  bladeChip: {
    name: "断锋",
    clue: places.bladeChip.clue,
    miss: "迎着刃口拔",
    again: "寒意割开袖边。断锋贴着石缝，背面倒是松的。",
  },
  stoneSeed: {
    name: "卷叶",
    clue: "卷叶盛着半盏水。叶缘的缺口上，一排青刺蔫了。",
    miss: "捏合缺口",
    again: "水满了，一根青刺也没立起来。缺口下的叶脉干得发白。",
  },
};
export type SpringSign = keyof typeof pool;
export function springSigns(s: State) {
  const v = s.qiJourney.volume!;
  const keys = Object.keys(pool) as SpringSign[];
  if (
    v.scene !== "spring" ||
    s.realm ||
    s.qiJourney.gates ||
    v.shallows?.spring?.result === "trying" ||
    keys.some((id) => s.qiJourney.traces?.includes(id))
  )
    return [];
  const marks = insightOf(s);
  return keys.flatMap((id) => {
    const sign = signs[id];
    const depth = marks[sign] ?? 0;
    if (depth >= 2) return [];
    const form = ["sword", "vial"]
      .map((tool) => learnedForm(s.journey.main, tool, { [sign]: 1 }))
      .find(Boolean);
    const sense = signNames[sign] + (depth ? " · 融会" : " · 初悟");
    const hint = form
      ? sense +
        " · " +
        (form.tool === "sword" ? "剑" : "瓶") +
        "「" +
        form.name +
        "」"
      : sense + " · 与所修功法不合";
    return [
      {
        id,
        ...pool[id],
        action: "observe-" + id,
        hint,
        answer: places[id].action,
      },
    ];
  });
}

export function observeSpring(p: Page) {
  const available = springSigns(p.s);
  if (available.length && p.v.shallows?.spring?.result !== "won") {
    for (const a of p.list) {
      if (["fight","ally","strike","cord","deal"].includes(a.id))
        a.blocked = "先察看泉边一物，或解泉底四闸";
    }
  }
  for (const sign of available) {
    p.add(sign.action, sign.answer, sign.hint, () => {
      rememberTrace(p.s, sign.id);
      p.go(
        "spring",
        places[sign.id].result + " 你看清了青蟒藏身的暗流。" + sign.hint,
        "water-drop",
      );
    });
  }
}
