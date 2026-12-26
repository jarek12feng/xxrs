import type { State } from "./chapter";

type History = Pick<State, "story" | "memories">;

// The appointment and the snow-night choice already survive a reload. Never
// infer companionship from trust alone, especially on a solo return.
export function winterPact(s: History) {
  if (!s.memories.visit || s.story.choice !== "none" || s.story.luchi !== "companion") return;
  switch (s.memories.support) {
    case "herbs": return {
      route: "medicine",
      departure: "还记得那年雪夜分的药么？你拿了鲜草，我留了散剂。喏，油纸包着，没受潮。上船吧，到了遗府正好用得上。",
      crossing: "你若用草解瘴，取三株就成。等风一转，我来撒药粉。",
    } as const;
    case "heal": return {
      route: "endure",
      departure: "手给我。嗯，脉还认得我那股真气。上船吧。",
      crossing: "你要顶着阵压走，就照那年雪夜的路子行气。我替你护住后心。",
    } as const;
    case "lesson": return {
      route: "decipher",
      departure: "上船吧。我把那晚读的残诀带来了。你瞧，这儿还有个炭火烫的窟窿。",
      crossing: "这前半句，咱们在炉边拆过。后半句刻得浅，你瞧瞧？",
    } as const;
  }
}

export function passageCosts(s: History) {
  const help = winterPact(s)?.route;
  return {
    herbs: help === "medicine" ? 3 : 4,
    injury: help === "endure" ? 0 : 1,
    study: help === "decipher" ? 1 : 2,
  };
}
