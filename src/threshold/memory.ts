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
    case "blade":
      return "items/spirit-lantern";
    default:
      return "items/" + memory.art;
  }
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
    person(
      c,
      item,
      figure ? -147 : 0,
      128 + 9 * Math.sin(t * 2),
      figure ? 203 : 285,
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
    light(c, 800, 474, 470, 0.55 + beat(t, 1.48, 0.18) * 0.45);
    ring(c, 800, 474, 222 * (1 - u) + 32, "#ffdf93", 1 - u, 1, t * 0.35);
    if (!m.cut)
      person(c, item, 800, 474 + 150 * (1 - u), 300 * (1 - u), false, 1 - u);
    else {
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(800 + sign * u * 257, 474 + sign * u * 165);
        c.rotate(sign * u * 0.56);
        c.beginPath();
        c.moveTo(-218, 184);
        c.lineTo(218, -184);
        c.lineTo(218 * sign, 218 * sign);
        c.closePath();
        c.clip();
        person(c, item, 0, 150, 300, false, 1 - u);
        c.restore();
      }
      const flash = beat(t, 1.47, 0.12);
      stroke(
        c,
        "#ffefa8",
        flash * 15 + 0.01,
        [
          [200, 980],
          [1400, -32],
        ],
        24,
      );
    }
    dust(c, t * 2.1, "#e9a74c", 88);
    if (t > 2.26 && t < 2.61) arc(c, t, 720, 0, 800, 474, "#ccefff", 4);
    ink(c, m.memory.name, 807, 1 - u);
  };
}
