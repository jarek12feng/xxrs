<script setup lang="ts">
import { computed } from "vue";
import { isMaster, masters } from "../field-signs/masters";
import { shadows } from "../field-signs/shadow-record";
import { shadowGoals } from "../field-signs/shadow-goal";
import { opponents } from "../field-signs/shadow-duel";
import { grounds } from "../retreat-rift/encounter";
import { recall } from "../retreat-rift/close-call";
import type { State } from "../world";

const props = defineProps<{ game: State }>();
const memories = computed(() => {
  const events: {
    title: string;
    line: string;
    where: string;
    month?: number;
  }[] = [];
  const close = props.game.rift?.closest;
  if (close)
    events.push({
      ...recall(close),
      where: grounds[close.realm].name,
      month: close.month,
    });
  for (const id of shadows) {
    const r = props.game.qiJourney.shadows?.[id];
    if (!r?.best) continue;
    if (isMaster(id)) {
      for (const v of r.vows ?? []) {
        const goal = shadowGoals[v.goal];
        events.push({
          title: goal.name + " · " + masters[id].name,
          where: "阵影试招",
          month: v.month,
          line:
            goal.end +
            " " +
            v.turns +
            " 合破影，余势 " +
            v.hp +
            " / " +
            v.maxHp +
            "。",
        });
      }
    }
    if (r.best === 1 || (r.first && r.best < r.first))
      events.push({
        title:
          (r.best === 1 ? "一合破影" : "重逢旧敌") + " · " + opponents[id].name,
        where: "洞府",
        line:
          (r.first ? "当年首胜用了 " + r.first + " 合。" : "") +
          "如今再试阵中变招，最快 " +
          r.best +
          " 合。",
      });
  }
  return events.sort((a, b) => (b.month ?? -1) - (a.month ?? -1));
});
</script>

<template>
  <details v-if="memories.length" class="battle-pages">
    <summary>
      斗法留痕 · {{ memories.length }} 则　<span>{{ memories[0].title }}</span>
    </summary>
    <article v-for="entry in memories" :key="entry.title">
      <b>{{ entry.title }}</b>
      <small
        >{{ entry.where
        }}<template v-if="entry.month !== undefined">
          · 第 {{ entry.month }} 月</template
        ></small
      >
      <p>{{ entry.line }}</p>
    </article>
  </details>
</template>
<style scoped>
.battle-pages {
  border-block: 1px solid #b38d534a;
  margin: 0 0 15px;
  background: linear-gradient(110deg, #9472391a, transparent);
  padding: 9px 12px;
}
summary {
  cursor: pointer;
  color: #ffc97a;
}
span,
small {
  color: #ead4ac;
}
article {
  border-left: 2px solid #9c7e52;
  padding: 0 12px;
  margin: 14px 0;
}
small {
  display: inline-block;
  margin-left: 10px;
}
article p {
  margin: 2px 0;
}
</style>
