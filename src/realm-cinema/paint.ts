import { foundation } from "./foundation";
import { golden } from "./golden";
import { load, layers } from "./layers";

export async function prepareRealm(
  canvas: HTMLCanvasElement,
  kind: "foundation" | "golden",
  gender: "male" | "female",
): Promise<(seconds: number) => void> {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Realm cinema requires a 2D canvas");
  const stage = layers(context, kind === "golden");
  const actor = await load(gender === "female" ? "characters/hero-female-meditate" :
    kind === "foundation" ? "hero-life/qi-meditate" : "hero-life/foundation-meditate");
  return kind === "foundation" ? foundation(stage, actor) : golden(stage, actor);
}
