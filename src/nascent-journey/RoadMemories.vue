<script setup lang="ts">
import { computed, inject, nextTick, ref, onBeforeUnmount } from "vue";
import type { State } from "../world";
import { realmSoundKey, stopRealmSoundKey } from "../presentation/realm-effects";
import { roadMemories } from "./road-memories";

const props = defineProps<{ game: State }>();
const pages = computed(() => roadMemories(props.game));
const index = ref(-1);
const page = computed(() => pages.value[index.value]);
const play = inject(realmSoundKey, null);
const picture = ref<HTMLElement>();
const silence = inject(stopRealmSoundKey, null);
function stop() { if(page.value) silence?.(page.value.sound); }
onBeforeUnmount(stop);
async function turn(i: number) {
  stop();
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
      <template v-if="page.reply">
        <img class="boy" src="/art/hero-life/youth-idle.webp" alt="启程时的少年" />
        <i v-for="i in 3" :key="i" class="rings" :style="{'--i':i}" aria-hidden="true"/>
      </template>
      <figcaption>{{page.text}}<strong v-if="page.reply">{{page.reply}}</strong></figcaption>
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
figure:has(.boy){min-height:clamp(235px,37vh,440px)}
.boy{width:14%;height:44%;left:39%;top:27%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 4px 4px #20322288)}
.rings{position:absolute;top:69%;left:46%;height:4%;width:15%;border:1px solid #f3dca1;border-radius:50%;opacity:0;z-index:-1}
figcaption strong{display:block;font:inherit;color:#ffe1a4}
@media(prefers-reduced-motion:no-preference){
  figcaption strong { animation:reply .8s 2.3s both }
  .rings{animation:circle 2.1s calc(.48s * var(--i)) ease-out both}
  @keyframes reply{from{opacity:0;translate:0 5px}}
  @keyframes circle{0%{opacity:0;transform:translateX(-50%) scale(.02)}25%{opacity:.7}100%{opacity:0;transform:translateX(-50%) scale(1.4)}}
  figure{animation:unfold .55s ease-out}
  @keyframes unfold{from{clip-path:inset(0 85% 0 0)}to{clip-path:inset(0)}}
}
</style>
