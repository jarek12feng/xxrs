import { ease, layer, mist } from "../horizon-cinema/layers";
import { actor, threshold, veil, type Appearance } from "./threshold";
import { waterway, firstGlimpse } from "./river";
import { footprints, homeward } from "./after";
import { lesson } from "./lesson";

const lengths = { gate: 20, stay: 25, teach: 27, ascend: 30 } as const;

export async function prepareGate(
  canvas: HTMLCanvasElement,
  kind: keyof typeof lengths,
  gender: Appearance,
): Promise<(seconds: number) => void> {
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) throw new Error("无法绘制天门");
  const [gate, sheet, cloud, river, boat, path, prints, teach, boy] =
    await Promise.all([
      layer("cloud-prologue/gate"),
      layer("gate-cinema/" + gender),
      layer("cloud"),
      kind !== "teach" ? layer("cloud-prologue/river") : undefined,
      kind === "ascend" || kind === "gate"
        ? layer("cloud-prologue/boat")
        : undefined,
      kind === "stay" ? layer("gate-cinema/path") : undefined,
      kind === "ascend" ? layer("cloud-prologue/prints") : undefined,
      kind === "teach" ? lesson(c) : undefined,
      kind === "gate" && gender === "male"
        ? layer("cloud-prologue/boy").catch(() => undefined)
        : undefined,
    ]);
  const draw = actor(c, sheet, gender);
  const door = threshold(c, gate, cloud, draw);
  const waters = river && waterway(c, river, cloud, boat, boy);
  const shade = c.createRadialGradient(800, 423, 380, 800, 423, 945);
  shade.addColorStop(0, "#061a2900");
  shade.addColorStop(1, "#09102083");

  return (seconds) => {
    const t = Math.min(lengths[kind], Math.max(0, seconds));
    c.save();
    if (kind === "gate") {
      if (t < 4.5) waters!(t, false);
      else {
        const echo = boy ? ease(t, 15.2, 15.85) - ease(t, 17.2, 17.9) : 0;
        if (echo < 1) door(t - 20);
        if (echo > 0) firstGlimpse(c, river!, cloud, boat!, boy!, t - 15.2, echo);
      }
      veil(c, ease(t, 3.7, 4.5) - ease(t, 4.5, 5.7), "#e1eff4");
    } else if (kind === "ascend") {
      if (t < 9.85) door(t, ease(t, 2.1, 7.4));
      else if (t < 14.7) waters!(t - 9.85, true);
      else if (t < 23.5) door(t, 0, ease(t, 15.45, 21.6), ease(t, 20.3, 22.23));
      else footprints(c, prints!, t);
      veil(c, ease(t, 22.5, 23.5) - ease(t, 23.5, 24.8), "#fff5d5");
    } else {
      if (t < 5.5) door(t, ease(t, 0.5, 4.25));
      else if (teach) teach(t);
      else if (t < 11.5) waters!(t - 5.5, true);
      else homeward(c, path!, cloud, draw, t);
      const close = ease(t, 4.2, 5.5) - ease(t, 5.5, 6.67);
      if (close > 0) {
        for (const d of [-1, 1])
          mist(c, cloud, 800 + 1250 * d * (1 - close), 490, 2870, close);
        veil(c, close, "#cfdee4");
      }
      if (kind === "stay")
        veil(c, ease(t, 10.84, 11.5) - ease(t, 11.5, 12.84), "#ffdfac");
    }
    c.fillStyle = shade;
    c.fillRect(0, 0, 1600, 900);
    c.restore();
  };
}
