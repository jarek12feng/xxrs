<script setup lang="ts">
import SpecialConversation from "../presentation/dialogue/SpecialConversation.vue";
import RivalFrames from "../scene2d/combat/RivalFrames.vue";
import { computed, ref } from "vue";
import type { State } from "../world";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { peerLesson, replies, type ReturningPeer } from "./peers";
import PeerSprite from "./PeerSprite.vue";
import PeerRematch from "./PeerRematch.vue";

const props = defineProps<{ game: State; peer: ReturningPeer; locked: boolean; offer?: string }>();
const emit = defineEmits<{ leave: []; race: [] }>();
const lesson = computed(() => peerLesson(props.game, props.peer));
const phase = ref<"greeting" | "show" | "result" | "parting" | "rematch">("greeting");
const reply = ref<keyof typeof replies>();
const met = computed(() => reply.value === lesson.value.answer);
const { frame, play, stop } = useActorPlayback<"meeting" | "separate">();
const speaking = computed(() => phase.value === "greeting" || phase.value === "parting");
const pose = computed(() => speaking.value ? "talk"
  : phase.value === "show" || frame.value === "meeting" ? "step" : "idle");
const heroPose = computed(() => {
  if (!frame.value || (reply.value === "wait" && frame.value === "meeting")) return "idle";
  if (props.game.social.gender === "female") return frame.value === "meeting" ? "attack" : "idle";
  if (frame.value === "separate") return met.value ? "settle" : "hurt";
  return reply.value === "cross" ? "attack" : "guard";
});
function answer(choice: keyof typeof replies) {
  if (props.locked || phase.value !== "show") return;
  reply.value = choice;
  phase.value = "result";
  play([{value:"meeting",durationMs:570},{value:"separate",durationMs:540}]);
}
function reset(next: "show" | "parting") {
  stop();
  phase.value = next;
  reply.value = undefined;
}
</script>

<template>
  <PeerRematch v-if="phase === 'rematch' && peer.rematch" :game="game" :peer="peer" :form="peer.rematch"
    :locked="locked" @leave="emit('leave')" />
  <section v-else class="practice" :aria-label="peer.name + ' · 台下拆招'" :data-phase="phase" :data-beat="frame" :data-reply="reply">
    <div v-if="!speaking" class="speech" role="status">
      {{ phase === "show" ? lesson.tell : met ? lesson.met : lesson.missed }}
    </div>
    <div v-if="!speaking" aria-hidden="true" class="chalk"></div>
    <CharacterSprite class="player" :character="heroArt(game)" :pose="heroPose" :facing="1" :label="game.name" />
    <div class="peer duelist" :data-pose="pose">
      <PeerSprite :peer="peer.id" :name="peer.name" :pose="pose" />
      <RivalFrames :name="peer.name" :phase="frame === 'meeting' ? 'brief' : undefined" :duration="570" />
    </div>
    <SpecialConversation :speaker-x="76" v-if="speaking" :speaker="peer.name" :speech="phase === 'greeting' ? lesson.greeting : lesson.parting">
      <div class="spar-actions conversation-actions">
        <template v-if="phase === 'greeting'">
          <button v-if="offer" :disabled="locked" @click="emit('race')">去看{{ offer }}</button>
          <button :disabled="locked" @click="reset('show')">搭一手 · 不耗月，不计胜负</button>
        </template>
        <button class="leave" @click="emit('leave')">回看擂台</button>
      </div>
    </SpecialConversation>
    <div v-else class="spar-actions">
      <template v-if="phase === 'show'">
        <button v-if="peer.rematch" class="rematch-move" :disabled="locked" @click="phase = 'rematch'">{{ peer.rematch.label }}</button>
        <button v-for="(label,id) in replies" :key="id" :disabled="locked" @click="answer(id)">{{ label }}</button>
      </template>
      <template v-else-if="phase === 'result'">
        <button :disabled="locked" @click="reset('show')">再拆一遍</button>
        <button :disabled="locked" @click="reset('parting')">拱手作别</button>
      </template>
      <button class="leave" @click="emit('leave')">回看擂台</button>
    </div>
  </section>
</template>

<style scoped>
.practice { position:absolute; inset:0; }
.speech { position:absolute; inset:3% 3% auto; padding:9px 13px; background:#10251fed; line-height:1.5; color:#ffefd8; z-index:1; }
.practice .conversation-dock { --conversation-bottom:2%; max-height:58%; padding:4px; }
.practice:has(.conversation-dock) :is(.player,.peer) { bottom:33%; }
.practice .player,.practice .peer { position:absolute; height:55%; width:40%; bottom:19%; filter:drop-shadow(0 4px 3px #0007); }
.player { left:4%; }
.peer { right:4%; }
.chalk { position:absolute; bottom:18%; width:81%; left:10%; height:6%; border-block:2px solid #f9ead5bd; transform:skewX(-35deg); mask-image:linear-gradient(to right,transparent,black 16% 84%,transparent); }
.practice[data-phase="show"] .peer { right:10%; }
.practice[data-beat="meeting"] .peer { right:19%; }
.practice[data-beat="meeting"] .player { left:14%; }
.practice[data-beat="meeting"][data-reply="wait"] .player { left:1%; }
.practice[data-beat="meeting"][data-reply="cross"] .player { left:23%; bottom:24%; }
.practice > .spar-actions { position:absolute; left:0; right:0; bottom:2%; }
.spar-actions { display:flex; justify-content:center; gap:5px; flex-wrap:wrap; }
.spar-actions.conversation-actions button { flex-basis: 135px; }
.spar-actions button { padding:7px 10px; margin:0; font-size:14px; min-height:38px; background:#1b392ff5; color:#fff2d7; border:1px solid #bbab79; }
.spar-actions button:hover { background:#406854; }
.practice .spar-actions:has(.rematch-move) button { margin:0; padding:7px 8px; }
.spar-actions button.rematch-move { color:#ffdc88; border-color:#f7cc79; }
.spar-actions button.leave { background:#192521e6; }
@media(prefers-reduced-motion:no-preference){
  .player,.peer { transition:left .25s ease-out,right .25s ease-out,bottom .25s ease-out; }
}
@media(min-width:701px) and (max-width:1120px){
  .practice[data-phase="show"]:has(.rematch-move) :is(.player,.peer) { height:45%; bottom:27%; }
}
@media(max-width:700px){
  .practice .player,.practice .peer { height:43%; bottom:25%; }
  .speech { font-size:14px; }
  .chalk { bottom:24%; }
}
</style>
