<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../core";
import { recognitionView } from "./view";
import OldRoad from "./OldRoad.vue";
import { storyRoute } from "../wayfaring/story-routes";
import {
  recognitionQuote,
  currentOffice,
  officeName,
  eligibleOffice,
  jobName,
  type RecognitionAction,
} from "./rules";
import type { DeedTier, Method } from "./state";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; home: [intent: Intent] }>();
const view = computed(() => recognitionView(props.game));
const home = computed(() => view.value.letter && props.game.outerSea.location === "ferry"
  ? storyRoute(props.game, { type: "outerSea", action: { kind: "home" } }) : null);
const showRoad = computed(() => !view.value.letter && (props.game.realm >= 2 || currentOffice(props.game) > 0));
const quote = (action: RecognitionAction) =>
  recognitionQuote(props.game, action);
const send = (action: RecognitionAction) =>
  emit("act", { type: "recognition", action });
const blocked = (action: RecognitionAction) =>
  props.busy || !!quote(action).error;
const tiers: DeedTier[] = [1, 2];
const methods: Method[] = ["supplies", "skill"];
const done = (tier: DeedTier) =>
  props.game.recognition.deeds.some((d) => d.tier === tier);
const task = (tier: DeedTier, method: Method): RecognitionAction => ({
  kind: done(tier) ? "routine" : "undertake",
  tier,
  method,
});
</script>
<template>
  <section class="recognition" aria-label="亲历与任用">
    <h3>{{ game.realm >= 2 ? "旧路与行牌" : "亲历与任用 · " + view.title }}</h3>
    <strong v-if="view.status">{{ view.status }}</strong>
    <p>{{ view.next }}</p>
    <button v-if="home" class="home-route" :disabled="busy || !!home.error" @click="emit('home', home.intent)">
      查看归山海路 · 故地重游<small>{{ home.error || '乘舟至岬脚，登云外石台 · ' + home.months + ' 月 · 查看后再动身' }}</small>
    </button>
    <OldRoad v-if="showRoad && !game.realm" :game="game" :routine="done(0)" :busy="busy" @choose="send" />
    <details v-if="showRoad && game.realm && !done(0)">
      <summary>旧日山口 · 回访一次</summary>
      <OldRoad :game="game" :routine="false" :busy="busy" @choose="send" />
    </details>
    <p v-if="game.realm < 2 && game.journey.duties" class="duty-record" aria-label="师门交差记录">交差簿 · 已办妥 {{game.journey.duties}} 次师门差事，报酬与贡献均已结清。</p>
    <details v-if="!view.letter" :open="game.realm < 2 || game.journey.branch === 'none'">
    <summary>{{ game.realm >= 2 ? "查阅旧行牌与药路记事" : "行牌与委托" }}</summary>
    <p v-if="game.realm >= 2 && (game.journey.branch !== 'none' || currentOffice(game))">旧册所载 · {{ view.title }}</p>
    <p v-if="view.invitation" class="invitation">
      {{ view.speaker }}请你担任{{
        officeName(game, eligibleOffice(game))
      }}，可受任，也可暂缓。
    </p>
    <div class="recognition-actions">
      <button
        v-if="eligibleOffice(game) > currentOffice(game)"
        :disabled="blocked({ kind: 'appoint' })"
        :title="quote({ kind: 'appoint' }).error"
        @click="send({ kind: 'appoint' })"
      >
        接受{{ officeName(game, eligibleOffice(game)) }}之职<small>{{ quote({ kind: "appoint" }).error || "不耗月份与物资" }}</small>
      </button>
      <button
        v-if="view.invitation"
        :disabled="blocked({ kind: 'defer' })"
        @click="send({ kind: 'defer' })"
      >
        暂缓，先去修行<small>{{ quote({ kind: "defer" }).error || "不耗月份与物资" }}</small>
      </button>
      <button
        v-if="currentOffice(game)"
        :disabled="blocked({ kind: 'resign' })"
        @click="send({ kind: 'resign' })"
      >
        交还行牌，专心修行<small>{{ quote({ kind: "resign" }).error || "不耗月份与物资" }}</small>
      </button>
      <button
        v-if="
          game.realm < 2 && game.journey.branch !== 'none' && game.recognition.innerMonth === null
        "
        :disabled="blocked({ kind: 'inner' })"
        :title="quote({ kind: 'inner' }).error"
        @click="send({ kind: 'inner' })"
      >
        回山受录内门<small>{{
          quote({ kind: "inner" }).error || "凭青嶂亲历受录；不耗贡献"
        }}</small>
      </button>
    </div>
    <details v-if="game.recognition.last" aria-label="上次任用与交差"><summary>{{game.realm >= 2 ? "回看旧路记事" : "回看上次任用与交差"}}</summary><p>{{ game.recognition.last }}</p></details>
    <details v-if="game.realm < 2" :open="currentOffice(game) > 0">
      <summary>可受托的事 · {{ view.realm }}</summary>
      <OldRoad v-if="!showRoad && !game.realm" :game="game" :routine="done(0)" :busy="busy" @choose="send" />
      <article v-for="tier in tiers" :key="tier">
        <h4>
          {{ jobName(game, tier) }} · {{ done(tier) ? "旧路已熟" : "初次主持" }}
        </h4>
        <p>
          {{
            tier === 1
                ? "筑基后亲自走通青嶂旧路；门内弟子须先受录内门。"
                : "中期取材炼元、主持过筑基委托并受任主事后，可主持深山修行。"
          }}
        </p>
        <div class="recognition-actions">
          <button
            v-for="method in methods"
            :key="method"
            :disabled="blocked(task(tier, method))"
            @click="send(task(tier, method))"
          >
            {{ method === "supplies" ? "服药护脉" : "运转主修"
            }}{{ done(tier) ? " · 熟路简办" : "" }}
            <small
              >一月 · {{ method === "supplies" ? `灵草 −${quote(task(tier, method)).herbs}` : "不耗灵草" }} · 灵石 +{{
                quote(task(tier, method)).stones
              }}{{
                quote(task(tier, method)).contribution ? " · 贡献 +1" : ""
              }}</small
            >
            <small>{{
              quote(task(tier, method)).error || "此行无新增伤势；确认后出发"
            }}</small>
          </button>
        </div>
      </article>
    </details>
    <p v-if="game.realm < 2" class="muted">
      任用可暂缓、可辞去，不影响修行与取材。熟路差事仍耗一月；未亲历的险境须亲自闯过。
    </p>
    </details>
  </section>
</template>
<style scoped>
.recognition {
  margin: 16px 0;
  padding: 16px;
  border: 1px solid #9a866d;
  border-radius: 8px;
}
.desktop-scene > .recognition { margin: 0; padding: 12px; }
.desktop-scene > .recognition h3 { margin: 0 0 6px; }
.recognition-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.recognition-actions button {
  flex: 1 1 210px;
  white-space: normal;
  text-align: left;
  min-height: 44px;
}
small {
  display: block;
  margin-top: 4px;
}
article {
  padding: 12px 0;
  border-top: 1px solid #9a866d55;
}
p {
  line-height: 1.7;
}
.invitation {
  font-weight: 600;
}
</style>
