import type Phaser from "phaser";

type Ink = Phaser.GameObjects.Graphics;
export const breathDuration = 4000;
const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x*x*(3-2*x);
};

// Rain slows as it approaches the sleeve. A suspended bead becomes the
// centre of the spiral, then falls and sends ripples across the wet stones.
export function breathBeat(ms: number) {
  const t = ms / 1000;
  return {
    opacity: ease(t / .55) * (1 - ease((t-3.15)/.85)),
    draw: ease((t-.65)/1.9),
    release: ease((t-2.55)/.7),
    ripple: ease((t-3.17)/.82),
  };
}

function glow(g: Ink, x: number, y: number, size: number, alpha: number) {
  for (let i=6;i>0;i--)
    g.fillStyle(0x70ffe3, alpha*.075).fillCircle(x,y,size*i);
  g.fillStyle(0xfffbd9,alpha).fillCircle(x,y,size*.58);
}

export function drawFirstBreath(back: Ink, front: Ink, ms: number, x: number, feet: number, h: number, facing: number) {
  const {opacity, draw, release, ripple} = breathBeat(ms);
  const t = ms / 1000;
  const u = h/220;
  const y = feet-h*.48;
  const hand = x+facing*h*.13;
  const pull = draw*(1-release);
  glow(back, x, y, 25*u, opacity*.67);
  for(let i=0;i<80;i++){
    const close = i%4 === 0;
    const g = close ? front : back;
    const f = (i*.618 + (.64*t-.84*draw+.55*release)*(close?1.4:1))%1;
    const offset = (i*79%101/100-.5)*2.35;
    const dy = (f-.6)*1.68;
    const dx = offset-dy*.13;
    const repel = Math.max(0,.59-Math.hypot(dx,dy))*pull;
    const px = x+h*(dx+Math.sign(dx)*repel);
    const py = y+h*dy;
    const length = (close?19:10)*u*(1-.86*pull);
    const alpha = opacity*Math.sin(Math.PI*f)*(close?.85:.55);
    g.lineStyle((close?1.9:1.1)*u,0xc9f9fa,alpha).lineBetween(px,py,px-length*.13,py+length);
    if (close) g.fillStyle(0xd4ffff,alpha*pull).fillCircle(px,py,2.1*u);
  }
  for(let k=0;k<3;k++) {
    const p = ease((t-.26*k)/2.2);
    const light = Math.sin(p*Math.PI)*opacity;
    let lastX=x,lastY=y;
    for(let j=0;j<=42;j++) {
      const tail = j/42;
      const phase = p-.34*(1-tail);
      const angle = phase*7.5+k*2.1;
      const r = h*(1-phase)*.82;
      const px = hand+r*Math.cos(angle);
      const py = y+r*(Math.sin(angle)*.38-.23);
      const ink = Math.sin(angle)<0 ? back : front;
      if (j) {
        const a = light*tail;
        ink.lineStyle(9*u,0x70eada,.16*a).lineBetween(lastX,lastY,px,py);
        ink.lineStyle(1.8*u,0xd7fff2,.93*a).lineBetween(lastX,lastY,px,py);
      }
      if (j===42) glow(ink,px,py,4*u,light);
      lastX=px; lastY=py;
    }
  }
  glow(front,hand,y+(feet-y)*release**2,9*u,opacity*draw*(1-ripple));
  for (const r of [ripple,ripple-.24]) {
    if(r>0) front.lineStyle(2*u,0xc2fff2,opacity*(1-r)).strokeEllipse(hand,feet,h*r,h*.16*r);
  }
}
