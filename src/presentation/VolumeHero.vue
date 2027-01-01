<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import type { Move } from "../combat/types";
import type { ExchangeMotion } from "../combat/volume-feedback";
import { manualCast } from "../combat/manual-arts";
import { gestureForm, heroSheets, type HeroForm } from "../scene2d/combat/hero-forms";
import { useCombatSheets } from "../scene2d/combat/use-combat-sheets";
import type { State } from "../world";
import { heroArt, heroPoseArt } from "./art";

const props = defineProps<{ game: State; hurt?: boolean }>();
const pose = computed(() => heroPoseArt(props.game, props.hurt ? "hurt" : "guard"));
const school = computed(() => {
  const main = props.game.journey.main;
  return main === "spring" || main === "breath" ? main : "blade";
});
const move = ref<Move>();
const form = ref<HeroForm>();
const atlas = ref("");
const actor = computed(() => heroArt(props.game));
const sheets = computed(() => heroSheets(actor.value));
const ready = useCombatSheets(() => Object.values(sheets.value ?? {}));
const quick = ref(false);
const motion = ref<HTMLElement>();
// Wind up alongside the opponent. Never start a second combat command here.
async function exchange(choice: ExchangeMotion | undefined, fast: boolean) {
  if (!choice?.motion || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  quick.value = fast;
  move.value = choice.motion;
  // A spell can counter the same tell as a sidestep. Lock the selected
  // technique and a loaded sheet for the entire exchange, including auto.
  const cast = manualCast(props.game.journey.main, choice.motion, choice.motionArt);
  form.value = gestureForm(cast) ?? (choice.motionArt === "herb" ? "spring" :
    choice.motion === "strike" ? school.value : undefined);
  const source = form.value && sheets.value?.[form.value];
  atlas.value = source && ready.value.has(source) ? source : "";
  await nextTick();
  const animation = motion.value?.getAnimations?.()[0];
  if (animation) await animation.finished.catch(() => {});
  move.value = undefined;
}
defineExpose({ exchange });
</script>

<template>
  <span class="hero-body fighter" :data-school="school" aria-hidden="true">
    <img class="duel-ready" :class="{ hidden: move }" :src="pose" alt="" />
    <span v-if="move" ref="motion" class="action" :data-hero-move="move" :data-hero-form="form" :class="{ quick }">
      <i v-if="atlas" class="sequence" :style="{ backgroundImage: 'url(' + atlas + ')' }"></i>
      <img v-else :src="heroPoseArt(game, move === 'strike' || form === 'breath' ? 'attack' : move === 'guard' ? 'guard' : 'idle')" alt="" />
      <i class="trace"></i>
    </span>
  </span>
</template>

<style scoped>
.fighter { pointer-events:none; container-type:size; --glow:#a2e6ff; }
.fighter[data-school=spring] { --glow:#9cf6b4 }
.fighter[data-school=breath] { --glow:#ffe6a1 }
.hidden {visibility:hidden}
img, .action { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; object-position:bottom; }
.action { --beat:460ms; transform-origin:50% 100%; animation:cut var(--beat) ease-in-out both }
.action.quick { --beat:235ms }
.sequence {position:absolute;left:50%;bottom:0;translate:-50% 0;height:min(100cqh,148cqw);aspect-ratio:2;
  background:0 0/200% 200% no-repeat;animation:form var(--beat) step-end both}
.trace { position:absolute;left:62%;top:15%;height:60%;width:49%;border-radius:50%;
  border-right:4px solid var(--glow);filter:drop-shadow(0 0 6px var(--glow));animation:edge var(--beat) both}
[data-hero-move=guard] {animation-name:brace}
[data-hero-move=guard] .trace {left:67%;top:12%;height:72%;width:32%;border:2px solid var(--glow);
  box-shadow:inset -12px 0 20px #a1f3ff60;animation-name:ward}
[data-hero-move=discern]:not([data-hero-form]) {animation-name:evade}
[data-hero-move=discern]:not([data-hero-form]) .trace {left:9%;width:82%;top:82%;height:14%;border:2px solid var(--glow);animation-name:ripple}
[data-hero-form=breath] {animation-name:release}
[data-hero-form=breath] .trace {left:68%;top:27%;width:22%;height:39%;border:3px solid var(--glow);
  box-shadow:0 0 12px var(--glow),inset 0 0 15px var(--glow);animation-name:wave}
@keyframes release {0%,100%{transform:none}23%{transform:translateX(-6%)}56%,70%{transform:translateX(10%)}}
@keyframes wave {0%,24%{opacity:0;scale:.25}52%{opacity:1}90%,100%{opacity:0;scale:1.2;translate:140% 0}}
@keyframes form {0%{background-position:0 0}20%{background-position:100% 0}44%{background-position:0 100%}76%,100%{background-position:100% 100%}}
@keyframes cut {0%,100%{transform:translateX(0)}18%{transform:translateX(-5%)}50%,72%{transform:translateX(25%)}}
@keyframes brace {0%,100%{transform:none}28%{transform:translateX(6%) rotate(3deg)}54%{transform:translateX(-8%) rotate(-5deg)}}
@keyframes evade {0%,100%{transform:none}40%,56%{transform:translateX(-18%) rotate(-6deg);filter:drop-shadow(2em 0 2px #abdfe35e)}}
@keyframes edge {0%,26%{opacity:0;transform:rotate(-75deg)}54%{opacity:1}85%,100%{opacity:0;transform:rotate(45deg)}}
@keyframes ward {0%,100%{opacity:0;scale:.45}34%,67%{opacity:1;scale:1}}
@keyframes ripple {0%{scale:.2;opacity:0}32%{opacity:1}100%{opacity:0;scale:1.45;translate:0 -130%}}
@media(prefers-reduced-motion:reduce){.action,.action i{animation:none}}
</style>
