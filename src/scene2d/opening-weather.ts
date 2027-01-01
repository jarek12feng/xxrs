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
        if(rescued) break;
        // Stone dust falls from the broken lintel, never draws a target on a person.
        for(let i=0;i<19;i++){
          const t=(time/(1350+95*(i%6))+i*.391)%1;
          const x=gate.x+((i*43%177)-85+Math.sin(i+t*4)*4)*u;
          const y=gate.y+(15+120*t*t)*u;
          const size=(i%5===0?3:1.35)*u;
          g.fillStyle(i%5===0?0x655039:0xeacb9c, .72*Math.sin(t*Math.PI));
          g.fillTriangle(x-size,y,x+size,y-size,x+size*.3,y+size);
        }
    }
  };
}
