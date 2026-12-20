// Offline stereo masters for the first landing. Run from the repo root with
// FFMPEG pointing to a build with libvorbis. No runtime audio synthesis.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const rate = 44100, tau = Math.PI * 2;
const output = "public/audio/herb-ferry-v1";
mkdirSync(output, {recursive:true});
const ramp = x => .5 - .5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
const hz = n => 440 * 2 ** ((n - 69) / 12);
let seed = 7611;
const noise = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1);

function master(seconds) {
  const length = Math.round(seconds * rate), mix = new Float32Array(length * 2);
  // Wrap phrase tails across the loop boundary, including the river reflections.
  function add(at, duration, pan, sample) {
    const start = Math.round(at * rate);
    for (let i = 0; i < Math.round(duration * rate); ++i) {
      const t = i / rate, k = 2 * ((start + i) % length);
      const p = typeof pan === "function" ? pan(t) : pan;
      const value = sample(t);
      mix[k] += value * Math.sqrt(1 - p);
      mix[k + 1] += value * Math.sqrt(1 + p);
    }
  }
  function write(name, db, space = 0) {
    if (process.argv.includes("--sword-only") && name !== "sword-passing") return;
    if (space) {
      const dry = mix.slice();
      for (const [delay, level] of [[.041,.32],[.074,.27],[.136,.23],[.257,.18],[.386,.14],[.528,.11],[.717,.087],[.92,.059],[1.32,.04]]) {
        const frames = Math.round(delay * rate);
        const end = name === "sword-passing" ? mix.length - 2 * frames : mix.length;
        for (let i = 0; i < end; i++)
          mix[(i + 2*frames) % mix.length] += space * level * dry[i ^ (frames & 1)];
      }
    }
    let power = 0, peak = 0;
    for (const x of mix) { power += x*x; peak = Math.max(peak, Math.abs(x)); }
    const gain = Math.min(.76 / peak, 10 ** (db / 20) / Math.sqrt(power / mix.length));
    for (let i = 0; i < mix.length; i++) mix[i] *= gain;
    const result = spawnSync(process.env.FFMPEG || "ffmpeg", [
      "-loglevel", "error", "-y", "-f", "f32le", "-ar", String(rate), "-ac", "2", "-i", "-",
      "-c:a", "libvorbis", "-q:a", "4", output + "/" + name + ".ogg",
    ], {input:Buffer.from(mix.buffer)});
    if (result.status !== 0) throw result.error || Error(result.stderr.toString());
  }
  return {add,write};
}

// D pentatonic, 16 bars at 64 bpm. The opening two bars leave the near
// field clear. The wind voice enters as the second group of columns appears.
const music = master(60), beat = 60/64;
function silk(at, key, level, harmonic = false) {
  const seconds = harmonic ? 3.1 : 4.8, f = hz(key);
  let phase = 0;
  music.add(at * beat, seconds, harmonic ? .23 : -.22, t => {
    const bend = harmonic ? 0 : .003*Math.exp(-18*t) + .002*ramp(t-.25)*Math.sin(t*26);
    phase += tau*f*(1 + bend)/rate;
    const body = Math.sin(phase) + .28*Math.sin(2.001*phase)*Math.exp(-1.75*t)
      + .19*Math.sin(3.006*phase)*Math.exp(-2.9*t) + .13*Math.sin(4.012*phase)*Math.exp(-5*t);
    return level*ramp(t/.006)*ramp((seconds-t)/.38)*Math.exp(-1.19*t)*
      (body + .08*noise()*Math.exp(-125*t) + .21*Math.sin(phase*1.0026));
  });
}
for (const [i, root] of [50,45,47,43,50,47,43,45,47,43,50,45,43,47,45,50].entries()) {
  const at = i * 4;
  silk(at+.16, root, .63);
  silk(at+(i%2 ? 1.64 : .95), root === 47 ? 54 : root+7, .35);
  const f = hz(root-12);
  music.add(at*beat, 5.6, -.04, t => .16*ramp(t/1.4)*ramp((5.6-t)/1.8)*
    (Math.sin(tau*f*t)+.52*Math.sin(tau*2.002*f*t)+.19*Math.sin(tau*3*f*t)));
}
for (const [at,key,v] of [
  [1.7,62,.42],[2.78,64,.24],[3.38,69,.31],[5.57,64,.34],[6,62,.41],
  [10.4,59,.27],[13.7,62,.33],[15.2,57,.26],[16.94,62,.4],[18.48,66,.29],
  [19.2,69,.24],[21.73,71,.32],[22.9,69,.27],[24.9,64,.25],[25.54,62,.34],
  [29.85,57,.22],[31.55,64,.27],[32.91,66,.29],[35.5,62,.23],
  [38,59,.29],[38.72,62,.36],[39.39,69,.27],[41.75,74,.25],[43.34,71,.21],
  [45.7,69,.28],[47.5,64,.26],[50.47,62,.29],[53.1,59,.22],[55.55,57,.21],
  [57.9,64,.29],[58.84,62,.28],[61.74,57,.25],[62.55,62,.21],
]) silk(at,key,v,true);
for (const [at,key,duration,slide = 0] of [
  [7.55,69,2.16,-1],[9.64,71,.71],[10.35,69,1.38],[11.67,66,1.1],
  [12.76,64,.82],[13.56,62,2.34,-.35],[21.3,59,1.72],[23,62,1.41],
  [24.39,64,2.9,-1.7],[27.93,66,.79],[28.7,64,1.1],[29.8,62,1.59],
  [32.4,66,1.67],[34.05,69,.93],[34.97,71,1.86,-1],[36.8,69,1.28],
  [40.36,74,2.84,-1.85],[43.13,71,.61],[43.71,69,1.88],[45.56,66,1.66],
  [48.18,64,2.33],[50.45,62,1.23],[51.65,59,1.94],[55.9,57,1.28],
  [57.15,64,1.2,-.65],[58.33,62,3.24],
]) {
  let phase=0, air=0;
  const len=duration*beat, f=hz(key);
  music.add(at*beat,len,.16,t=>{
    air += .21*(noise()-air);
    const pitch=slide*Math.exp(-14*t)+.069*ramp((t-.2)/.5)*Math.sin(t*29)-.1*Math.exp(-13*(len-t));
    phase+=tau*f*2**(pitch/12)/rate;
    return .235*ramp(t/.16)*ramp((len-t)/.29)*(1+.05*Math.sin(23*t))*
      (Math.sin(phase)+.125*Math.sin(2*phase+.2)+.055*Math.sin(3*phase)+.105*air);
  });
}
music.write("herb-ferry",-24,1.16);

// A narrow band of ripples, high patter on the canopy and occasional drops.
function rustle(track, at, len, pan, low, high, envelope) {
  let slow=0,fast=0;
  track.add(at,len,pan,t=>{
    const x=noise();
    fast+=high*(x-fast); slow+=low*(x-slow);
    return (fast-slow)*envelope(t)*ramp(t/.004)*ramp((len-t)/.016);
  });
}
const rain=master(24);
for(const pan of [-.8,.8]) {
  for(let i=0;i<8;i++) rustle(rain,3*i,6,pan,.045,.46,t=>.055*Math.sin(Math.PI*t/6)**2);
  for(let i=0;i<19;i++) rustle(rain,i*24/19,2.5,pan,.011,.054,t=>.36*Math.sin(Math.PI*t/2.5)**2);
}
for(let i=0;i<300;i++){
  const t=12+noise()*12, pan=noise()*.89, pitch=480+noise()*261, amount=.058+.045*noise();
  rain.add(t,.18,pan,s=>amount*ramp(s/.003)*Math.exp(-41*s)*Math.sin(tau*pitch*s*(1+2.8*s)));
}
rain.write("ferry-rain",-31);

for(const wicker of [false,true]) {
  const fx=master(1);
  rustle(fx,0,.69,.02,.062,wicker?.27:.41,t=>.66*Math.sin(Math.PI*t/.69)**2*(1+.35*Math.sin(t*39)));
  for(const at of wicker?[.09,.19,.26,.37,.48]:[.41,.54]){
    const f=wicker?450+noise()*120:134+noise()*24;
    fx.add(at,.36,-.17,t=>.43*ramp(t/.003)*Math.exp(-t*(wicker?52:24))*(Math.sin(tau*f*t)+.31*Math.sin(tau*f*2.4*t)));
  }
  fx.write(wicker?"wet-wicker":"cloth-lift",-26);
}
// Match swordFlight: the bow wave passes on the left, above the listener
// at 2.65s, then recedes into the ridge. Treble falls away before the body.
const sword=master(5.4);
const sweep=t=>{
  const u=Math.max(0,(t-.65)/5);
  return Math.max(-.8,2.15*(-.55+.81*u/(.33+.67*u)));
};
const swell=t=>ramp(t/1.28)*Math.exp(-.98*Math.max(0,t-1.42))*ramp((5.4-t)/.7);
rustle(sword,0,5.4,sweep,.018,.145,t=>.68*swell(t));
rustle(sword,0,5.4,sweep,.18,.67,t=>.105*swell(t)**2+.11*Math.exp(-36*(t-1.16)**2));
for(const f of [587.33,880,1174.66]){
  let phase=0;
  sword.add(0,5.4,sweep,t=>{
    phase+=tau*f*(1+.033*Math.tanh((1.48-t)*2.7))/rate;
    return .019*Math.sin(phase)*swell(t)**(f/1050)*ramp((5.4-t)/.8);
  });
}
sword.write("sword-passing",-27,.54);
const steps=master(5.06);
for(let i=0;i<10;i++) {
  const at=.15+i*.48, pan=.32-.052*i, v=(.28+i*.07)*(i%2?.88:1);
  rustle(steps,at,.22,pan,.007,.075,t=>v*Math.exp(-22*t));
  rustle(steps,at+.04,.2,pan,.08,.52,t=>.135*v*Math.exp(-16*t));
  steps.add(at,.23,pan,t=>.11*v*Math.exp(-23*t)*ramp(t/.005)*Math.sin(tau*(172-135*t)*t));
}
steps.write("quay-steps",-30);
