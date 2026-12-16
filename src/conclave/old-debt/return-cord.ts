import type { State } from "../../world";
import type { Move } from "../../combat";
import { result } from "./record";

const forms = {
  anchor: {
    say: "照玄门前，叶照替你打了枚阵钉。我回去试了百来次。你看，这钉若打在对岸呢？",
    tell: "贺崇一掌拍下阵钉，红缆绷直，挟着一墙水横撞过来。",
    answer: "guard",
    caught: "你沉肩接住横缆，绷紧的另一头扫中傀儡膝弯。",
    missed: "贺崇拔钉收缆，横浪已撞在你肩头。",
  },
  light: {
    say: "照玄那天，你连阵钉都没用，空手就敢接绳。如今换我抛给你，还接得住么？",
    tell: "贺崇抖出一圈红缆。绳影迎面扑来，水底却另有一道细纹绕向脚踝。",
    answer: "discern",
    caught: "你看穿绳影，挑起水底的实缆，套住了傀儡的石足。",
    missed: "贺崇手里的绳影散了，水底的实缆却绞住了你的脚踝。",
  },
} as const;

// Only a contested seal draws a second exchange. Passing or sharing keeps the old route.
export function returnCord(s: State) {
  const prep = s.secretPact.preparation;
  if (!s.conclave.rival || s.conclave.depth || prep === "none") return;
  const claim = result(s);
  if (claim === "won" || claim === "lost") return forms[prep];
}

export function cordTell(s: State) {
  const d = s.conclave.duel;
  if (d?.kind !== "vault" || d.index !== 0 || (d.turn !== 2 && d.turn !== 3)) return "";
  const form = returnCord(s);
  if (!form) return "";
  if (d.turn === 2) return form.tell;
  // A fourth-round save from before this encounter has no cord to recall.
  const echo = d.effect === form.answer ? form.caught : form.missed;
  return s.conclave.last.includes(echo) ? "方才" + echo : "";
}

export function cordTurn(s: State, move: Move) {
  const d = s.conclave.duel;
  if (d?.kind !== "vault" || d.index !== 0 || d.turn !== 2) return [];
  const form = returnCord(s);
  if (!form) return [];
  const counter = move === form.answer;
  return [{
    phase: "exchange" as const,
    damage: counter ? 8 : 0,
    incoming: counter ? -4 : 4,
    note: counter ? form.caught + "借缆伤害 +8、承伤 −4。" : form.missed + "承伤 +4。",
  }];
}
