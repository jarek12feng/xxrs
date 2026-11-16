// A normal-save copy advanced with commands; no writes to the player's storage.
import { createApp, h, shallowRef, watch } from "vue";
import { dispatch, migrateSave } from "../src/core";
import { createSoundscape } from "../src/audio";
import { createFileEffects } from "../src/file-effects";
import { actionSound } from "../src/action-sound";
import {createMusicPlayer} from "../src/local-music";
import {gameAudioScene} from "../src/audio-scene";
import { afterAudio } from "../src/nascent-soul/after-audio";
import type { Intent } from "../src/core";
import type { SoundCue } from "../src/sound-cues";
import NascentPanel from "../src/nascent-soul/NascentPanel.vue";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
let game = migrateSave(
  await fetch(
    "/docs/golden-mid-to-nascent-20261116/normal-save-month3520.json",
  ).then((r) => r.json()),
);
game = dispatch(game, {
  type: "nascentSoul",
  action: { kind: "emerge" },
  id: "after-review-emerge",
});
game = dispatch(game, {
  type: "advance",
  activity: "work",
  months: 2,
  id: "after-review-work",
});
const state = shallowRef(game),
  lastCue = shallowRef("尚未播放"),
  enabled = shallowRef(false);
const audioProof = shallowRef("等待播放"), playbackLog=shallowRef<string[]>([]), peakVoices=shallowRef(0);
const playing=new Set<HTMLAudioElement>();
const inScene=shallowRef(true), mixStatus=shallowRef(''), loopVoices=new Map<HTMLAudioElement,string>();
const loopFactory=(layer:string)=>(url:string)=>{
 const audio=new Audio(url);loopVoices.set(audio,layer);
 audio.addEventListener('emptied',()=>{if(!audio.getAttribute('src'))loopVoices.delete(audio);});
 return audio;
};
const music=createMusicPlayer(loopFactory('音乐'));
const mixTimer=setInterval(()=>{mixStatus.value='交互声 '+[...playing].filter(a=>!a.paused&&!a.muted&&a.volume>0).length+' | '+([...loopVoices].map(([a,layer])=>`${layer} ${a.src.split('/').at(-1)} ${a.paused?'暂停':'播放'} ${a.volume.toFixed(3)}`).join(' | ') || '背景轨已清空');},200);


const sound = createSoundscape(
  undefined,
  createFileEffects((url) => {
    const audio = new Audio(url), requested=performance.now();
    audio.addEventListener("playing", () => {
      audioProof.value = "文件已开始播放 " + url.split("/").at(-1);
      playing.add(audio);
      const count=[...playing].filter(a=>!a.paused&&!a.muted&&a.volume>0).length;
      peakVoices.value=Math.max(peakVoices.value,count);
      const pose=document.querySelector('.occasion-hero [role="img"]')?.getAttribute('aria-label') || document.querySelector<HTMLImageElement>('.occasion-hero img')?.alt || document.querySelector<HTMLImageElement>('.after-hero')?.alt || '站姿';
      playbackLog.value=[...playbackLog.value, `${url.split('/').at(-1)} 音量 ${audio.volume.toFixed(3)} 起播 ${(performance.now()-requested).toFixed(0)}ms / ${pose} / 同时 ${count}`].slice(-8);
    });
    audio.addEventListener("pause",()=>playing.delete(audio));
    audio.addEventListener("ended",()=>playing.delete(audio));
    audio.addEventListener("error", () => {
      audioProof.value = "文件播放失败 " + url;
    });
    return audio;
  }),
  loopFactory('环境'),
);
watch(()=>[state.value,inScene.value] as const,()=>{
 if(!inScene.value)sound.stopChannel('nascent-after');
 const mix=gameAudioScene(state.value,'','山居',inScene.value?'nascent':undefined);
 music.scene(mix.music);sound.scene('moon',mix.ambient);
},{immediate:true});
const conversation=(active:boolean)=>{music.duck(active);sound.duck(active);};
let serial = 0;
const cue = (value: SoundCue) => {
  lastCue.value = value;
  sound.cue(value, afterAudio(value));
};
createApp({
  render: () =>
    h("main", [
      h(
        "aside",
        {
          style:
            "position:fixed;right:10px;bottom:4px;z-index:150;background:#14251e;color:#fff;padding:6px;font-size:12px",
        },
        [
          "隔离复验 · 不写正式存档 · 月份 " +
            state.value.month +
            " · 最近音效 " +
            lastCue.value +
            " · " +
            audioProof.value +
            " ",
          h(
            "button",
            {
              onClick: async () => {
                enabled.value = !enabled.value;
                sound.settings({
                  enabled: enabled.value,
                  ambience: 0.25,
                  effects: 0.35,
                });
                music.settings(enabled.value,.45);
                if (enabled.value) {music.unlock();await sound.unlock();}
              },
            },
            enabled.value ? "静音" : "开启复验音效",
          ),
        ],
      ),
      h('details',{style:'position:fixed;left:4px;bottom:4px;z-index:160;background:#10241f;color:white;font-size:11px'},[h('summary','播放记录 · 最大同时音效 '+peakVoices.value),h('pre',mixStatus.value+'\n'+playbackLog.value.join('\n'))]),
      h('button',{style:'position:fixed;top:0;right:0;z-index:160',onClick:()=>inScene.value=!inScene.value},inScene.value?'离开场景复验':'返回场景复验'),
      inScene.value ? h(NascentPanel, {
        onConversation:conversation,
        game: state.value,
        busy: false,
        onSound: cue,
        onStopSound: (value: SoundCue) => sound.stopCue(value),
        onAct: (intent: Intent) => {
          const before = state.value;
          state.value = dispatch(before, {
            ...intent,
            id: "after-review-" + ++serial,
          });
          const effect = actionSound(before, state.value, intent);
          if (effect) cue(effect);
        },
      }) : h('p','洞府背景混音复验 · 游戏进度不变'),
    ]),
}).mount("#app");
window.addEventListener("pagehide", () => {clearInterval(mixTimer);sound.dispose();music.dispose();}, { once: true });
document.addEventListener("visibilitychange", () =>
  {sound.hidden(document.hidden);music.hidden(document.hidden);},
);
