import type { LineageForm } from "../golden-core/lineage";
import type { serviceSite } from "../qi-cultivation/sect-service";

export interface FieldState {
  site: "vein" | "tide" | "bind" | typeof serviceSite[keyof typeof serviceSite];
  phase: number;
  serial?: number;
  progress?: number;
  form?: LineageForm;
}
type Point = [number, number];
const tint = { vein:"#83ffd7", tide:"#ffbd48", bind:"#a792ff", ward:"#ffc454", stove:"#ffa249", tablet:"#ffcd77" };
const stations: Record<"ward"|"stove"|"tablet",Point[]> = {
  ward: [[450,288],[962,177],[736,167]],
  stove: [[802,468],[788,233],[986,125]],
  tablet: [[640,228],[802,246],[956,185]],
};
const {sin,cos,PI} = Math;
const unit = (n:number) => n - Math.floor(n);

// Fixed particle paths in the artwork's coordinates. A repaint cannot touch simulation time or RNG.
export function drawField(c: CanvasRenderingContext2D, field: FieldState, t: number, turn: boolean) {
  const {site,phase} = field;
  const color = tint[site];
  c.clearRect(0,0,1280,720);
  c.globalCompositeOperation = "lighter";
  function light(x:number, y:number, size:number, strength:number, ink=color) {
    const glow = c.createRadialGradient(x,y,0,x,y,size);
    glow.addColorStop(0,"#fffbe6");
    glow.addColorStop(.16,ink);
    glow.addColorStop(1,ink+"00");
    c.fillStyle = glow;
    c.globalAlpha = strength;
    c.fillRect(x-size,y-size,2*size,2*size);
  }
  function trail(from:Point, to:Point, bend:number, reach:number, strength:number) {
    const [x,y]=from, dx=to[0]-x, dy=to[1]-y;
    for(let strand=0;strand<9;strand++) {
      c.beginPath();
      const angle=strand*2.4+t*4;
      for(let i=0;i<=58;i++) {
        const u=reach*i/58, width=sin(PI*u);
        c.lineTo(x+dx*u+width*11*sin(angle+8*u), y+dy*u+width*(bend+22*cos(angle+6*u)+9*sin(angle-12*u)));
      }
      c.lineWidth=strand ? 1 : 3;
      c.strokeStyle=strand===1?"#fffde2":color;
      c.globalAlpha=strength*(strand ? .4 : .64);
      c.stroke();
    }
    light(...from,68,strength*.65);
    light(...from,13,strength);
    light(x+dx*reach,y+dy*reach+bend*sin(PI*reach),54,strength*.72);
  }
  function speck(x:number,y:number,r:number,alpha:number,ink="#fffdea"){
    c.fillStyle=ink;
    c.globalAlpha=alpha;
    c.beginPath();
    c.arc(x,y,r,0,2*PI);
    c.fill();
  }

  if(site==="ward" || site==="stove" || site==="tablet") {
    const [x,y]=stations[site][phase]!;
    const pulse=.51+.13*sin(t*4);
    const hue=site==="stove" && phase!==1 ? "#92dbff" : color;
    light(x,y,85,pulse,hue);
    if(turn && t<1 && field.serial) {
      const target=stations[site][(phase+2)%3]!;
      trail([450,452],target,-55,Math.min(1,t*2.7),sin(PI*t));
    }
    for(let i=1;i<=42;i++) {
      const p=unit(i*.43+t*.45);
      if(site==="tablet") {
        const r=38+(i%4)*30, a=2*PI*p+i;
        speck(800+cos(a)*r,240+sin(a)*r,1+i%3,.6);
      } else if(site==="stove" && phase===2) {
        light(x+p*78+6*sin(i),y-85*p,12+19*p,.1*(1-p),"#e9f8ff");
      } else speck(x+sin(i*8+p)*53,y+32-p*98,i%3+.4,sin(PI*p),hue);
    }
    if(site==="ward") {
      light(730,175,119,pulse);
      for(let i=0;i<120;i++){
        const x=unit(i*.78-t*.22)*1280, y=unit(i*.519+t*.78)*720;
        c.strokeStyle="#c3e9ff";c.lineWidth=.9;c.globalAlpha=.24;
        c.beginPath();c.moveTo(x,y);c.lineTo(x-5,y+18);c.stroke();
      }
    }
    return;
  }

  const cast = phase===1;
  const hand:Point=[380,375];
  const reach=Math.min(1,.06+1.66*t);
  if(site==="vein") {
    if(cast) trail(hand,[588,366],-47,reach,.88);
    for(let i=1;i<110;i++){
      const p=unit(i*.613+t*(1.15+unit(i*.3)));
      speck(606+105*p+20*sin(i),350+87*p*p+8*cos(i),1.6*unit(i*.4)+.3,.65*sin(PI*p));
    }
    light(629,429,98,phase ? .51 : .13);
    if(phase===2)light(935,376,82,.45);
  } else if(site==="tide") {
    if(cast) {
      trail(hand,[870,175],-80,reach,.93);
      if(reach===1) trail([870,175],[1240,114],22,Math.min(1,(t-.56)*3),.68);
      light(...hand,106,.39,field.form==="spring"?"#74ffb1":field.form==="breath"?"#6aeaff":"#fff0be");
    }
    // Wind tears spray off the crest, gravity returns it to the wave face.
    for(let i=1;i<226;i++) {
      const p=unit(.321*i+t*(.73+unit(.617*i))), offset=unit(.381966*i);
      const x=543+355*offset-82*p, y=277-311*offset-149*p+222*p*p+31*cos(i);
      speck(x,y,.6+unit(i*.77)*1.8,sin(PI*p)*.81,"#e9fbff");
    }
    for(let i=1;i<88;i++) {
      const u=unit(i*.327+t*.42);
      speck(1104+101*u+9*sin(i),461-85*u+92*u*u+7*cos(i),.55+i%2,.8*sin(PI*u));
    }
    if(phase===2)for(const [x,y] of [[592,390],[682,403],[875,420]] as const)
      light(x,y,24,.52+.19*sin(t*4+x));
  } else {
    if(cast) trail(hand,[908,315],-76,reach,.91);
    for(let i=1;i<=108;i++){
      const p=unit(i*.573+t*.26), side=i%2?1:-1;
      speck(1032-237*p+side*(56+19*cos(i)+12*sin(t*3+i)),48+p*495,.7+i%3,.73*sin(PI*p));
    }
    if(phase) {
      for(let i=-2;i<=2;i++){
        const y=316+i*72;
        trail([792-i*40,y+26],[988-i*40,y-23],16*sin(t+i),cast?reach:1,phase===2?.49:.28);
      }
      light(908,315,155,.34+.12*sin(t*4));
    }
  }
}
