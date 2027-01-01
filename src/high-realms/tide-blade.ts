import { accordRecipe, learnedForm, signNames } from "../combat";
import { cash } from "../economy/holdings";
import { equipmentCatalog } from "../equipment/catalog";
import { combatTools } from "../equipment/effects";
import { swapNote } from "../equipment/volume-loadout";
import { insightOf } from "../field-signs/signs";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";
import type { Page } from "./page";

const blank = { price: 1200, months: 3 };
const ordinary = { price: 2400, months: 6 };
const swift = { price: 3600, months: 3 };
export const lotusWindow = blank.months + swift.months;

function resonance(s: State) {
  const { main, mainActive } = techniqueCombatProfile(s);
  if (!mainActive) return;
  const tool = combatTools(s).find((t) => t === "sword" || t === "vial");
  return tool && learnedForm(main, tool, insightOf(s));
}

function edge(s: State) {
  const { main, mainActive } = techniqueCombatProfile(s);
  const link = mainActive && accordRecipe(main, "tideBlade");
  return link
    ? "「" + link.name + "」" + link.hint
    : "守或辨后可出剑。主修招暂歇，不能合招。";
}

export function bladeLead(s: State) {
  const v = s.high;
  if (!v || !["bell", "forgeRace", "pactPort"].includes(v.scene)) return;
  const form = resonance(s);
  const shut = v.scene === "pactPort" && v.due - s.month < lotusWindow;
  return {
    clue: v.scene === "bell" ? "钟壁剑痕" : "潮图剑痕",
    path: shut
      ? "地火已熄，器室封死了。"
      : "入离照即取胚，" +
        blank.months +
        "月耗" +
        cash(blank.price) +
        "。可携胚先争莲，再花" +
        cash(ordinary.price) +
        "温剑" +
        ordinary.months +
        "月。",
    fire: shut
      ? ""
      : form
        ? signNames[form.sign] +
          "入「" +
          form.name +
          "」，可用" +
          cash(swift.price) +
          "引火" +
          swift.months +
          "月，持剑争首采。"
        : "主修与出战灵器若能同显一式，可引地火赶在花开前成剑。",
    art: edge(s),
  };
}

// In the pool, only a live resonance can finish the sword before the first bloom.
// The ordinary forge remains available later, even if the bloom was missed.
export function forgeBlade(p: Page, pool = false) {
  const { s, v, b, buy, equip, go } = p;
  const left = v.due - s.month;
  const form =
    pool && left >= swift.months && !p.has("lotusLost") && resonance(s);
  if (
    pool &&
    left >= lotusWindow &&
    !p.has("blade") &&
    s.itemGrowth.golden.blade === "none"
  )
    buy(
      "embryo",
      "夺潮纹剑胚",
      blank.price,
      blank.months,
      "封室前取胚 · 可留待采莲后温养",
      () => {
        s.itemGrowth.golden.blade = "embryo";
        go(
          "pool",
          form
            ? "剑胚上浮出「" +
                form.name +
                "」的纹路。地火未熄，还来得及带剑争莲。"
            : "剑胚已收起。可先争首采，日后再温养。",
          "blade",
        );
      },
    ).fundWindow = left - lotusWindow;
  if (s.itemGrowth.golden.blade !== "embryo") return;
  const sense = Math.max(42, s.sense);
  const swap = swapNote({ ...s, sense }, "tideBlade");
  function temper(lead: string) {
    s.sense = sense;
    s.itemGrowth.golden.blade = "attuned";
    const previous = s.treasures.artifacts;
    if (!equip("tideBlade")) {
      b.last = lead + "潮纹剑已认主。御器已满，收回旧器再出剑。";
      return;
    }
    const off = previous.filter((id) => !s.treasures.artifacts.includes(id));
    b.last =
      lead +
      "潮纹剑出鞘。" +
      (off.length
        ? "收起" + off.map((id) => equipmentCatalog[id].name).join("、") + "。"
        : "") +
      edge(s);
  }
  if (form)
    buy(
      "fireBlade",
      "以「" + form.name + "」引火",
      swift.price,
      swift.months,
      "持剑争首采 · " + swap,
      () => temper("火沿" + signNames[form.sign] + "旧纹走了一周，莲瓣刚开。"),
    ).fundWindow = left - swift.months;
  buy("sword", "温养潮纹剑", ordinary.price, ordinary.months, swap, () =>
    temper(""),
  );
}
