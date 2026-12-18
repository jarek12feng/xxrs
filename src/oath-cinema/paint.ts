import { layers } from "../realm-cinema/layers";
import { well } from "./well";
import { vow } from "./vow";

export async function prepareOath(
  canvas: HTMLCanvasElement,
  kind: "well" | "vow",
  gender: "male" | "female",
  variant?: string,
  promise?: "return" | "letters",
  attire?: "golden" | "nascent",
): Promise<(seconds: number) => void> {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Oath cinema requires a 2D canvas");
  const stage = layers(context, kind === "vow");
  return kind === "well" ? well(stage) : vow(stage, gender, variant, promise, attire);
}
