<script setup lang="ts">
import { standing } from "../recognition/standing";
import PlayerLine from "../presentation/dialogue/PlayerLine.vue";
import { ref } from 'vue';
import SpokenDialogue from '../presentation/dialogue/SpokenDialogue.vue';
import DialoguePanel from '../presentation/dialogue/DialoguePanel.vue';
import CharacterSprite from '../presentation/CharacterSprite.vue';
import { heroArt } from '../presentation/art';
import type { State } from '../core';

defineProps<{ game: State; successor?: boolean; speaker: string; speech: string; salutation: string }>();
const greeting = ref<InstanceType<typeof DialoguePanel>>();
const halls = {
  none: { name: '山下药集 · 车马行', story: '', image: '/scenes/mountain-market.jpg', actor: '/art/characters/market-steward.webp' },
  dan: { name: '丹堂', story: '温蘅当年背着师父的旧方走了几处药乡。那张纸现压在药案下，三味药旁各添了一个地名。从前她总要带新弟子辨过叶背，才肯让他们开匣取药。', image: '/scenes/apothecary.jpg', actor: '/art/characters/wenheng.webp' },
  jian: { name: '剑院', story: '剑院的护送簿里，夹着季衡年轻时押药失利的旧签。后来每逢夜路换班，他都走到头一辆药车旁，亲手试过归绳：“这根留给后队。末车过了石梁，再解。”', image: '/scenes/sect-arena.png', actor: '/art/initiation/jiheng-standing.webp' },
};
</script>
<template>
  <section class="mentor-court" :aria-label="halls[game.journey.branch].name + '场景'">
    <div class="court-floor">
      <img class="court-background" :src="halls[game.journey.branch].image" alt="" />
      <h2>{{ game.journey.branch === 'none' ? '' : '青岳宗 · ' }}{{ halls[game.journey.branch].name }}<template v-if="game.social.gender==='male' && game.realm>=2"> · {{ standing(game).title }}归山</template></h2>
      <CharacterSprite class="disciple" :character="heroArt(game)" :facing="1" :label="game.name" />
      <button class="mentor" type="button" :aria-label="speaker" @click="greeting?.reopen()">
        <img :class="{ herbalist: game.journey.branch === 'dan' }" :src="successor ? (game.journey.branch === 'dan' ? '/art/foundation-journey/healer-sister.webp' : '/art/foundation-journey/ferry-guard.webp') : halls[game.journey.branch].actor" :alt="speaker" />
      </button>
    </div>
    <div class="conversation-dock">
      <DialoguePanel ref="greeting" :key="speaker" :content="speech" class="greeting">
        <PlayerLine :name="game.name" :line="salutation" />
        <strong class="conversation-name">{{ speaker }}</strong><SpokenDialogue :key="speaker" :lines="[speech]" tone="dark" />
      </DialoguePanel>
      <button v-if="greeting && !greeting.open" type="button" class="recall-speaker" @click="greeting.reopen()">重听{{ speaker }}的话</button>
      <details v-if="halls[game.journey.branch].story"><summary>执事往事</summary><p>{{ halls[game.journey.branch].story }}</p></details>
    </div>
  </section>
</template>
<style scoped>
.mentor-court { position:relative; min-width:0; align-self:start; color:#f3ead6; background:#182a25; }
.court-floor { position:relative; isolation:isolate; height:clamp(200px,30vh,310px); overflow:hidden; }
.court-background { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.court-floor h2 { position:absolute; margin:0; inset:0 0 auto; padding:12px 16px 22px; color:#fff4d5; font-size:1.35rem; background:linear-gradient(#15251fd6,transparent); }
.disciple,.mentor { position:absolute; bottom:6%; width:24%; height:54%; object-fit:contain; object-position:center bottom; filter:drop-shadow(0 3px 2px #30291e66); }
.disciple { left:28%; }
.mentor-court .court-floor button.mentor { margin:0; left:56%; height:57%; padding:0; border:0; background:transparent; cursor:pointer; }
.mentor img { display:block; height:100%; width:100%; object-fit:contain; object-position:bottom; }
.mentor:focus-visible { outline:2px solid #e5cc8a; outline-offset:2px; }
.herbalist { transform:scaleX(-1); }
/* This court shares a column with the task list. Keep its dock below the actors. */
.mentor-court > .conversation-dock {
  --speaker-x:68%;
  position:relative; inset:auto; transform:none; width:100%; max-height:42vh; margin-inline:auto; padding:12px;
}
.mentor-court details { margin-top:10px; font-size:.85rem; color:#f2dfbb; }
.mentor-court summary { cursor:pointer; }
.mentor-court .recall-speaker { cursor:pointer; padding:6px 12px; color:#f2dfbb; background:#29453c; border:1px solid #b6a16c; }
</style>
