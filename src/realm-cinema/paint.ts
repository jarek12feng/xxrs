import { foundation } from "./foundation";
import { golden } from "./golden";
import { load, layers } from "./layers";
import { characterArt } from "../presentation/art";

export async function prepareRealm(
  canvas: HTMLCanvasElement,
  kind: "foundation" | "golden",
  gender: "male" | "female",
  beforeSeated?: string,
): Promise<(seconds: number) => void> {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Realm cinema requires a 2D canvas");
  const stage = layers(context, kind === "golden");
  const youth = beforeSeated === characterArt("hero-male-youth", "meditate");
  const actor = await load(gender === "female" ? "characters/hero-female-meditate" :
    kind === "golden" ? "hero-life/foundation-meditate" :
    youth ? "hero-life/youth-meditate" : "hero-life/qi-meditate");
  return kind === "foundation" ? foundation(stage, actor, gender) : golden(stage, actor, gender);
}
