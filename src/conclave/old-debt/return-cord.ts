import type { State } from "../../world";
import type { Move } from "../../combat";
import {
  returningArt,
  followThrough,
  resolveFollowThrough,
} from "./returning-art";
import { result } from "./record";

const forms = {
  anchor: {
    say: "照玄门前，叶照替你打了枚阵钉。我回去试了百来次。你看，这钉若打在对岸呢？",
    tell: "贺崇一掌拍下阵钉，红缆绷直，挟着一墙水横撞过来。",
    answer: "guard",
    caught: "你沉肩接住横缆，绷紧的另一头扫中蜃母探出的长腕。",
    missed: "贺崇拔钉收缆，横浪已撞在你肩头。",
  },
  light: {
    say: "照玄那天，你连阵钉都没用，空手就敢接绳。如今换我抛给你，还接得住么？",
    tell: "贺崇抖出一圈红缆。绳影迎面扑来，水底却另有一道细纹绕向脚踝。",
    answer: "discern",
    caught: "你看穿绳影，挑起水底的实缆，套住了蜃母的长腕。",
    missed: "贺崇手里的绳影散了，水底的实缆却绞住了你的脚踝。",
  },
} as const;

// Only a contested seal draws a second exchange. Passing or sharing keeps the old route.
export function returnCord(s: State) {
  const prep = s.secretPact.preparation;
  if (!s.conclave.rival || s.conclave.depth || prep === "none") return;
  const claim = result(s);
  if (claim !== "won" && claim !== "lost") return;
  const form = forms[prep];
  const practice = returningArt(s);
  return { ...form, art: practice?.art, say: practice?.say ?? form.say };
}

// Old battles without a recorded sequence still see the original exchange.
// Keep the actor, visible tell and preview on the same committed round.
export function cordStage(s: State) {
  const d = s.conclave.duel;
  if (d?.kind !== "vault" || d.index !== 0 || (d.turn !== 2 && d.turn !== 3))
    return;
  const form = returnCord(s);
  if (!form) return;
  const art = d.effort ? form.art : undefined;
  return {
    form,
    art,
    throwing: d.turn === 2,
    caught: d.effect === form.answer,
  };
}

export function cordTell(s: State) {
  const stage = cordStage(s);
  if (!stage) return "";
  const { form, art, throwing, caught } = stage;
  if (throwing) return form.tell + (art ? "左手未松。" : "");
  if (art) return followThrough(art, caught).tell;
  const echo = caught ? form.caught : form.missed;
  return s.conclave.last.includes(echo) ? "方才" + echo : "";
}

export function cordTurn(s: State, move: Move) {
  const stage = cordStage(s);
  if (!stage) return [];
  const { form, art, throwing, caught } = stage;
  if (!throwing) return art ? [resolveFollowThrough(art, caught, move)] : [];
  const counter = move === form.answer;
  return [
    {
      phase: "exchange" as const,
      damage: counter ? 8 : 0,
      incoming: counter ? -4 : 4,
      note: counter
        ? form.caught + "借缆伤害 +8、承伤 −4。"
        : form.missed + "承伤 +4。",
    },
  ];
}

// In the third exchange even a rival who passes still leaves the marked line visible.
export function cordWindow(s: State) {
  const d = s.conclave.duel;
  return !!cordStage(s) || (d?.kind === "vault" && d.index === 0 && d.turn === 2 &&
    !!s.conclave.rival && s.secretPact.preparation !== "none");
}
