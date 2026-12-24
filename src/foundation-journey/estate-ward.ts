import type { State } from "../world";
export function estateWard(s: State) {
  const roots = s.foundationJourney.growth.routes.estate.choice === "careful";
  return roots
    ? {
        name: "护根回元",
        effect: "筑基行旅前两合守势破招，卸去八点基础冲击",
        move: "guard",
        incoming: -8,
        damage: 0,
      }
    : {
        name: "截流取心",
        effect: "筑基行旅前两合反击破招，再削十点基础气势",
        move: "strike",
        incoming: 0,
        damage: 10,
      };
}
