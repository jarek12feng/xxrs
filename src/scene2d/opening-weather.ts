import type Phaser from "phaser";
import { shrineGateCenter } from "./shrine-props";

// One graphics layer and the stage clock. Phases are deterministic and
// independent of the simulation seed, including when a scene is revisited.
export function openingWeather(width: number, height: number, u: number) {
  const gate = shrineGateCenter(width, height);
  return function draw(g: Phaser.GameObjects.Graphics, scene: string | undefined, time: number, rescued: boolean) {
    switch (scene) {
      case "invitation":
      case "ferry":
        for (let i = 0; i < 7; i++) {
          const t = (time / 1850 + i * .38) % 1;
          const x = width * (.035 + (i * .127) % .24);
          const y = height * (.58 + (i * .093) % .17);
          g.lineStyle(Math.max(1,u), 0xcaf1e9, .42 * (1-t));
          g.strokeEllipse(x, y, (6 + 56*t)*u, (2 + 10*t)*u);
        }
        break;
      case "apothecary": {
        const glow = .14 + Math.sin(time / 224) * .025 + Math.sin(time / 91) * .018;
        g.fillStyle(0xffac46, glow).fillEllipse(width*.17, height*.52, 76*u, 35*u);
        for (let i=0; i<8; i++) {
          const t = (time / (2800 + 170*i) + i*.39) % 1;
          g.fillStyle(0xffcf79, .64 * Math.sin(t*Math.PI)).fillCircle(
            width*.17 + Math.sin(i + t*6)*17*u, height*.52 - t*99*u, (1+i%3*.5)*u);
        }
        break;
      }
      case "forest":
        for (let i=0; i<10; i++) {
          const t = (time / (6200 + i*173) + i*.41) % 1;
          const x = width*((.09 + i*.31 + .18*t)%1) + 44*u*Math.sin(t*9+i);
          const y = height*(t*.84 + .05) + 11*u*Math.sin(t*14);
          const angle = i + t*11;
          g.lineStyle(2*u, i%2 ? 0xdee5a2 : 0xb6d394, .72*Math.sin(t*Math.PI));
          g.lineBetween(x, y, x+Math.cos(angle)*12*u, y+Math.sin(angle)*6*u);
        }
        break;
      case "shrine":
        for (let i=0; i<16; i++) {
          const t = (time / (rescued ? 4400 : 2300) + i*.39) % 1;
          const angle = i*2.4 + (rescued ? .22 : 1.3)*t;
          const radius = (rescued ? 55+40*t : 145-60*t)*u;
          g.fillStyle(rescued ? 0xffdc88 : 0x88f4e0, .82*Math.sin(t*Math.PI));
          g.fillCircle(gate.x + radius*Math.cos(angle),
            gate.y + radius*Math.sin(angle) - (rescued ? 100*t*u : 0), (1.6 + i%3*.5)*u);
        }
    }
  };
}
