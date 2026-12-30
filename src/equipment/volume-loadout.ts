import { techniques as highArts } from "./lineage-arts";
import type { State } from "../world";
import { vesselHint, companions, rareRelics, accordRecipe } from "../combat";
import { techniques } from "../techniques/catalog";
import {
  applyTechnique,
  grantTechnique,
  techniqueCombatProfile,
} from "../techniques";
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
    j.branch !== "none" &&
      (j.branch === "jian" ? "剑院" : "丹堂") +
        (j.rank ? "外门" : " · 贡献" + j.contribution),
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
  if (j.branch !== "none" && !j.rank && s.recognition.innerMonth === null) {
    const sword = j.branch === "jian",
      hall = sword ? "剑院" : "丹堂",
      art = sword ? "太白剑经" : "双流养息诀";
    if (j.duties < 3 || j.contribution < 6 || s.study < 2)
      add(
        "school-practice",
        s.realm >= 2
          ? sword
            ? "为剑院拆解剑阵"
            : "为丹堂演示丹火"
          : sword
            ? "替剑院校演剑阵"
            : "替丹堂辨一炉药性",
        "师门历练 " +
          Math.min(j.duties, 3) +
          "/3 · 贡献 " +
          j.contribution +
          "（需六） · 心得 " +
          s.study +
          "（需二）",
        () => {
          j.duties++;
          j.contribution += 2;
          if (s.study < 4) s.study++;
          b.last = hall + "记下这一回演法。贡献增二，心得现有" + s.study + "。";
        },
        "",
        6,
      );
    else if (!j.mentor)
      add(
        "school-vocation",
        s.realm === 1 ? "与执事谈当年求道之心" : "为后辈留一句问道之言",
        s.realm === 1 ? "请执事为你引荐" : "重开旧卷，参校师门传承",
        () => {
          j.mentor = true;
          b.last =
            s.realm === 1
              ? "执事翻开入山时的旧帖。“明日你来，我替你掌灯。”"
              : "守阁弟子接下手书，双手奉上一卷旧帖。“前辈，这是当年的题字。”";
        },
      );
    else
      add(
        "school-teach",
        (s.realm === 1 ? "入" + hall + "外门" : "参校" + hall + "旧卷") +
          " · " +
          art,
        "用六贡献 · " + (sword ? "听松主修守后合剑" : "长春主修辨后运转双流"),
        () => {
          j.rank = 1;
          j.contribution -= 6;
          const id = sword ? "blade" : "spring";
          grantTechnique(s, id);
          s.growth.training[id] = Math.max(1, s.growth.training[id]);
          b.last =
            art +
            "已入卷。" +
            (j.main === id
              ? "可在下场试招。"
              : "须主修" + techniques[id].name + "方能出招。");
        },
        "",
        3,
      );
  }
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
