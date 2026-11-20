<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useEndingMomentAudio } from "./ending-audio";
import type { NascentJourney } from "./state";
import { teachEndingMoment } from "./teach-ending-moment";

const props = defineProps<{ journey: NascentJourney; animate?: boolean }>();
const moment = computed(() => teachEndingMoment(props.journey));
const witnessed = computed(() => props.journey.ending.legacy.witnessed);
const hidden = ref(false);
const reduced = ref(false);
const mounted = ref(false);
const audio = useEndingMomentAudio();
const playing = computed(() => !!(mounted.value && props.animate && moment.value && witnessed.value && !reduced.value));
let media: MediaQueryList | undefined;
function preference() { reduced.value = media?.matches ?? false; }
function visibility() { hidden.value = document.hidden; }
onMounted(() => {
  media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  preference();
  visibility();
  media?.addEventListener("change", preference);
  document.addEventListener("visibilitychange", visibility);
  mounted.value = true;
});
watch(playing, value => audio.quiet(value), { flush: "sync" });
onUnmounted(() => {
  media?.removeEventListener("change", preference);
  document.removeEventListener("visibilitychange", visibility);
});
</script>

<template>
  <div v-if="moment && !witnessed" class="teach-handoff" :class="{ delivering:animate }" role="img" :aria-label="moment.name+'接过手稿，在原稿旁按下指印'">
    <img class="handoff-person" :src="'/art/foundation-journey/'+moment.cast+'.webp'" alt="">
    <img class="handoff-page" src="/art/items/manual-breath.webp" alt="">
  </div>
  <figure v-else-if="moment" class="teach-memory" :data-sign="moment.sign" :class="{ playing, hidden }"
    :style="{ backgroundImage: 'url('+moment.place+')', '--facing': moment.facing }">
    <div class="memory-world" aria-hidden="true">
      <div class="bank-fog"></div>
      <i v-if="moment.sign==='seam'" class="cut"></i>
      <img v-if="moment.sign==='spirit'" class="spirit" src="/art/hero-male/qi-guard.webp" alt="">
      <i v-if="moment.sign==='pulse'" class="grit"></i>
      <template v-if="moment.sign==='star' || moment.sign==='mirror'">
        <i v-if="moment.sign==='star'" class="false-light"></i>
        <img v-else class="reversed" src="/art/items/route-map.webp" alt="">
        <i class="back-mark"></i>
        <i v-if="moment.sign==='star'" class="guide-rope"></i>
      </template>
      <template v-if="moment.sign==='near' || moment.sign==='far'"><i class="channel"></i><i class="stones"></i></template>
      <img class="senior" :src="'/art/foundation-journey/'+moment.cast+'.webp'" alt="">
      <img class="junior" src="/art/hero-male/qi-guard.webp" alt="">
    </div>
    <figcaption>
      <small>{{ moment.when }}</small>
      <div class="lines">
        <span class="opening">{{ moment.open }}</span>
        <span class="action">{{ moment.line }}</span>
        <span class="last" @animationend="audio.quiet(false)">{{ moment.close }}</span>
      </div>
    </figcaption>
  </figure>
</template>

<style scoped src="./teach-ending-moment.css"></style>
