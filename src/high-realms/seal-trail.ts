import { isSkySite, secretAt } from "../nascent-journey/sky-road";
import type { Chamber } from "../insights/lessons";
import { halls, isHall } from "./lineage";
import type { High } from "./state";

const goals: Record<Chamber, string> = {
  twinRiver: "归灯诀",
  heavenScale: "归窍剑图",
  inkstone: "山河砚",
  shuttle: "太虚梭",
  undercurrent: "玉髓",
  palace: "霜页",
  starRuins: "星盘",
  starSea: "倒星",
  hangingStone: "古篆",
  skyWall: "界骨",
  thunderWell: "雷脊",
  headwater: "源水",
  lastStep: "青木香",
};
const seals: Record<string, string> = {
  voices: "辨念",
  bridge: "渡灯",
  balance: "称石",
  maze: "步罡",
  solitaire: "归窍",
};

// Only show the route actually travelled. Knowing a destination or reopening
// a saved draft does not mean that its seal has been broken.
export function sealTrail(
  v: Pick<High, "trip" | "routes" | "marks">,
  actions: readonly { id: string }[],
) {
  const t = v.trip;
  if (!t || !Object.hasOwn(goals, t.place)) return;
  const k = t.place as Chamber;
  const path = v.routes?.[k]?.path;
  const steps = isSkySite(k) ? secretAt(k).path.length : 0;
  const gates = isHall(k) ? halls[k] : [k];
  const passed = gates.filter((id) =>
    v.marks.includes("unsealed-" + id),
  ).length;
  const nodes = gates.map(
    (id) => seals[id] ?? (id === "hangingStone" ? "解古篆" : "破印"),
  );
  if (steps) nodes.unshift("辨路");
  if (k !== "hangingStone") nodes.push(goals[k]);
  const index = t.detour
    ? -1
    : steps && t.step < steps
      ? 0
      : Number(!!steps) + passed;
  // Branches can be missed or skipped. Never present one as a required gate.
  const side =
    path === "late"
      ? "拓片已失"
      : path
        ? "已取拓"
        : t.detour
          ? actions.some((a) => a.id === "readAsh")
            ? "辨痕"
            : "取拓"
          : actions.some((a) => a.id === "sideRoom")
            ? "旁室可探"
            : "";
  return {
    nodes,
    side,
    index,
    step: steps && t.step,
    taken: !!path && path !== "late",
  };
}
