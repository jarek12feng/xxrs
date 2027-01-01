import type { State } from "../world";
import { layer } from "../horizon-cinema/layers";
import { memoryFigure } from "./echo";
import type { Moment } from "./moment";
import {
  arc,
  beat,
  cover,
  dust,
  ease,
  ink,
  layers,
  light,
  person,
  ring,
  stroke,
  type Context,
} from "./brush";
type Answer = Extract<Moment, { shot: "memory" }>;

function token(memory: Answer["memory"]) {
  switch (memory.id) {
    case "hand":
    case "rope":
      return "treasures/cord";
    case "ore":
      return "oath-cinema/cord";
    case "blade":
      return "items/spirit-lantern";
    default:
      return "items/" + memory.art;
  }
}

// 温蘅的药签垂在火窗外。映入丹中与随后认下、斩去的都是同一扇窗。
function oldImage(
  c: Context,
  memory: Answer["memory"],
  item: HTMLImageElement,
  x: number,
  y: number,
  size: number,
  t: number,
  alpha = 1,
) {
  if (alpha <= 0) return;
  if (memory.id !== "wen") {
    person(c, item, x, y + size / 2, size, false, alpha);
    return;
  }
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.scale(size / 220, size / 220);
  c.beginPath();
  c.arc(0, 0, 100, 0, Math.PI * 2);
  const fire = c.createRadialGradient(
    0, 54, 8, 0, 44, 146 + 10 * Math.sin(t * 9),
  );
  fire.addColorStop(0, "#fff6bf");
  fire.addColorStop(0.5, "#ff9e36");
  fire.addColorStop(1, "#882a14");
  c.fillStyle = fire;
  c.fill();
  c.strokeStyle = "#431e11";
  c.lineWidth = 11;
  c.stroke();
  c.save();
  c.clip();
  c.fillStyle = "#552917";
  for (const p of [-66, -49, 49, 66]) {
    c.fillRect(p - 3, -100, 6, 200);
    c.fillRect(-100, p - 3, 200, 6);
  }
  c.fillRect(-4, -100, 8, 200);
  c.restore();
  person(c, item, 69, 113, 137);
  c.restore();
}

export async function vision(s: State, memory: Answer["memory"]) {
  const actor = memoryFigure(s, memory.id);
  const [figure, item] = await Promise.all([
    actor && layer(actor.src.slice(5, -5)),
    layer(token(memory)),
  ]);
  return (c: Context, t: number) => {
    const appear = ease(t, 1.94, 3.45),
      fall = ease(t, 5.98, 6.72);
    if (!appear || fall >= 1) return;
    c.save();
    c.globalAlpha *= appear * (1 - fall);
    const scale = 0.75 + 0.25 * appear + 0.54 * fall;
    c.translate(800, 450);
    c.scale(scale, scale);
    const g = c.createRadialGradient(0, 0, 100, 0, 0, 465);
    g.addColorStop(0, "#05151feb");
    g.addColorStop(1, "#091c2800");
    c.fillStyle = g;
    c.fillRect(-465, -465, 930, 930);
    ring(c, 0, 0, 334, "#ffd588", 0.68, 1, t * 0.24);
    if (figure) person(c, figure, 78, 263, 560, actor?.mirror);
    const size = figure ? 203 : 285;
    oldImage(
      c,
      memory,
      item,
      figure ? -147 : 0,
      128 + 9 * Math.sin(t * 2) - size / 2,
      size,
      t,
    );
    c.translate(-800, 0);
    ink(c, memory.name, 352, 0.99, 37);
    c.restore();
  };
}
export async function answer(c: Context, m: Answer) {
  const [inner, item] = await layers(
    "nascent-tribulation/inner",
    token(m.memory),
  );
  return (t: number) => {
    const u = ease(t, 1.46, 2.44),
      z = 1 + 0.37 * ease(t, 0, 3);
    cover(c, inner, z, 0.5, 0.78);
    // 随推镜跟住双掌间的丹光。旧影先悬在上方，再收回同一处。
    const x = 800 + 12 * z;
    const core = 702 - 81 * z;
    const y = core - 66 * (1 - u);
    light(c, x, y, 370, 0.55 + beat(t, 1.48, 0.18) * 0.45);
    ring(c, x, y, 150 * (1 - u) + 32, "#ffdf93", 1 - u, 1, t * 0.35);
    if (!m.cut)
      oldImage(c, m.memory, item, x, y, 220 * (1 - u), t, 1 - u);
    else {
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(x + sign * u * 257, y + sign * u * 165);
        c.rotate(sign * u * 0.56);
        c.beginPath();
        c.moveTo(-218, 184);
        c.lineTo(218, -184);
        c.lineTo(218 * sign, 218 * sign);
        c.closePath();
        c.clip();
        oldImage(c, m.memory, item, 0, 0, 220, t, 1 - u);
        c.restore();
      }
      const flash = beat(t, 1.47, 0.12);
      stroke(
        c,
        "#ffefa8",
        flash * 15 + 0.01,
        [
          [x - 530, y + 447],
          [x + 680, y - 574],
        ],
        24,
      );
    }
    dust(c, t * 2.1, "#e9a74c", 88);
    if (t > 2.26 && t < 2.61) arc(c, t, 180, 0, x, core, "#ccefff", 4);
    light(c, x, core, 114, beat(t, 2.36, 0.21));
    ink(c, m.memory.name, 807, 1 - u);
  };
}
