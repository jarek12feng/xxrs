import type { Page } from "../high-realms/page";
import { past, bought } from "../economy/fortune";
import { remember, short, transfer } from "../economy/holdings";
import { book } from "../economy/market";
import { built } from "../abode/state";
import { artifactReady } from "./control";
import { techniques } from "./lineage-arts";

export const secondSchool = {
  blade: "sideBlade",
  spring: "sideSpring",
  breath: "sideBreath",
} as const;

export function reforge(p: Page) {
  const { s, v, has, b } = p,
    a = s.estate,
    h = a?.history,
    k = h?.vessel;
  if (!a || !h || s.realm !== 3) return;
  const add = book(p, "传承");
  if (
    k &&
    artifactReady(s, k) &&
    !past(s, "reforged") &&
    !past(s, "leaveTool") &&
    h.station !== k &&
    (v.spentTool !== k || has("toolFixed"))
  ) {
    const price = built(s, "forge") || has("stoveHome") ? 4 : 6;
    const [title, hint] = {
      tideBlade: ["剑骨叠锻", "蓄势两层出剑，可卸一重反震"],
      tideSeal: ["一印两分", "可留子印镇脉，主印减威仍可御使"],
      spiritPearl: ["珠心照影", "辨破虚招后回气，无须灵草"],
    }[k];
    add(
      "reforge",
      title,
      price + "上品 · " + hint,
      () => {
        transfer(s, 0, -price);
        remember(s, "reforged");
        b.last = "旧纹仍在，纹下又生出一道细细的银线。" + hint + "。";
      },
      h.furnace > s.month
        ? "炉火未复"
        : !h.victories
          ? "须携本命器一胜"
          : short(s, 0, price),
      24,
    );
  }
  if (a.art < 2 || Object.values(secondSchool).some((e) => past(s, e))) return;
  const lore = bought(s, "scroll") || built(s, "study") || past(s, "mastered");
  for (const school of ["blade", "spring", "breath"] as const) {
    if (p.main === school) continue;
    const text = techniques[school][0];
    const hint = {
      blade: "首合出剑截锋",
      spring: "半血以下转守回气",
      breath: "攻后转守卸力",
    }[school];
    add(
      "also-" + school,
      "兼修" + text,
      "三上品 · " + hint + "，只取一门",
      () => {
        transfer(s, 0, -3);
        remember(s, secondSchool[school]);
        b.last = "又一次收功。你把" + text + "藏进了原先那一式里。";
      },
      lore ? short(s, 0, 3) : "需残卷、悟道室或胜过碑中身",
      36,
    );
  }
}
export function subSeal(s: Page["s"]) {
  return (
    past(s, "reforged") &&
    s.estate?.history?.vessel === "tideSeal" &&
    !past(s, "leaveTool")
  );
}
