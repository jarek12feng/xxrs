<script setup lang="ts">
import SpecialConversation from "../presentation/dialogue/SpecialConversation.vue";
import { computed, nextTick, ref, shallowRef, watch } from "vue";
import type { Intent, State } from "../world";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import type { peerRace, raceMemories } from "./peer-race";
import { bridgeEddy, bridgeResult } from "./bridge-eddy";
import BridgeEddy from "./BridgeEddy.vue";
import PeiCrossing from "./PeiCrossing.vue";
import type { peiCrossing } from "./pei-crossing";
import { useSceneScore } from "../presentation/scene-score";
import { springRoots } from "./spring-seeds";
import PeerSprite from "./PeerSprite.vue";

type Race = NonNullable<ReturnType<typeof peerRace>>;
type Choice = Race["choices"][number];
const props = defineProps<{
  game: State;
  race?: Race;
  crossing?: ReturnType<typeof peiCrossing>;
  fromFlag?: boolean;
  memories: ReturnType<typeof raceMemories>;
  locked: boolean;
}>();
const emit = defineEmits<{ act: [intent: Intent]; leave: [] }>();
const observeLabel = { spring: "细看泉眼", bridge: "细看剑痕", ford: "细看水路" };
const prizeIcon = { spring: "herbs", bridge: "spirit-stone", ford: "route-map" };
const rootsOpen = ref(false);
const observing = ref(false);
const water = computed(() => bridgeEddy(props.game));
const visit = shallowRef<ReturnType<typeof bridgeEddy>>(props.fromFlag && !props.race ? water.value : undefined);
function backFromBridge() {
  visit.value = undefined;
  submitted.value = undefined;
  observing.value = false;
}

const submitted = shallowRef<{ race: Race; choice: Choice }>();
const { frame, play } = useActorPlayback<"advance" | "claim">();
// Only a committed record may move the prize. Reading an old result never
// replays a contest or brings either rival back to the scene.
const result = computed(() => props.memories.find(m => m.id === submitted.value?.race.id));
const race = computed(() => result.value ? submitted.value?.race : props.race);
const past = computed(() => props.memories.filter(m => m.id !== result.value?.id).reverse());
const location = computed(() => race.value?.id ?? past.value[0]?.id);
useSceneScore(() => visit.value || race.value?.id === "ford"
  ? { chapter:"arena", music:visit.value ? "one-brush" : "two-brushes", dialogue:true }
  : undefined, "panel");
const heroPose = computed(() => {
  if (frame.value !== "advance" || submitted.value?.choice.id === "wait") return "idle";
  return submitted.value?.choice.id === "hold" && props.game.social.gender !== "female" ? "guard" : "attack";
});
watch(result, record => {
  if (record) play([{ value:"advance", durationMs:600 }, { value:"claim", durationMs:630 }]);
});

async function choose(choice: Choice) {
  if (props.locked || !observing.value || !props.race || props.race.error || submitted.value) return;
  submitted.value = { race: props.race, choice };
  emit("act", { type: "arenaRace", race: props.race.id, move: choice.id });
  await nextTick();
  if (!props.locked && !result.value) submitted.value = undefined;
}
watch(() => props.locked, locked => {
  if (!locked && !result.value) submitted.value = undefined;
});
</script>

<template>
  <BridgeEddy v-if="visit" :water="visit" :game="game" :locked="locked" :ford="race?.id === 'ford'"
    @act="emit('act', $event)" @leave="backFromBridge" />
  <template v-else>
  <section class="race-stage" :data-place="location" :data-beat="frame"
    :data-move="submitted?.choice.id" :data-owner="result?.owner" :aria-label="race?.title ?? '争缘旧地'">
    <template v-if="race">
      <div v-if="result || observing" class="words" role="status">{{ result?.line || race.clue }}</div>
      <CharacterSprite class="hero" :character="heroArt(game)" :label="game.name" :facing="1" :pose="heroPose" />
      <PeerSprite class="rival" :peer="race.peer" :name="race.name" :stage="race.id === 'ford' ? 'foundation' : 'qi'"
        :pose="frame === 'advance' ? 'step' : result ? 'idle' : observing ? 'step' : 'talk'" />
      <img class="prize" :src="'/art/items/' + prizeIcon[race.id] + '.webp'" alt="" />
      <SpecialConversation :speaker-x="80" v-if="!result && !observing" :speaker="race.name" :speech="race.greeting">
        <div class="conversation-actions">
          <button class="observe" :disabled="locked" @click="observing = true">{{ observeLabel[race.id] }}</button>
        </div>
      </SpecialConversation>
    </template>
    <PeiCrossing v-else-if="crossing" :key="crossing.stage" :scene="crossing" :game="game" :locked="locked" :keeper="!!water" @visit="visit = water" />
    <button v-else-if="water" class="beckon" :disabled="locked" @click="visit = water">
      <img src="/art/foundation-journey/frontier-boatman.webp" alt="" />
      <span>渡工招手 · {{ water.title }}</span>
    </button>
  </section>
  <section class="scene-controls race-controls" aria-label="同辈争缘">
    <template v-if="race">
      <h3>{{ race.title }} · {{ race.name }}</h3>
      <template v-if="result">
        <p>你{{ submitted?.choice.label }}。</p>
        <strong>{{ result.owner === 'player' ? '你先得手 · ' + race.prize : race.name + '抢先一步' }}</strong>
      </template>
      <template v-else>
        <strong>{{ race.prize }} · {{ race.remaining === 1 ? '只剩本月' : '还剩 ' + race.remaining + ' 个月（含本月）' }}</strong>
        <p>不耗月，只能出手一次。失手或过期，便归{{ race.name }}。</p>
        <p v-if="race.error" role="alert">{{ race.error }}</p>
        <div v-if="observing" class="choices">
          <button v-for="choice in race.choices" :key="choice.id" :disabled="locked || !!race.error || !!submitted" @click="choose(choice)">
            {{ choice.label }}
          </button>
        </div>
      </template>
    </template>
    <h3 v-else>争缘旧事</h3>
    <button v-if="water && race" class="hail" :disabled="locked" @click="visit = water">渡工招手 · {{ water.title }}</button>
    <button class="return" @click="emit('leave')">{{ race && !result ? '暂不争 · 回擂台' : '回看擂台' }}</button>
    <details v-for="memory in past" :key="memory.id" class="memory" :open="!race || !!result">
      <summary>第{{ memory.month }}月 · {{ memory.title }} · {{ memory.owner === 'player' ? '你' : memory.name }}得手</summary>
      <p>{{ memory.line }}</p>
      <template v-if="memory.id==='spring' && springRoots(game)">
        <button :aria-expanded="rootsOpen" :disabled="locked" @click="rootsOpen=!rootsOpen">{{rootsOpen?'合起车辕拓样':'细看车辕拓样'}}</button>
        <p v-if="rootsOpen">两粒草籽只活了一粒。细根伏在木纹上，粗的那条竟把铜箍顶开了。旁边一行小字。「根不怕压。钟底下那层青苔，你也试试。巩砚」</p>
      </template>
      <p v-if="memory.id === 'bridge' && game.social.arena.bridgeLesson">断桥回缆 · {{ bridgeResult(game) }}</p>
    </details>
  </section>
  </template>
</template>

<style scoped>
.race-stage { position:relative; isolation:isolate; height:clamp(350px,53dvh,570px); overflow:hidden; background:center/cover; border:1px solid #967f57; }
.race-stage[data-place="spring"] { background-image:url("/art/qi-progression/medicine-valley-spring.webp"); }
.race-stage[data-place="ford"] { background-image:url("/art/foundation-journey/wuming-riverbank.webp"); }
.race-stage[data-place="bridge"] { background-image:url("/art/nascent-journey/ridge-ford.webp"); }
.words { position:absolute; inset:4% 4% auto; padding:10px 14px; background:#10251ff0; line-height:1.6; color:#ffefd8; z-index:1; }
.race-stage .conversation-dock { --conversation-bottom:2%; max-height:58%; padding:4px; }
.race-stage:has(.conversation-dock) :is(.hero,.rival) { bottom:33%; }
.race-stage:has(.conversation-dock) .prize { bottom:56%; }
.race-stage .hero,.race-stage .rival { position:absolute; bottom:12%; height:53%; width:38%; filter:drop-shadow(0 5px 3px #0009); }
.hero { left:1%; }
.rival { right:1%; }
.prize { position:absolute; width:12%; height:16%; object-fit:contain; left:44%; bottom:17%; filter:drop-shadow(0 1px 4px #fbd87e); }
.observe { padding:7px 15px; margin:0; font-size:16px; min-height:38px; background:#17392f; color:#fff2d7; border:1px solid #ddbd7a; }
.observe:hover { background:#356653; }
.race-stage[data-beat="advance"] .rival { right:15%; }
.race-stage[data-beat="advance"] .hero { left:12%; }
.race-stage[data-beat="advance"][data-move="wait"] .hero { left:0; }
.race-stage[data-beat="advance"][data-move="cross"] .hero { left:22%; bottom:19%; }
.race-stage[data-owner]:not([data-beat="advance"]) .prize { bottom:27%; }
.race-stage[data-owner="peer"]:not([data-beat="advance"]) .prize { left:63%; }
.race-stage[data-owner="player"]:not([data-beat="advance"]) .prize { left:25%; }
.race-stage .beckon { position:absolute; inset:auto 21% 4% auto; width:44%; height:58%; padding:0; border:0; box-shadow:none; background:none; }
.beckon img { display:block; margin:auto; height:78%; filter:drop-shadow(0 5px 3px #0008); }
.beckon span { display:inline-block; padding:5px 10px; background:#10251ff2; color:#ffefd8; border:1px solid #dfbb80; white-space:nowrap; }
.beckon:hover img,.beckon:focus-visible img { filter:drop-shadow(0 1px 5px #ffe89c); }
.race-controls { align-self:stretch; }
.race-controls h3 { margin:0 0 12px; color:#ffe2a0; }
.race-controls p { margin:9px 0; line-height:1.55; }
.race-controls .choices { display:grid; gap:6px; }
.race-controls .choices button { margin:0; padding:9px 14px; min-height:42px; white-space:normal; }
.race-controls button.hail, .race-controls button.return { display:block; margin:12px 0; padding:8px 12px; }
.memory { margin-top:6px; padding-top:6px; border-top:1px solid #b9a46d88; }
.memory summary { cursor:pointer; color:#efdcb0; line-height:1.5; }
@media(prefers-reduced-motion:no-preference){
  .hero,.rival,.prize { transition:left .3s ease-out,right .3s ease-out,bottom .3s ease-out; }
}
@media(max-width:700px){
  .race-stage .hero,.race-stage .rival { height:40%; }
  .words { font-size:14px; }
}
</style>
