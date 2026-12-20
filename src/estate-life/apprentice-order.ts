import type { State } from "../world";
import { revisitView } from "../world-revisits/projection";
import { estateGeneration } from "../world-revisits/seasons";

// Both preparations feed the existing medicine bench. The terms belong to
// the batch taken today, even if the next keeper arrives during preparation.
export function apprenticeOrder(s: State) {
  const stage = estateGeneration(s)?.stage;
  if (stage !== "teach" && stage !== "successors") return null;
  if (!revisitView(s, "estate")) return null;
  const next = stage === "successors";
  switch (s.adventure.rescueChoice) {
    case "roots": return {
      action: "cuttings" as const, label: "取祠苗配药", herbs: next ? 0 : 1, wet: 4,
      line: next ? "新掌案递来两株银纹草。「您留的根分了两岸，这回辅草我们出齐。」"
        : "小徒弟循着叶背的银线挑出一株。「山祠分来的苗，能给您抵一株辅草。」",
      receipt: next ? "新掌案从两岸各取一株，配齐了辅草。" : "小徒弟把一株银纹草和你带来的辅草并排放好。",
    };
    case "supplies": return {
      action: "packets" as const, label: "照四株签晾药", herbs: 2, wet: next ? 2 : 3,
      line: next ? "新掌案抽开双层竹匾。「山祠那张四株签还在。您摸，下层的叶背也干了。」"
        : "小徒弟照着山祠的四株签，一格摊一株。「您配辅草，我先替您晾着。」",
      receipt: next ? "双层竹匾上下透风，收药时叶背已干。" : "你配好辅草时，徒弟已把四格药叶晾过一遍。",
    };
    default: return null;
  }
}
export type ApprenticeAction = NonNullable<ReturnType<typeof apprenticeOrder>>["action"];
