<script setup lang="ts">
import { computed } from "vue";
import type { Intent, State } from "../world";
import { lessonLead, returnTrails, unfinishedTrail } from "./lesson-lead";
import { nascentJourneyQuote } from "./rules";
import { nascentRetreatAvailable } from "./growth";
import { formatLifeMonths } from "../progression/cultivation";

const props = defineProps<{ game: State; busy: boolean; receipt?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const letters = computed(() => nascentRetreatAvailable(props.game) ? returnTrails(props.game).flatMap(road => {
  const leg = nascentJourneyQuote(props.game, road.kind);
  return leg.error ? [] : [{ ...road, leg }];
}) : []);
const works = computed(() => {
  const clue = unfinishedTrail(props.game);
  if (!clue || !nascentRetreatAvailable(props.game)) return;
  const leg = nascentJourneyQuote(props.game, "visitFerry");
  if (!leg.error) return { ...clue, leg };
});
const trail = computed(() => {
  const lead = lessonLead(props.game);
  if (!lead?.ready || !nascentRetreatAvailable(props.game)) return;
  const leg = nascentJourneyQuote(props.game, lead.kind);
  if (!leg.error) return { ...lead, leg };
});
</script>
<template>
  <aside v-if="trail || works || letters.length" class="lesson-trail">
    <details v-for="letter in letters" :key="letter.sign">
      <summary>{{letter.sign}} <small>循旧迹</small></summary>
      <p>{{letter.reading}}</p>
      <button type="button" :disabled="busy" @click="emit('act',{type:'nascentJourney',action:{kind:letter.kind}})">
        {{letter.label}} · {{letter.leg.months ? formatLifeMonths(letter.leg.months) : "到古渡不耗月"}}
      </button>
    </details>
    <details v-if="works">
      <summary>古渡的湿拓 <small>可先修阵，趁婴元未满悟招</small></summary>
      <p>{{works.reading}}</p>
      <button type="button" :disabled="busy" @click="emit('act',{type:'nascentJourney',action:{kind:'visitFerry'}})">
        {{works.label}} · {{works.leg.months ? formatLifeMonths(works.leg.months) : "到古渡不耗月"}}
      </button>
    </details>
    <details v-if="trail" :open="receipt || undefined">
      <summary>
        {{ trail.title }} · {{ trail.sign }}
        <small>{{trail.timing}}</small>
      </summary>
      <p>{{ trail.clue }}</p>
      <button
        type="button"
        :disabled="busy"
        @click="
          emit('act', { type: 'nascentJourney', action: { kind: trail.kind } })
        "
      >
        去{{ trail.next }} ·
        {{
          trail.leg.months ? formatLifeMonths(trail.leg.months) : "到古渡不耗月"
        }}
      </button>
    </details>
  </aside>
</template>
<style scoped>
.lesson-trail {
  border-left: 2px solid #bda364;
  background: #b2954921;
  padding: 7px 10px;
  margin-block: 5px;
  line-height: 1.5;
}
.lesson-trail summary {
  cursor: pointer;
  font-weight: 600;
}
.lesson-trail small {
  font-size: 13px;
  font-weight: 400;
}
.lesson-trail p {
  margin: 5px 0;
}
.lesson-trail button {
  padding: 6px 12px;
  border: 1px solid #a39c74;
  background: #203f36;
  color: #ffedbf;
  cursor: pointer;
}
</style>
