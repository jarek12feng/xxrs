import { light, type Context } from "../horizon-cinema/layers";

// The prologue and the glimpse at the threshold share the deck, seat and eyeline.
// Positions are measured in the original 2172 px boat painting.
export function medicineBoat(
  c: Context,
  boat: HTMLImageElement,
  boy: HTMLImageElement,
  t: number,
  left: number,
  water: number,
  width: number,
  raised: boolean,
) {
  c.save();
  c.translate(left + width / 2, water + Math.sin(t * 2.2) * 3.5);
  c.rotate(Math.sin(t * 1.75) * .006);
  c.scale(width / 2172, width / 2172);
  c.translate(-1086, -619);
  c.drawImage(boat, 0, 0);
  light(c, 894, 210, 178, .5 + .05 * Math.sin(6 * t));
  c.fillStyle = "#1b18169c";
  c.beginPath();
  c.ellipse(1520, 455, 190, 17, 0, 0, 2 * Math.PI);
  c.fill();
  const height = 377 + 1.8 * Math.sin(t * 2.6);
  const span = height * 955 / 823;
  c.drawImage(boy, raised ? 955 : 0, 0, 955, 823, 1520 - span / 2, 461 - height, span, height);
  c.restore();
}
