<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from "vue";
import type { State } from "../world";
import { page } from "../high-realms/page";
import { recommendation } from "../high-realms/last-ferry";
const props = defineProps<{game:State; actions:readonly {id:string}[]; locked:boolean}>();
const emit = defineEmits<{take:[id:string]}>();
const answer = computed(()=>props.game.high?.homeward?.child);
const lines = computed(()=>answer.value==="writeBack" ? recommendation(page(props.game)).lines :
  answer.value==="leaveSpace" ? ["第"+props.game.month+"月","初上听松"] : []);
const ink = computed(()=>Array.from(props.game.name).slice(-2).join(""));
const surface = ref<HTMLElement>();
const picked = ref(false), stamped = ref(false), missed = ref(false);
const finger = ref<{x:number;y:number;ox:number;oy:number;id:number;top:number}>();
let timer: ReturnType<typeof setTimeout> | undefined;
function cancel(){
  if(timer!==undefined) clearTimeout(timer);
  finger.value=undefined;
  picked.value=false;
  stamped.value=false;
  missed.value=false;
}
watch(()=>props.locked, value=>{if(value)cancel()});
onBeforeUnmount(cancel);
function press(){
  if(props.locked || stamped.value) return;
  picked.value=true;
  stamped.value=true;
  missed.value=false;
  timer=setTimeout(()=>{
    if(!props.locked && props.actions[0]?.id==="sign") emit("take","sign");
  },550);
}
function choose(){
  if(picked.value) press();
  else picked.value=true;
}
function down(e:PointerEvent){
  if(props.locked || stamped.value || e.button!==0 || !e.isPrimary) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  finger.value={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,id:e.pointerId,top:surface.value!.parentElement!.getBoundingClientRect().top};
}
function move(e:PointerEvent){
  if(finger.value?.id!==e.pointerId) return;
  finger.value.x=e.clientX;
  finger.value.y=e.clientY;
}
function release(e:PointerEvent){
  const f=finger.value;
  if(!f || f.id!==e.pointerId) return;
  finger.value=undefined;
  if(Math.hypot(e.clientX-f.ox,e.clientY-f.oy)<9) return choose();
  const r=surface.value!.getBoundingClientRect();
  if(e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom) press();
  else {picked.value=false;missed.value=true}
}
</script>

<template>
  <section class="imprint" aria-label="听松渡落印" @keydown.esc.stop="cancel">
    <div class="letter" ref="surface" @click="picked && !finger && press()">
      <strong>引荐帖</strong>
      <span class="answer" v-for="(line,i) in lines" :key="i" :style="{right: (40+i*12)+'%'}">{{line}}</span>
      <span class="name">{{ game.name }}</span>
      <span class="mark" :class="{red:stamped}">{{ ink }}</span>
    </div>
    <button type="button" class="stone" :class="{picked,stamped,dragging:!!finger}" data-imprint
      :style="finger ? {left:finger.x+'px',top:(finger.y-finger.top)+'px'} : {}" :disabled="locked || stamped"
      :aria-pressed="picked" :aria-label="picked?'按下名印':'取起名印'"
      @pointerdown.prevent="down" @pointermove="move" @pointerup="release"
      @pointercancel="finger=undefined" @lostpointercapture="finger=undefined"
      @keydown.enter.prevent.stop="!$event.repeat && choose()" @keydown.space.prevent.stop="!$event.repeat && choose()"
      @click.prevent="!$event.detail && choose()">
      <img src="/art/memory-cinema/name-seal.webp" alt="" draggable="false">
    </button>
    <div class="guide" aria-live="polite">
      {{stamped?"印落":picked?"再按一下，落印":missed?"把名印移到帖上再松手":"拖动名印，落在帖上"}}
      <small v-if="!stamped">{{picked?"回车落印 · Esc 收回":"也可点印或按回车取印"}}</small>
    </div>
  </section>
</template>

<style scoped>
.imprint{position:absolute;inset:0;isolation:isolate;z-index:6;background:linear-gradient(#06182291,transparent 30%),url(/art/memory-cinema/last-letter.webp) center/100% 100%;container-type:size;user-select:none}
.letter{position:absolute;inset:23% 33% 6%;font:4.3cqh/1.35 KaiTi,STKaiti,serif;letter-spacing:.16em;color:#34231b;text-shadow:none}
.letter>*{position:absolute;writing-mode:vertical-rl}
.letter strong{right:19%;top:10%;font-size:1.55em;letter-spacing:.25em}
.answer{top:14%;font-size:.83em;text-orientation:upright;max-height:74%;color:#4a3829}
.name{left:20%;bottom:34%;max-height:50%;overflow:hidden;font-size:.82em}
.mark{bottom:13%;left:20%;background:#ab291b;opacity:.16;font-size:.9em;color:#fff0c9;letter-spacing:.12em;padding:.2em .06em;font-weight:bold}
.mark.red{animation:ink .4s ease forwards}
.imprint .stone{position:absolute;left:81%;top:41%;transform:translate(-50%,-50%);width:13%;height:19%;padding:0;border:none;background:none;cursor:grab;touch-action:none}
.stone img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 8px 8px #0d0604ac)}
.imprint .stone:is(:hover,:focus-visible){outline:none;background:none;filter:drop-shadow(0 1px 10px #ffda87)}
.imprint .stone.picked{left:40%;top:65%;cursor:pointer}
.imprint .stone.dragging{position:absolute;cursor:grabbing;pointer-events:none}
.imprint .stone.stamped{animation:stamp .54s ease both}
.guide{position:absolute;top:75%;left:80%;transform:translateX(-50%);text-align:center;color:#ffe6b0;background:#081a20db;padding:.4em 1em;border-radius:4px}
.guide small{display:block;color:#e7e7d9}
@keyframes stamp{0%{translate:0 -4%}28%,50%{translate:0 16%}100%{translate:0 -27%;opacity:0}}
@keyframes ink{0%,35%{opacity:.16}100%{opacity:.92}}
@media(prefers-reduced-motion:reduce){.imprint .stone.stamped{animation:none;opacity:0}}
</style>
