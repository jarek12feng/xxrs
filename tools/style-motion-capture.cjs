// Electron tools/style-duel-audit.cjs 5293 --motion. Use an isolated profile and a local Vite server.
// Keep the actual paint timing and mix only the new technique samples at their observed request times.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const cues = {
  blade: ["blade-pass", "blade-ring"], spring: ["spring-return"], breath: ["breath-draw", "breath-cut"],
};

function observe() {
  performance.clearResourceTimings();
  document.dispatchEvent(new PointerEvent("pointerdown"));
  window.marks = {};
  const watch = new MutationObserver(() => {
    const field = document.querySelector(".combat-field");
    if (!field) return;
    const {art, phase} = field.dataset;
    const recovery = field.querySelector(".combat-healing")?.textContent;
    const main = art === "swordRush" ? "blade" : art === "qiWave" ? "breath" : recovery ? "spring" : null;
    if (!main || window.marks[phase]) return;
    window.marks[phase] = {
      time: Date.now(), main, recovery,
      damage: field.querySelector(".combat-player .combat-loss")?.textContent,
      aura: field.querySelector("[data-aura]")?.dataset.aura,
      hit: field.querySelector("[data-technique-hit]")?.dataset.techniqueHit,
    };
  });
  watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["data-phase"]});
}

module.exports.record = async ({ main, v, out, run, wait, click, until }) => {
  await run("("+observe.toString()+")()");
  await wait(400);
  const frames = [];
  function paint(_, __, frame) {
    const time = Date.now();
    if ((frames.at(-1)?.time ?? 0) + 24 <= time && frames.length < 550)
      frames.push({time, jpeg:frame.toJPEG(93)});
  }
  v.on("paint", paint);
  try {
    v.invalidate();
    await wait(240);
    await click("开始斗法");
    await until('!!document.querySelector(".battle-contribution,.duel-plan .warning")');
  } finally { v.removeListener("paint", paint); }
  const {marks, audio} = await run(`({
    marks:window.marks,
    audio:performance.getEntriesByType("resource").filter(r=>r.name.includes("/audio/combat-styles-v1/"))
      .map(r=>({cue:r.name.split("/").pop().split(".")[0],time:performance.timeOrigin+r.startTime}))
  })`);
  console.log(main, marks, audio, frames.length);
  const impact = marks.impact;
  if (impact?.main !== main || !frames.length) throw Error("Missing impact");
  if (main === "spring" && (impact.recovery !== "回气 +5" || impact.aura !== "spring" || impact.damage !== "−5"))
    throw Error("Missing recovery");
  if (main === "breath" && (marks.approach?.aura !== "breath" || impact.hit !== "qiWave")) throw Error("Missing breath");
  if (main === "blade" && impact.hit !== "swordRush") throw Error("Missing blades");
  const sounds = cues[main].map(cue => audio.find(a => a.cue === cue));
  if (sounds.some(s => !s)) {
    console.error(await run('performance.getEntriesByType("resource").map(r=>r.name).filter(n=>n.includes("/audio/"))'));
    throw Error("Missing technique playback");
  }
  const phases = main === "spring" ? [impact] : [main === "blade" ? marks.strike : marks.approach, impact];
  if (sounds.some((s,i) => Math.abs(s.time-phases[i].time)>90)) throw Error("Sound out of phase");
  const start = (marks.approach?.time ?? impact.time-420)-245;
  const end = impact.time+650;
  const clip = [];
  let source = 0;
  for (let t = start; t < end; t += 1000/30) {
    while (frames[source+1]?.time <= t) source++;
    clip.push(frames[source].jpeg);
  }
  const still = frames.find(f=>f.time >= impact.time+170);
  if (!still || still.time-impact.time > 295) throw Error("No frame near contact");
  fs.writeFileSync(path.join(out,main+".jpg"),still.jpeg);
  return {clip,sounds:sounds.map(s=>({...s,time:s.time-start}))};
};

module.exports.encode = (clips, out) => {
  const frames=[], inputs=[], mix=[], channels=[];
  for (const {clip,sounds} of clips) {
    for (const sound of sounds) {
      const delay = Math.round(frames.length*1000/30 + sound.time);
      const id = channels.length+1;
      inputs.push("-i", "public/audio/combat-styles-v1/"+sound.cue+".ogg");
      mix.push("["+id+":a]adelay="+delay+":all=1[a"+id+"]");
      channels.push("[a"+id+"]");
    }
    frames.push(...clip);
  }
  mix.push(channels.join("")+"amix=inputs="+channels.length+":normalize=0,apad[fx]");
  const encode = spawnSync(process.env.FFMPEG || require("ffmpeg-static"), [
    "-loglevel","error","-y","-f","mjpeg","-framerate","30","-i","pipe:0",...inputs,
    "-filter_complex",mix.join(";"),"-map","0:v","-map","[fx]","-shortest","-c:a","aac",
    "-c:v","libx264","-threads","2","-crf","17","-preset","veryfast","-pix_fmt","yuv420p",
    "-movflags","+faststart",path.join(out,"styles.mp4"),
  ], {input:Buffer.concat(frames),windowsHide:true});
  if (encode.status!==0) throw encode.error ?? Error(encode.stderr.toString());
};
