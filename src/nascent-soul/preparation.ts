import type { State } from "../world";
import { unsettledNascentPromises } from "./promises";

type Preparation = { object: "method" | "furnace" | "letters" | "chamber"; label: string; guidance: string };

/** Independent preparations that can be made before the final accumulation of the core. */
export function nascentPreparation(s: State): Preparation[] {
  const n = s.nascentSoul;
  const steps: Preparation[] = [];
  const method: string[] = [];
  if (!n.thunder.discovered || n.thunder.method === "none" || !n.thunder.practiced)
    method.push(!n.thunder.discovered ? "到元婴玉简核对续篇。"
      : n.thunder.method === "none" ? "先研成一门元婴续篇。"
        : s.injury ? "可在试雷台边静养，伤愈后再以当前续篇验法。"
          : "可整理出战法宝，再带已研续篇去近岸试雷。");
  if (!s.conclave.attuned || s.conclave.method === "none")
    method.push("叩关前须温养定神珠、掌握凝婴法门。");
  if (method.length) steps.push({ object: "method", label: "元婴玉简与试雷台", guidance: method.join("") });
  if (!n.pills) steps.push({ object: "furnace", label: "丹炉与药匣", guidance: "药匣里还缺一枚化婴丹，可到丹炉查看配药。" });
  if (unsettledNascentPromises(s).length)
    steps.push({ object: "letters", label: "行前约书", guidance: "到行前约书安排尚未了结的托付与约定。" });
  if (n.land === "none" || n.protection === "none")
    steps.push({ object: "chamber", label: "灵地与护持", guidance: "到灵地与护持备好静室和外护，再入关服丹。" });
  return steps;
}
