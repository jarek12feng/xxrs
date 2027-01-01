<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import { orchardYears } from "../high-realms/orchard-years";
import { useTravelAudio } from "../wayfaring/travel-audio";
import PearLetter from "./PearLetter.vue";

const props = defineProps<{game: State; actions:readonly {id:string}[]; locked:boolean}>();
const emit = defineEmits<{take:[id:string]}>();
const years = computed(()=>orchardYears(props.game));
const at = ref(0);
const year = computed(()=>years.value[at.value]!);
const mode = computed(()=>props.actions[0]!.id);
const root = computed(()=>mode.value==="road-orchWood");
const carry = computed(()=>mode.value==="road-orchBook");
const writing = computed(()=>/^road-orch(Paper|Fold|Ink_)/.test(mode.value));
const modern = computed(()=>props.game.high?.homeward?.path?.[0]==="orchWood:garden");
const herb = computed(()=>props.game.high?.homeward?.path?.includes("orchFather:carry"));
const object = computed(()=>herb.value?"白芷":"梨花");
const old = computed(()=>year.value.stage==="grey");
const family = computed(()=>modern.value && year.value.stage==="family");
const book = computed(()=>year.value.stage==="register" || at.value===years.value.length-1);
const canPlace = computed(()=>carry.value && (old.value || book.value || family.value));
const direction = computed(()=>!carry.value ? (at.value ? "回离家那年，接一件旧物" : "点父亲的晒架，或阿禾的花篮") :
  canPlace.value ? "把"+object.value+(old.value?"送到阿禾手里":family.value?"递给树下的一家人":modern.value && at.value===years.value.length-1?"留在谱旁":"压进谱里") : modern.value?"往后拨，看看哪一年还有谁在等你":"往后拨，找白发的阿禾或谱堂");
const scene = computed(()=>year.value.stage);
const audio = useTravelAudio();
let lastCue = -Infinity;
function move(i:number) {
  if (props.locked || root.value) return;
  at.value = Math.min(years.value.length-1,Math.max(0,i));
}
watch(scene,(next,previous)=>{
  const crossed = previous==="grey" || next==="grey" || next==="register";
  if(crossed && performance.now()-lastCue>2400) {
    audio?.cue("water-drop");
    lastCue=performance.now();
  }
});
let wheelTime = 0;
function wheel(e:WheelEvent) {
  if(performance.now()-wheelTime<165 || !e.deltaY) return;
  wheelTime=performance.now();
  move(at.value+Math.sign(e.deltaY));
}
const lane = ref<HTMLDivElement>();
const x = ref(0), y = ref(0);
const dragging = ref(false);
const hint = ref("");
function down(e:PointerEvent) {
  if(props.locked || e.button!==0) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  x.value=e.clientX; y.value=e.clientY; dragging.value=true;
}
function drag(e:PointerEvent) {
  if (!dragging.value || !lane.value) return;
  x.value=e.clientX; y.value=e.clientY;
  const rect=lane.value.getBoundingClientRect();
  if(y.value>=rect.top-45) move(Math.floor((x.value-rect.x)/rect.width*years.value.length));
}
function release(e:PointerEvent) {
  if(!dragging.value) return;
  dragging.value=false;
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-place-pear]");
  if(target && canPlace.value) place();
  else if (!canPlace.value) hint.value="带着它，沿下方的年月往后走。";
  else hint.value=direction.value+"。也可以直接点她的手或书页。";
}
watch(at,()=>{
  hint.value="";
  if (lane.value?.contains(document.activeElement))
    lane.value.querySelector<HTMLElement>('[data-year="'+at.value+'"]')?.focus({preventScroll:true});
},{flush:"post"});
watch(()=>props.locked,locked=>{if(locked) dragging.value=false});
function take(id:string) {
  if(!props.locked) emit("take","road-orch"+id);
}
function place() {
  if(canPlace.value) take(old.value?"Hand":family.value?"Family":"Book");
}
</script>

<template>
  <PearLetter v-if="writing" :game="game" :mode="mode" :locked="locked" @take="emit('take',$event)"/>
  <div v-else class="orchard" @wheel.prevent="wheel"
    @keydown.left.stop.prevent="move(at-1)" @keydown.right.stop.prevent="move(at+1)"
    @keydown.home.stop.prevent="move(0)" @keydown.end.stop.prevent="move(years.length-1)">
    <button v-if="root" class="trunk" data-touch-tree :disabled="locked" @click="take('Wood')">抚上老梨树</button>
    <template v-else>
      <div v-for="(pos,id) in {ferry:'0 0',family:'100% 0',grey:'0 100%',register:'100% 100%'}" :key="id"
        class="yard" :class="{shown:scene===id,near:modern && ((id==='ferry' && carry)||(id==='register' && at===years.length-1))}" :style="{backgroundPosition:pos}" />
      <div v-if="scene==='heirs'" class="yard empty shown" />
      <div class="shade"></div>
      <div class="echo" aria-live="polite">
        <b>{{year.age}}岁 · {{year.name}}</b>
        <span>{{year.words}}</span>
      </div>
      <button v-if="!carry && at===0" class="touch father" data-pear="father" :disabled="locked" @click="take('Father')"><span>接白芷</span></button>
      <button v-if="!carry && at===0" class="touch flower" data-pear="flower" :disabled="locked" @click="take('Flower')"><span>接梨花</span></button>
      <button v-if="canPlace" class="touch" data-place-pear :class="old?'hands':family?'daughter':'folio'" :disabled="locked" @click="place">
        <span>{{old?'递给阿禾':family?'托孩子递给爹':at===years.length-1 && modern?'留在谱旁':'压进旧谱'}}</span>
      </button>
      <button v-if="carry" class="held" :class="{moving:dragging}" data-held-pear :disabled="locked" :aria-label="'手中的'+object"
        @pointerdown.prevent="down" @pointermove="drag" @pointerup="release" @pointercancel="dragging=false"
        @keydown.enter.prevent.stop="place" @keydown.space.prevent.stop="place"
        :style="dragging?{left:x+'px',top:y+'px'}:{}">
        <img draggable="false" :src="herb?'/art/items/herbs.webp':'/art/memory-cinema/spray.webp'" alt="">
        <span v-if="!dragging">{{object}}</span>
      </button>
      <div class="prompt">{{hint || direction}}　<small>滚轮 · 方向键 · 拖过年月</small></div>
      <div class="years" ref="lane" role="group" aria-label="梨树年轮">
        <button v-for="(y,i) in years" :key="i" :data-year="i" :aria-pressed="at===i" :disabled="locked"
          @click="move(i)" :tabindex="at===i?0:-1" @pointerdown="move(i)" @pointerenter="($event.buttons===1) && move(i)">
          {{y.name}}<small>{{y.age}}岁</small>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.orchard {position:absolute;inset:0;z-index:6;overflow:hidden;isolation:isolate;user-select:none}
.orchard button {font:inherit;cursor:pointer;color:#fff3cb;background:#102d28ed;border:1px solid #e7ca83a6;border-radius:.3em;padding:.42em 1em}
.orchard button:focus-visible,.orchard button:hover{color:white;background:#365248;outline:2px solid #ffdc84}
.trunk {position:absolute;top:51%;left:65%;box-shadow:0 0 28px #fff2b799}
.yard,.shade{position:absolute;inset:-.4%;pointer-events:none}
.yard{background:url(/art/memory-cinema/orchard-years.webp) no-repeat;background-size:200% 200%;opacity:0}
.yard.shown{opacity:1}
.yard.near{background-image:url(/art/memory-cinema/pear-reply.webp)}
.yard.empty{background:url(/art/nascent-journey/pear-orchard.webp) center / cover}
.daughter{left:55%;top:36%}
.orchard:has(.yard.near.shown) .folio{left:15%;top:54%}
.shade{background:linear-gradient(#07191795,transparent 20%,transparent 70%,#081812ed)}
.echo{position:absolute;left:60%;width:33%;top:25%;display:grid;gap:.4em;background:linear-gradient(110deg,#122e2def,#071916b8);padding:1em 1.4em;border-radius:.3em;box-sizing:border-box;line-height:1.8;text-wrap:pretty}
.echo b{color:#ffe3a2;font-size:1.25em;letter-spacing:.12em}
.orchard button.touch {position:absolute;border:none;background:transparent;outline:none;width:17%;height:23%;display:grid;align-items:end;justify-items:center;transform:translateX(-50%);padding:0}
.touch span,.held span{background:#122a24e8;color:#fff2cb;border-radius:.25em;padding:.25em .8em;box-shadow:0 1px 10px #121e17aa}
.orchard .touch:hover span,.orchard .touch:focus-visible span{outline:2px solid #ffe59e;background:#34564a}
.father{left:20%;top:45%}.flower{left:46%;top:52%}.hands{left:36%;top:43%}.folio{left:48%;top:51%}
.orchard button.held{position:absolute;left:76%;top:62%;height:23%;width:17%;transform:translate(-50%,-50%);background:none;border:none;cursor:grab;display:grid;place-items:center;touch-action:none;padding:0}
.held img{position:absolute;inset:0;width:100%;height:84%;object-fit:contain;filter:drop-shadow(0 3px 8px #19251d) drop-shadow(0 0 12px #ffe7a7)}
.held span{position:absolute;bottom:0}
.orchard button.moving{position:fixed;pointer-events:none;z-index:7;width:11%;height:14%}
.prompt,.years{position:absolute;left:50%;transform:translateX(-50%);background:#0e2522ed;width:max-content;max-width:98%;border-radius:.35em}
.prompt{bottom:14%;padding:.24em 1em}
.prompt small,.years small{color:#ebd2a2}
.years{bottom:1.8%;display:flex;justify-content:center;touch-action:none;padding:.24em}
.orchard .years button{display:grid;justify-items:center;background:transparent;border:none;line-height:1.35;padding:.27em 1.45em;white-space:nowrap}
.orchard .years button[aria-pressed=true]{color:#182820;background:#f3da9f}
.years [aria-pressed=true] small{color:inherit}
@media(prefers-reduced-motion:no-preference){.yard{transition:opacity .46s ease}.trunk{animation:rustle 2s alternate infinite}@keyframes rustle{to{box-shadow:0 0 40px #ffe595}}}
@media(max-height:640px),(max-width:1000px){.orchard{font-size:14px}.orchard .years button{padding:.15em .65em}.echo{padding:.5em;line-height:1.5}.prompt{bottom:16%}}
</style>
