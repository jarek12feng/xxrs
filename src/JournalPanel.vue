<script setup lang="ts">
import LifeCard from "./life-card/LifeCard.vue";
import BattleMemories from "./journal/BattleMemories.vue";
import { journalText } from "./journal/entry-text";
import ChronicleView from './proof-chronicle/ChronicleView.vue';
import ProofChoice from './proof-chronicle/ProofChoice.vue';
import PersonalNoteEditor from "./journal/PersonalNoteEditor.vue";
import { computed, ref } from 'vue';
import type { State, Intent } from './core';
import { hasCultivationKit } from "./initiation/rules";
import { growthGoals } from './growth';
import { sisterNote } from './foundation-journey/narrative';
import { foundationRevisitMemories } from './foundation-journey/side-closure';
const props = defineProps<{ game: State; goal: string; busy?: boolean }>();
const emit = defineEmits<{ open: [panel: 'skills' | 'inventory' | 'npc']; write: [text: string]; act: [intent: Intent] }>();
const recentCount = 3;
const olderCount = ref(20);
const recent = computed(() => props.game.log.slice(0, recentCount));
const older = computed(() => props.game.log.slice(recentCount, recentCount + olderCount.value));
const remaining = computed(() => props.game.log.length - recentCount - olderCount.value);
const goals = computed(() => growthGoals(props.game));
const sister = computed(() => sisterNote(props.game));
const revisitMemories = computed(() => foundationRevisitMemories(props.game));
</script>
<template>
  <section class="journal-panel" aria-label="行迹与见闻">
    <div class="journal-actions">
      <nav v-if="hasCultivationKit(game)" aria-label="修行与物品">
        <button @click="emit('open','skills')">功法研修</button>
        <button @click="emit('open','inventory')">装备与丹药</button>
      </nav>
      <PersonalNoteEditor :note="game.personalNote" :busy="busy" :editable="game.status === 'alive'" @write="emit('write', $event)" />
    </div>
    <LifeCard :game="game" />
    <ProofChoice :game="game" :busy="busy" context="home" @act="emit('act', $event)" />
    <BattleMemories :game="game" />
    <ChronicleView :game="game" />
    <details><summary>眼下的方向</summary><p>{{ goal }}</p></details>
    <section aria-label="近期记录">
      <h3>近期记录</h3>
      <p v-if="!recent.length">此后经历会记在这里。</p>
      <article v-for="(entry, i) in recent" :key="i" class="journal-entry">
        <small>{{ entry.month ? "第 " + entry.month + " 月" : "启程之初" }}</small>
        <details v-if="entry.text.length > 72" class="recent-entry">
          <summary>
            <span class="recent-entry-text">{{ journalText(entry.text) }}</span>
            <span class="recent-entry-expand">查看全文</span><span class="recent-entry-collapse">收起</span>
          </summary>
        </details>
        <p v-else>{{ journalText(entry.text) }}</p>
      </article>
    </section>
    <details v-if="revisitMemories.length" aria-label="旧地回应">
      <summary>旧地回应 · {{ revisitMemories.length }} 则</summary>
      <article v-for="entry in revisitMemories" :key="entry.side" class="journal-entry">
        <strong>{{ entry.place }} · {{ entry.title }}</strong>
        <p>{{ entry.speaker }}说：「{{ entry.speech }}」</p>
      </article>
    </details>
    <details><summary>成长进展 · {{ goals.length }} 项</summary><ul><li v-for="item in goals" :key="item">{{ item }}</li></ul></details>
    <details><summary>人物消息与旧约<template v-if="game.story.stage === 'waiting' && game.month < game.story.deadline"> · 第 {{ game.story.deadline }} 月回渡口赴约</template></summary>
      <p v-if="sister">{{ sister }}</p>
      <p v-if="game.journey.maps.sea < 3">陆迟家书：可选寻亲，可在地图的「道友寻亲」继续。</p>
      <p v-else>陆家已收到亲笔信。写信那年，陆迟的父亲仍在守引航阵。</p>
      <p v-if="game.story.stage === 'resolved'">青石之约已有结局。</p>
      <p v-else-if="game.story.stage !== 'unmet'">开府约在第 {{ game.story.deadline }} 月。当前进展可查看陆迟往事。</p>
      <button @click="emit('open','npc')">查看陆迟往事</button>
    </details>
    <details v-if="older.length" class="journal-history">
      <summary>较早的行路记录 · {{ game.log.length - recentCount }} 条</summary>
      <article v-for="(entry, i) in older" :key="i" class="journal-entry"><small>{{ entry.month ? "第 " + entry.month + " 月" : "启程之初" }}</small><p>{{ journalText(entry.text) }}</p></article>
      <button v-if="remaining > 0" @click="olderCount += 20">再看较早的记录 · 还有 {{ remaining }} 条</button>
    </details>
  </section>
</template>
<style scoped>
summary { cursor:pointer; padding:10px 0; }
.journal-actions { display:flex; align-items:start; flex-wrap:wrap; gap:8px; justify-content:space-between; margin-bottom:12px; }
.journal-actions .personal-note { margin:0; max-width:100%; }
.journal-actions nav { display:flex; flex-wrap:wrap; }
.journal-actions .personal-note:has(form) { flex:1; min-width:min(260px,100%); }
.journal-entry { border-top:1px solid #a48e5c55; padding:10px 0; }
.journal-entry p { margin:4px 0 0; }
.journal-panel .journal-entry p, .recent-entry-text { font-size:var(--scene-panel-text, 16px); }
.recent-entry summary { display:block; padding:4px 0 0; line-height:1.65; }
.recent-entry:not([open]) .recent-entry-text {
  display:-webkit-box;
  -webkit-box-orient:vertical;
  -webkit-line-clamp:2;
  overflow:hidden;
}
.recent-entry-expand, .recent-entry-collapse { color:#e4ce9f; font-size:var(--scene-panel-detail, 14px); }
.recent-entry[open] .recent-entry-expand, .recent-entry:not([open]) .recent-entry-collapse { display:none; }
</style>
