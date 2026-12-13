<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import type { Point } from "../scene2d/navigation";
import { postPage, postPhase, rulerPhase, type Witness } from "./people-history";

const props = defineProps<{ game: State; kind: Witness; foot: Point; attending: boolean }>();
const j = computed(() => props.game.nascentJourney);
const seen = computed(() => j.value.people?.memories?.includes(props.kind) ?? false);
const page = computed(() => postPage(props.game));
const phase = computed(() => props.kind === "post" ? postPhase(props.game)
  : props.kind === "ruler" ? rulerPhase(props.game) : undefined);
const low = computed(() => seen.value || j.value.oldSites?.readings.lamp?.proved);
const label = computed(() => {
  switch (props.kind) {
    case "post": return {
      first: "海风掀起驿簿上的信封一角", read: "驿簿上摊着陆家的旧信",
      answered: "代寄栏边压着一枚朱印", closed: "驿簿合拢，只露出来访签",
    }[page.value];
    case "ruler": return phase.value === "decades" ? "新尺上重刻了歪药篓" :
      phase.value === "lastMonth" ? "交班的尺袋已系紧" : "渡尺旁的尺袋在风里轻晃";
    case "watch": return low.value ? "值夜灯垂低，照亮脚边的路" : "松风吹动架上的值夜灯";
    case "case": return seen.value ? "药罐旁摊开了温蘅的底方" : "小炉上药气升起，方册还合着";
  }
});
const air = computed(() => {
  switch (props.kind) {
    case "post": return "spray";
    case "ruler": return "snow";
    case "watch": return "pine";
    case "case": return j.value.location === "orchard" ? "petal" : "pollen";
  }
});
</script>

<template>
  <div class="witness-field" :data-witness="kind" :data-phase="phase" :class="{ seen, attending }"
    :style="{ '--x': foot.x + '%', '--y': foot.y + '%' }" role="img" :aria-label="label">
    <div class="air" :class="air">
      <i v-for="n in 16" :key="n" :style="{ left: (n * 37 % 101) + '%', top: (n * 23 % 47) + '%',
        animationDelay: -(n * 1.73) + 's', animationDuration: (5 + n % 6) + 's' }"/>
    </div>
    <svg v-if="kind === 'post' || kind === 'case'" class="prop desk" viewBox="0 0 120 90"
      :data-page="kind === 'post' ? page : undefined">
      <ellipse cx="61" cy="82" rx="59" ry="7" fill="#191611" opacity=".48"/>
      <g fill="#513926" stroke="#271e18" stroke-width="2">
        <path d="M15 52h91v8H15zM17 60h7v23h-7zM96 60h7v23h-7zM22 65h78v4H22z"/>
        <path d="M6 54l12-12h84l12 12v6H6z"/>
      </g>
      <path d="M6 54l12-12h84l12 12z" fill="#9e794b" stroke="#d1ac72"/>
      <path d="M8 56h104M20 61v20m79-20v20" stroke="#98673f" stroke-width="2"/>
      <g v-if="kind === 'case'">
        <path d="M21 37h28l-3 14H24z" fill="#433531" stroke="#211d19" stroke-width="2"/>
        <path d="M30 48q6-12 11 0" fill="#fcaf49"/>
        <path d="M22 19q5 6-2 9q-3 8 9 11h13q10-5 7-11l-4-5h7v-4z" fill="#674737" stroke="#34281e" stroke-width="2"/>
        <path d="M26 18q9-9 18 0zM30 25q-8 6-2 9" stroke="#c69b67" stroke-width="3"/>
        <g class="vapour" fill="none" stroke="#ffffed" stroke-linecap="round">
          <path d="M33 12q10-10 2-18t3-18" stroke-width="5"/>
          <path d="M43 12q-8-11 1-20t-2-17" stroke-width="3"/>
        </g>
      </g>
      <g :transform="kind === 'case' ? 'translate(45 0) scale(.82 1)' : 'translate(5 0)'">
        <path d="M17 46h39l4 8H12z" fill="#392b21" stroke="#26201a" stroke-width="3"/>
        <path d="M15 45h41l3 6H13z" fill="#e0bd8c"/>
        <path d="M17 40h38l4 9H13z" fill="#3d5350" stroke="#273531"/>
        <path d="M22 41h12v6H20z" fill="#e8d5ab"/>
        <g v-if="kind === 'post' && page === 'closed'">
          <path d="M41 45h7l4 14-4-2-4 3z" fill="#bf985d"/>
        </g>
        <g v-else-if="kind === 'post' && page === 'first'" class="flap">
          <path d="M38 38l30-5 5 10-31 4z" fill="#f4ddb0" stroke="#7e5336"/>
          <path d="M41 39l16 3 11-8" fill="none" stroke="#a78554"/>
        </g>
        <g v-else-if="seen || kind === 'post'" class="folio">
          <path d="M19 46l4-14 22 2 22-2 6 15-28 2z" fill="#f0dbb2" stroke="#71472e"/>
          <path d="M45 34v14m-17-4 2-8m4 9 1-9m4 8v-6m12 7-1-8m7 7-1-8" stroke="#725644" stroke-width="2"/>
          <path v-if="kind === 'post' && page === 'answered'" d="M61 39h7v6h-7z" fill="#b33424"/>
        </g>
      </g>
      <g v-if="kind === 'post'">
        <path d="M87 43l-4-23m8 24 6-29" stroke="#462e1d" stroke-width="3"/>
        <path d="M81 33h17l-2 17H83z" fill="#604832" stroke="#33251c" stroke-width="2"/>
        <path d="M85 35l2 12" stroke="#bf9555" stroke-width="2"/>
      </g>
    </svg>
    <svg v-else-if="kind === 'ruler'" class="prop rod" viewBox="0 0 54 144">
      <ellipse cx="26" cy="140" rx="26" ry="4" fill="#25232080"/>
      <path d="M9 8h12v131H9z" fill="#bd9159" stroke="#3b2b1f" stroke-width="3"/>
      <path d="M10 9h10v8H10zM10 120h10v18H10z" fill="#554539"/>
      <path d="M12 22v94" stroke="#472b22" stroke-width="6" stroke-dasharray="2 6"/>
      <path d="M10 23v94" stroke="#412921" stroke-width="12" stroke-dasharray="2 30"/>
      <g class="pouch">
        <path d="M14 33q23-4 20 23" stroke="#582b1f" stroke-width="3" fill="none"/>
        <path d="M25 50h19l-3 9q16 41-17 33l-3-8 7-25z" fill="#a47642" stroke="#462d1b" stroke-width="2"/>
        <path d="M25 57h18m-18 4h18" stroke="#813426" stroke-width="3"/>
        <path v-if="seen || phase === 'decades'" d="M28 74l12-3-1 10-9 2zM29 72q3-10 10-2" fill="none" stroke="#392c1c" stroke-width="2"/>
        <path v-if="phase === 'lastMonth'" d="M27 55l13 10m-13 0 13-10" stroke="#f5cf8b" stroke-width="3"/>
      </g>
    </svg>
    <svg v-else class="prop stand" viewBox="0 0 80 160" :class="{ low }">
      <ellipse cx="32" cy="154" rx="36" ry="5" fill="#19171770"/>
      <path d="M14 5h8v140h-8zM6 14h65v7H6zM6 142h26l6 12H1z" fill="#7b5333" stroke="#36241a" stroke-width="3"/>
      <path d="M16 23v110M6 16h62M6 146h25" stroke="#c39556" stroke-width="2"/>
      <g class="hanger">
        <path d="M51 18v47" stroke="#42281d" stroke-width="3"/>
        <g class="light">
          <path d="M39 65h24l7 19-7 19H39l-7-19z" fill="#f0ad46" stroke="#71431d" stroke-width="3"/>
          <ellipse cx="51" cy="84" rx="9" ry="17" fill="#fff6c2"/>
          <path d="M35 65h32M36 103h30" stroke="#4b2c1b" stroke-width="6"/>
          <path d="M41 71l-3 12 3 14m20-26 3 12-3 14" stroke="#ab5e2f" fill="none"/>
          <path d="M51 106v14" stroke="#9c4329" stroke-width="4"/>
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped src="./witness-field.css"></style>
