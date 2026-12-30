import { techniques } from "../techniques/catalog";
import { school, schoolTitle } from "../household/school";
import { techniques as highArts } from "./lineage-arts";
import type { State } from "../world";
import { vesselHint, companions, rareRelics, accordRecipe } from "../combat";
import { applyTechnique, techniqueCombatProfile } from "../techniques";
import { spiritReadiness } from "../spirit";
import { short, transfer } from "../economy/holdings";
import { collect } from "../treasures/rare";
import { equipmentCatalog } from "./catalog";
import { equipmentControl, controlCosts } from "./control";
import {
  applyEquipmentChange,
  equipmentChangeError,
  inspectEquipment,
} from "./operations";
import { practicedTools } from "./victory-arts";

type Add = (
  id: string,
  text: string,
  hint: string,
  run: () => void,
  blocked?: string,
  months?: number,
) => { side?: boolean; section?: string };
const lessons = {
  guard: "抢攻后可接叠罡护体",
  herb: "辨影后耗一草引香截脉",
  lantern: "守势后照夜分影",
};
export function loadoutNote(s: State) {
  const c = equipmentControl(s),
    j = s.journey,
    bond = s.treasures.rare?.bonded;
  return [
    j.main && techniques[j.main].name,
    j.support && techniques[j.support].name,
    "神识" + spiritReadiness(s).effectiveSense,
    "御器" + c.used + "/" + c.capacity,
    c.focused && "专御",
    ...s.treasures.artifacts.map((id) => equipmentCatalog[id].name),
    bond && rareRelics[bond].name,
    s.estate?.forge?.active && companions[s.estate.forge.active].name,
    s.high &&
      !techniqueCombatProfile(s).mainActive &&
      (s.conclave.method === "still"
        ? "守神 · 主修招暂歇"
        : "守中 · 主修招暂歇"),
    s.estate?.art &&
      highArts[j.main as keyof typeof highArts]?.[s.estate.art - 1],
    schoolTitle(s),
  ]
    .filter(Boolean)
    .join(" · ");
}

// Always generate from actual inventory. The same menu is used at a foundation
// rest stop and between high-realm encounters, never during a battle or puzzle.
export function volumeLoadout(s: State, offer: Add, equipmentOnly = false) {
  const j = s.journey,
    r = s.treasures.rare,
    b = s.qiJourney.volume!;
  const add: Add = (...args) => {
    const row = offer(...args);
    row.side = true;
    row.section = "行装";
    return row;
  };
  if (!equipmentOnly) {
    for (const id of ["blade", "spring", "breath"] as const) {
      if (j.main === id || !j.known.includes(id)) continue;
      const stance = {
        blade: "追剑抢攻",
        spring: "养息续脉",
        breath: "分息辨影",
      }[id];
      add(
        "main-" + id,
        "改修" + techniques[id].name,
        stance +
          (s.high
            ? " · 本门已悟" +
              (s.estate?.archived?.[id] ?? 0) +
              "式，原门" +
              (s.estate?.art ?? 0) +
              "式封存"
            : " · 保留原有研修与传承"),
        () => {
          applyTechnique(s, { kind: "equip", id });
          b.last =
            techniques[id].name +
            " · " +
            stance +
            (techniqueCombatProfile(s).mainActive
              ? "。"
              : "。守中或守神时，主修招暂歇。");
        },
        "",
        3,
      );
    }
  }
  for (const id of ["guard", "herb", "lantern"] as const) {
    if (j.support === id || !j.known.includes(id)) continue;
    add("support-" + id, "换修" + techniques[id].name, lessons[id], () => {
      applyTechnique(s, { kind: "equip", id });
      b.last = techniques[id].name + " · " + lessons[id];
    });
  }
  for (const id of ["sword", "vial", "bell", "cord", "mirror"] as const) {
    const item = inspectEquipment(s, id);
    if (!item.rank) continue;
    const change = {
      kind: item.active ? ("withdraw" as const) : ("deploy" as const),
      id,
    };
    const name = item.definition.name;
    const gain = {
      sword: "增剑势",
      vial: "护体",
      bell: "守势卸力",
      cord: "反击卸力",
      mirror: "照影反制",
    }[id];
    add(
      "gear" + id,
      (item.active ? "收回" : "御使") + name,
      (item.active ? "归还" : "占用") +
        controlCosts[id] +
        "点 · " +
        gain +
        (!item.active && (id === "sword" || id === "vial") && j.equipped
          ? " · 换下" + equipmentCatalog[j.equipped].name
          : ""),
      () => {
        applyEquipmentChange(s, change);
        b.last =
          name + (item.active ? "入囊。" : "应念而起。") + loadoutNote(s);
      },
      equipmentChangeError(s, change),
    );
  }
  for (const id of r?.found ?? []) {
    const relic = rareRelics[id],
      on = id === r!.bonded;
    add(
      "bond-" + id,
      (on ? "解契 · " : "结契 · ") + relic.name,
      (s.estate?.forge?.active
        ? "换下" + companions[s.estate.forge.active].name + " · "
        : "") + relic.hint,
      () => {
        if (s.estate?.forge) s.estate.forge.active = null;
        r!.bonded = on ? null : id;
        b.last = on ? relic.name + "重归寂静。" : relic.story;
      },
    );
  }
  const forge = s.estate?.forge;
  for (const id of forge?.owned ?? []) {
    const item = companions[id],
      active = forge!.active === id;
    const old = r?.bonded
      ? rareRelics[r.bonded].name
      : forge!.active
        ? companions[forge!.active].name
        : "";
    add(
      "pact-" + id,
      (active ? "解契 · " : "结契 · ") + item.name,
      (!active && old ? "换下" + old + " · " : "") + item.hint,
      () => {
        if (r) r.bonded = null;
        forge!.active = active ? null : id;
        b.last = item.name + (active ? "已收回。" : "已结契。" + item.hint);
      },
    );
  }
  if (equipmentOnly) return;
  const f = s.second!.flags;
  // Each relic has a distinct source. No purchase can recreate an already found piece.
  for (const [id, ready, origin, cost] of [
    ["bell", f.furnace, "听雪旧炉的余火", 240],
    ["mirror", !!s.foundationJourney.moon?.prize, "沉月台镜背的霜痕", 320],
    ["lamp", !!s.high?.marks.includes("wick"), "阮芷破灯时留下的火纹", 2400],
  ] as const) {
    if (!ready || r?.found.includes(id)) continue;
    const item = rareRelics[id];
    add(
      "relic-" + id,
      "重炼" + item.name,
      origin +
        " · " +
        cost / 100 +
        "中品" +
        (r?.found.length || forge?.active ? " · 可换契" : " · 随器结契") +
        "。" +
        item.hint,
      () => {
        transfer(s, -cost);
        if (!s.high) s.second!.cash.hall += cost;
        s.treasures.rare = collect(r, id);
        if (forge?.active) s.treasures.rare.bonded = null;
        b.last =
          item.story +
          (s.treasures.rare.bonded === id
            ? "灵契已成。"
            : "旧契仍在，可另择灵器。");
      },
      short(s, cost),
      3,
    );
  }
  school(s, offer);
}
/** Same replacement policy as page.equip. Never imply the auxiliary tools are put away. */
export function swapNote(
  s: State,
  id: "tideSeal" | "tideBlade" | "spiritPearl",
) {
  const c = equipmentControl(s),
    cost = controlCosts[id],
    active = s.treasures.artifacts;
  if (active.includes(id)) return "归还" + cost + "点 · 收起即停用";
  if (cost <= c.remaining)
    return "占用" + cost + "点" + (active.length ? " · 可并御" : "");
  const free = c.remaining + active.reduce((n, k) => n + controlCosts[k], 0);
  if (cost > free) return "先收灵器，尚缺" + (cost - free) + "点";
  return (
    "占用" +
    cost +
    "点 · 换下" +
    active.map((k) => equipmentCatalog[k].name).join("、")
  );
}
export function linkNote(
  s: State,
  id: "tideSeal" | "tideBlade" | "spiritPearl",
) {
  const profile = techniqueCombatProfile(s);
  const art = accordRecipe(profile.main, id);
  if (!art || !profile.mainActive) return vesselHint[id] + " · 主修合招暂歇";
  return (
    art.name +
    " · " +
    (practicedTools(s)?.includes(id)
      ? "首合可接"
      : "首合破招或连换两势后接器") +
    " · " +
    art.hint +
    " · " +
    vesselHint[id]
  );
}
