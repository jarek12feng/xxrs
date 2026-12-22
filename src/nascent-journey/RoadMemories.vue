<script setup lang="ts">
import { computed, inject, nextTick, ref } from "vue";
import type { State } from "../world";
import { realmSoundKey } from "../presentation/realm-effects";
import { roadMemories } from "./road-memories";

const props = defineProps<{ game: State }>();
const pages = computed(() => roadMemories(props.game));
const index = ref(-1);
const page = computed(() => pages.value[index.value]);
const play = inject(realmSoundKey, null);
const picture = ref<HTMLElement>();
async function turn(i: number) {
  index.value = index.value === i ? -1 : i;
  if (!page.value) return;
  play?.(page.value.sound);
  await nextTick();
  picture.value?.scrollIntoView?.({ block:"nearest", inline:"nearest" });
}
</script>

<template>
  <section v-if="pages.length" class="road-memories" aria-label="回望来路">
    <nav aria-label="此生旧事">
      <button v-for="(entry,i) in pages" :key="entry.title" type="button" :aria-expanded="i===index" @click="turn(i)">
        {{ i===index ? "合卷" : "回望" }} · {{entry.title}}
      </button>
    </nav>
    <figure ref="picture" v-if="page" :key="index" role="status">
      <img :src="page.image" alt=""/>
      <figcaption>{{page.text}}</figcaption>
    </figure>
  </section>
</template>

<style scoped>
.road-memories{margin:10px 5%;text-align:left}
nav{display:flex;flex-wrap:wrap;gap:6px}
nav button{font:inherit;font-size:14px;padding:7px 12px;border:1px solid #a38b60;background:#143029;color:#f3e5bc;cursor:pointer}
nav button[aria-expanded=true]{background:#574528;color:#fff8e6}
figure{margin:10px 0;position:relative;isolation:isolate;display:flex;align-items:end;scroll-margin:18px;min-height:190px;overflow:hidden}
img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}
figcaption{width:100%;padding:44px 16px 16px;line-height:1.7;color:#fff1cc;background:linear-gradient(transparent,#071518dc 40%,#071518)}
@media(prefers-reduced-motion:no-preference){
  figure{animation:unfold .55s ease-out}
  @keyframes unfold{from{clip-path:inset(0 85% 0 0)}to{clip-path:inset(0)}}
}
</style>
