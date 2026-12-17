<script setup lang="ts">
import RivalFrames from "../scene2d/combat/RivalFrames.vue";
import { computed, onMounted, ref } from "vue";
import type { State } from "../world";
import { heroArt } from "../presentation/art";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import type { ReturningPeer } from "./peers";
import type { RematchForm } from "./peer-rematch";
import PeerSprite from "./PeerSprite.vue";

const props = defineProps<{ game: State; peer: ReturningPeer; form: RematchForm; locked: boolean }>();
const emit = defineEmits<{ leave: [] }>();
const finish = ref<"send" | "catch">();
const { frame, play } = useActorPlayback<"approach" | "contact" | "retreat" | "ease">();
const pressing = computed(() => !finish.value || frame.value === "retreat" || frame.value === "ease");
const heroPose = computed(() => {
  if (!pressing.value) return "idle";
  if (props.form.main === "blade" || props.game.social.gender === "female") return "attack";
  return "guard";
});
onMounted(() => play([{value:"approach",durationMs:210},{value:"contact",durationMs:520}]));
function release(choice: "send" | "catch") {
  if (props.locked || finish.value) return;
  finish.value = choice;
  play([{value:choice === "send" ? "retreat" : "ease", durationMs:420}]);
}
</script>

<template>
  <section class="rematch" aria-label="一招定步" :data-form="form.main" :data-beat="frame" :data-finish="finish">
    <div class="remark" role="status">
      <strong>{{ finish ? peer.name : form.realm + ' · 一招定步' }}</strong>
      {{ finish ? form[finish] : form.caught }}
    </div>
    <div class="floor" aria-hidden="true">
      <i class="line"></i>
      <i class="print"></i>
      <i v-if="finish === 'send' && game.realm" class="print second"></i>
    </div>
    <CharacterSprite class="hero" :character="heroArt(game.social.gender, game.realm)" :label="game.name" :pose="heroPose" :facing="1" />
    <div class="rival duelist" :data-pose="pressing ? 'step' : 'talk'">
      <PeerSprite :peer="peer.id" :pose="pressing ? 'step' : 'talk'" :name="peer.name" />
      <RivalFrames :name="peer.name" :phase="frame === 'contact' ? 'brief' : undefined" :duration="520" />
    </div>
    <div v-if="!finish" class="contact" aria-hidden="true"></div>
    <div class="actions">
      <template v-if="!finish">
        <button :disabled="locked" @click="release('send')">送他过线</button>
        <button :disabled="locked" @click="release('catch')">收劲扶稳</button>
      </template>
      <button @click="emit('leave')">回看擂台</button>
    </div>
  </section>
</template>

<style scoped>
.rematch { position:absolute; inset:0; }
.remark { position:absolute; inset:3% 3% auto; padding:9px 13px; line-height:1.5; background:#10251ff2; color:#ffefd8; z-index:1; }
.remark strong { color:#f8d589; margin-right:6px; }
.rematch .hero,.rematch .rival { position:absolute; bottom:19%; width:40%; height:55%; filter:drop-shadow(0 4px 3px #0008); }
.hero { left:16%; }
.rival { left:39%; }
[data-form="blade"] .hero { left:18%; }
[data-form="breath"] .hero { left:13%; }
[data-beat="approach"] .hero { left:4%; }
[data-beat="approach"] .rival { left:48%; }
[data-finish="send"] .hero { left:20%; }
[data-finish="send"] .rival { left:64%; }
[data-finish="catch"] .hero { left:12%; }
[data-finish="catch"] .rival { left:41%; }
[data-beat="ease"] .hero { left:21%; }
.floor { position:absolute; left:0; right:0; bottom:17%; height:9%; }
.line { position:absolute; height:100%; left:70%; width:5px; transform:skew(-32deg); background:#fffae8e6; box-shadow:0 0 5px #fff6d7; }
[data-finish="send"] .line { background:linear-gradient(#fffae8 40%,transparent 44% 65%,#fffae8 72%); box-shadow:none; }
[data-finish="send"] .line::after { content:""; position:absolute; top:55%; left:4px; width:18px; height:4px; transform:rotate(-12deg); background:#fffae8d6; box-shadow:5px 6px 3px #fffae898; }
.print { position:absolute; left:59%; bottom:17%; width:6%; height:24%; border-radius:50% 15% 30% 50%; background:#4a3827aa; transform:rotate(6deg); box-shadow:0 -1px 2px 1px #fae8ce9e; }
.second { left:73%; bottom:29%; transform:rotate(-12deg); }
.contact { position:absolute; left:41%; bottom:34%; width:13%; height:19%; border:2px solid #d7fff19c; border-radius:50%; box-shadow:0 0 16px #8ff7bd88,inset 0 0 13px #8ff7bd66; transform:rotate(30deg) scaleX(.57); }
[data-form="blade"] .contact { left:39%; width:16%; height:2px; bottom:58%; background:#fff6ca; border:0; box-shadow:0 0 10px 3px #f8cf67; transform:rotate(15deg); }
[data-form="breath"] .contact { box-shadow:0 0 0 7px #d3e5f744,0 0 0 15px #d3e5f733; border-color:#dae9fece; transform:scale(.63); }
[data-beat="approach"] .contact { opacity:0; }
.actions { position:absolute; inset:auto 0 2%; display:flex; justify-content:center; flex-wrap:wrap; gap:6px; }
.actions button { margin:0; min-height:38px; padding:7px 12px; font-size:14px; color:#fff2d7; background:#19382ef5; border:1px solid #bbab79; }
.actions button:hover { background:#406854; }
@media(prefers-reduced-motion:no-preference) {
  .hero,.rival { transition:left .25s ease-out; }
  [data-beat="retreat"] .rival { transition-duration:.4s; }
  [data-form="blade"] .hero { transition-duration:.14s; }
  [data-beat="contact"] .contact { animation:flash .5s ease-out; }
  @keyframes flash { from { scale:.2; } 40% { scale:1.4; filter:brightness(1.9); } }
}
@media(max-width:700px){
  .remark { font-size:14px; }
  .rematch .hero,.rematch .rival { height:43%; bottom:24%; }
  .floor { bottom:22%; }
}
</style>
