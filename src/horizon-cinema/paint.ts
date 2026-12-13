import { crossing } from "./crossing";
import { awakening } from "./awakening";
import { layer } from "./layers";

export async function prepareHorizon(
  canvas: HTMLCanvasElement,
  kind: "cloudWall" | "nascent",
  gender: "male" | "female",
  bySteps = false,
): Promise<(seconds: number) => void> {
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) throw new Error("无法绘制山河");
  const [cloud, wall] = await Promise.all([layer("cloud"), layer("wall")]);
  const render =
    kind === "cloudWall"
      ? await crossing(c, cloud, wall, gender, bySteps)
      : await awakening(c, cloud, wall, gender);
  const shade = c.createRadialGradient(800, 440, 370, 800, 440, 950);
  shade.addColorStop(0, "#00132300");
  shade.addColorStop(1, "#00132372");
  return (seconds) => {
    c.save();
    render(Math.max(0, Math.min(seconds, kind === "cloudWall" ? 15 : 25)));
    c.fillStyle = shade;
    c.fillRect(0, 0, 1600, 900);
    c.restore();
  };
}
