import type { Duel, Stance } from "../social";

// Only the current beat is committed. An old duel without a recorded move keeps
// its original tell. Nothing here samples the damage roll or writes to the save.
export function formationPattern(pattern: Stance[], duel?: Duel | null): Stance[] {
  if (!duel?.turn || !duel.previous || duel.opponent !== 2) return pattern;
  const last = duel.previous;
  const next: Stance = duel.turn === 1
    ? last === "guard" ? "break" : last === "strike" ? "endure" : "discern"
    : duel.turn === 2
      ? last === "strike" ? "discern" : "endure"
      : last === "guard" ? "discern" : last === "strike" ? "endure" : "break";
  const current = pattern.slice();
  current[duel.turn % current.length] = next;
  return current;
}

export function formationTell(duel: Duel, move: Stance): string {
  if (!duel.turn) return "邱星罗踏亮两颗阵星。两道身影一齐抬剑，石粉只在一处下陷。";
  if (move === "break") return duel.previous === "guard"
    ? "你一收势，邱星罗也停了。双足钉在阵眼上，剑横在胸前。"
    : "「眼力不错。」两道影子合在一处，邱星罗压低剑脊，守住中门。";
  if (move === "endure") return duel.previous === "strike"
    ? "邱星罗借你前冲的力道一转，身后接连响起两声剑鸣。"
    : "两点星光一齐熄灭。剑尖已到眼前，第二道寒光紧随其后。";
  return duel.previous === "discern"
    ? "「再看一回。」先前的脚印又深了半寸，新落的石粉却浮在另一边。"
    : "邱星罗脚腕一转，阵光里多了一个人。两人举剑，只有一人的衣角在动。";
}

// The first observation is free. Reading shadows buys a clear view of the
// following beat. Committing to attack or defence leaves the next exchange open.
export function obscuredExchange(duel?: Duel | null) {
  return !!duel?.turn && duel.opponent > 0 && (duel.previous === "strike" || duel.previous === "guard");
}

export function practiceClue(index: number) {
  if (index === 2) return "他只问陪练一句：「影子也能踩出脚印。新落的石粉呢？」第三次换步后，他把阵星全挪了。";
  if (index === 1) return "裴逐风试了两遍。陪练退得稍慢，第二剑便追到了跟前。再看剑尖，是收回胸前，还是仍往前送？";
  return "巩砚在车辙边踩了两个深坑。脚跟落稳时，手臂横在胸前。脚跟一抬，肩头就出了线。";
}
