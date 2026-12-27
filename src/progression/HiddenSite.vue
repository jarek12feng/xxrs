<script setup lang="ts">
import { computed, ref } from "vue";
import { characterArt, heroArt } from "../presentation/art";
import type { Key } from "./hidden-site-content";
import { siteTrial } from "./site-trial";
import { hiddenSite, type SeekCommand } from "./hidden-sites";
import type { State } from "../world";
const props = defineProps<{ game: State; busy: boolean; inline?: boolean }>();
const emit = defineEmits<{ act: [c: Omit<SeekCommand, "id">] }>();
// Marks follow the pictured objects, including when searching for the cache.
const marks: Record<Key, [number, number][]> = {
  dew: [[21, 40], [54, 61], [81, 49]],
  vein: [[21, 48], [51, 35], [80, 52]],
  chamber: [[14, 43], [50, 58], [85, 43]],
  furnace: [[21, 42], [50, 62], [82, 57]],
  tide: [[23, 48], [50, 36], [77, 48]],
  eye: [[19, 58], [51, 46], [86, 36]],
  shadow: [[37, 54], [61, 35], [84, 62]],
  husk: [[22, 58], [69, 36], [84, 61]],
};
function marker(key: Key, index: number) {
  const [x, y] = marks[key][index]!;
  return { left: x + "%", top: y + "%" };
}
const dialog = ref<HTMLDialogElement>();
const opened = ref(false);
const points = ref<number[]>([]);
const q = computed(() => hiddenSite(props.game));
const seen = ref<number>();
const trial = ref<number[]>([]);
const deep = ref(false);
const seal = ref<number>();
const exploring = ref(false);
const openedSeal = computed(()=>exploring.value && seal.value===q.value?.trail.answer);
function explore(active:boolean) {
  exploring.value=active;
  seal.value=undefined;
}
const task = computed(
  () => q.value && siteTrial(props.game, q.value.key, trial.value),
);
const months = computed(() =>
  q.value ? q.value.months + (deep.value ? (task.value?.months ?? 0) : 0) : 0,
);
const canTake = computed(
  () =>
    q.value?.valid(points.value) &&
    (!deep.value || task.value?.solved) &&
    props.game.limit - props.game.age > months.value,
);
function changeMode() {
  deep.value = !deep.value;
  trial.value = [];
}
function show() {
  trial.value = [];
  deep.value = false;
  explore(false);
  points.value = [];
  seen.value = undefined;
  opened.value = true;
  dialog.value?.showModal();
}
function pick(i: number) {
  const a = points.value;
  seen.value = i;
  if (a.includes(i)) a.splice(a.indexOf(i), 1);
  else if (q.value) {
    if (a.length === q.value.count) a.shift();
    a.push(i);
  }
}
function take(route: SeekCommand["route"]) {
  const a = q.value;
  if (!a || !canTake.value || props.busy) return;
  if(route==="cache" && (!openedSeal.value || !a.trail.ready || a.trail.error)) return;
  dialog.value?.close();
  emit("act", {
    type: "seekSite",
    site: a.key,
    points: [...points.value],
    ...(deep.value ? { trial: [...trial.value] } : {}),
    ...(route==="cache"?{seal:seal.value}:{}),
    route,
  });
}
</script>
<template>
  <button
    v-if="q"
    class="trail"
    :class="{ inline }"
    :disabled="busy"
    @click.stop="show"
  >
    探幽 · {{ q.name
    }}<template v-if="inline"
      >　{{ q.months
      }}{{ q.challenge ? "–" + (q.months + q.challenge.months) : "" }} 月 ·
      {{
        q.gain("drink")
          ? (game.realm === 2 ? "丹元" : "修为") +
            "最高 +" +
            q.gain("drink", !!q.challenge)
          : "可取" + q.gift
      }}　›</template
    >
  </button>
  <Teleport to="body"
    ><dialog
      ref="dialog"
      class="hidden-site"
      aria-label="秘境探幽"
      @close="opened = false"
      @click.stop
      @keydown.stop
    >
      <section
        v-if="q && opened"
        :style="{ backgroundImage: 'url(/art/' + q.art + '.webp)' }"
      >
        <div v-if="q.key === 'shadow' && !deep" class="reflection" aria-hidden="true">
          <img :src="characterArt(heroArt(game))" alt="" />
        </div>
        <i v-if="q.key === 'eye' && !deep" class="sea-flame" aria-hidden="true"></i>
        <header>
          <button @click="dialog?.close()">收念 · 不耗时</button
          ><b>{{ q.name }}　·　{{ q.technique[0] }}</b>
          <p>{{ exploring ? q.trail.lead + q.trail.clue : deep && task ? task.clue : q.clue }}</p>
          <button
            v-if="task && !deep"
            class="deeper"
            :disabled="!q.solved(points)"
            @click="changeMode"
          >
            {{ task.title }} ·
            {{ q.solved(points) ? "再探 " + task.months + " 月" : "先辨真伪" }}
          </button>
        </header>
        <template v-if="exploring">
          <button v-for="(name,i) in q.signs" :key="name" class="mark"
            :style="marker(q.key, i)"
            :aria-pressed="seal===i" @click="seal=i">{{ name }}</button>
        </template>
        <div v-else-if="deep && task" class="ritual">
          <b>{{ task.title }}</b>
          <div class="flow">
            <span v-for="(v, i) in task.marks" :key="i">{{ v }}</span>
          </div>
          <strong>{{ task.result }}</strong>
          <div class="moves">
            <button
              v-for="a in task.actions"
              :key="a.value"
              class="trial-move"
              :disabled="
                task.solved || !siteTrial(game, q.key, [...trial, a.value])
              "
              @click="trial.push(a.value)"
            >
              {{ a.label }}
            </button>
          </div>
          <button v-if="task.solved && q.trail.ready && game.version>=150" class="cache" @click="explore(true)">循迹寻藏</button>
          <button @click="trial.pop()" :disabled="!trial.length">退一步</button>
          <button @click="changeMode">退出深处 · 另择去留</button>
        </div>
        <template v-else>
          <button
            v-for="(name, i) in q.signs"
            :key="name"
            class="mark"
            :style="marker(q.key, i)"
            :aria-pressed="points.includes(i)"
            @click="pick(i)"
          >
            {{ points.includes(i) ? points.indexOf(i) + 1 + " · " : ""
            }}{{ name }}
          </button>
        </template>
        <div class="decision">
          <p v-if="exploring" role="status">{{ openedSeal ? "锁眼亮起。启藏须耗尽"+q.gift+"，本次不再增长"+(game.realm===2?"丹元":"修为")+"。" : seal===undefined?"循异象找出藏物处，探查不耗月。":"掌下空空，换一处再试。" }}</p>
          <p v-else-if="deep && task && task.solved">{{ q.trail.ready?"另可舍去本次所得，循迹取"+q.trail.text+"。":q.trail.lead }}{{ q.key==="eye"?"留下雷纹可循纹直入离照寻蜕。":"" }}</p>
          <p v-else-if="deep && task">
            {{
              q.key === "eye"
                ? "留下雷纹火种，日后可循纹直入离照寻蜕。"
                : "成则兼得「" + task.prize + "」，所得不越瓶颈。"
            }}{{
              game.limit - game.age <= months ? "余寿不足，请先收手。" : ""
            }}
          </p>
          <p v-else>
            {{
              seen === undefined
                ? "以神识探查三处。"+(task && q.trail.ready?q.trail.lead+"深处还有一座封藏。":"再点同处可撤回。")
                : q.reads[seen]
            }}
          </p>
          <div v-if="exploring" class="actions">
            <button @click="explore(false)">折回 · 仍可留物或炼化</button>
            <button :disabled="busy||!canTake||!openedSeal||!!q.trail.error" @click="take('cache')">以{{q.gift}}启藏 · {{months}} 月<small>{{q.trail.error || q.trail.text}}</small></button>
          </div>
          <div v-else class="actions">
            <div>
              <b>{{
                deep
                  ? task?.solved
                    ? "已成 · 择一收功"
                    : "尚未走通，可随时收手"
                  : q.technique[1]
              }}</b>
              <small
                >{{ q.previous ? q.previous + "引路 · " : ""
                }}{{ q.focus ? "定神珠护持 · " : "" }}走通 {{ months }} 月{{
                  deep ? "" : " · 误入 1 月"
                }}</small
              >
            </div>
            <button :disabled="busy || !canTake" @click="take('keep')">
              留下{{ q.gift
              }}{{
                q.gain("keep", deep)
                  ? " · " +
                    (game.realm === 2 ? "丹元" : "修为") +
                    " +" +
                    q.gain("keep", deep)
                  : ""
              }}<small
                >{{ q.benefit }} ·
                {{ q.key === "husk" ? "神游省一月" : "探幽省时" }}</small
              >
            </button>
            <button
              :disabled="busy || !canTake || !q.gain('drink')"
              @click="take('drink')"
            >
              {{
                q.gain("drink", deep)
                  ? "当场炼化 · " +
                    (game.realm === 2 ? "丹元" : "修为") +
                    " +" +
                    q.gain("drink", deep)
                  : "无法炼化"
              }}<small>{{
                q.gain("keep", deep) === q.gain("drink", deep)
                  ? "已及瓶颈 · 炼化无额外进益"
                  : "不留引路之物"
              }}</small>
            </button>
          </div>
          <small v-if="!exploring && q.solved(points)" class="next-trail">留下{{q.gift}} · {{q.trail.hint}}</small>
        </div>
      </section>
    </dialog></Teleport
  >
</template>
<style scoped>
.trail,
.hidden-site button {
  background: #0c2928ec;
  color: #ffe5a4;
  cursor: pointer;
  border: 1px solid #caaf77;
  border-radius: 4px;
  font: inherit;
  padding: 0.5em 1em;
}
.trail {
  position: absolute;
  left: 14%;
  top: 31%;
  pointer-events: auto;
  z-index: 5;
}
.trail.inline {
  position: static;
  width: 100%;
  margin-bottom: 0.45em;
  text-align: left;
}
.trail.result {
  max-width: 40%;
  line-height: 1.6;
  text-align: left;
}
.hidden-site {
  width: min(92vw, 160vh);
  aspect-ratio: 16/9;
  background: #112529;
  border: 1px solid #c9ae70;
  padding: 0;
  color: #fff3cc;
  font-size: clamp(14px, 1.32vw, 24px);
}
.hidden-site::backdrop {
  background: #011413d9;
}
section {
  position: absolute;
  inset: 0;
  background: center/cover;
}
header,
.decision {
  position: absolute;
  left: 0;
  right: 0;
  padding: 2% 3%;
  background: linear-gradient(#071c1efd, #081e20bd, transparent);
  text-shadow: 1px 2px 4px black;
}
.reflection {
  position: absolute;
  top: 21%;
  left: 74%;
  width: 13%;
  height: 36%;
  opacity: .68;
  pointer-events: none;
  mask-image: linear-gradient(black 70%, transparent);
}
.reflection img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform: scaleX(-1);
  filter: drop-shadow(0 0 9px #9edffe);
}
.reflection::after {
  content: "";
  position: absolute;
  inset: 47% auto auto 47%;
  width: 8%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fff8d9;
  box-shadow: 0 0 10px 3px #ffc962;
}
.sea-flame {
  position: absolute;
  left: 87.5%;
  top: 39%;
  width: 4%;
  height: 11%;
  background: radial-gradient(ellipse at 50% 75%, #ecffff, #36eaff 16%, #1750ff9c 34%, transparent 61%);
  border-radius: 85% 20% 60% 35%;
  transform-origin: center bottom;
  filter: drop-shadow(0 0 7px #00cfff);
}
@media (prefers-reduced-motion: no-preference) {
  .sea-flame { animation: vent 1.4s ease-in-out infinite alternate; }
  @keyframes vent { to { scale: 1.15 .75; rotate: 8deg; } }
}
.hidden-site header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.35em 1.2em;
}
header button,
header b {
  white-space: nowrap;
}
header p {
  grid-row: 2;
  grid-column: 1/-1;
  margin: 0;
  line-height: 1.5;
}
header .deeper {
  justify-self: end;
}
header b {
  font-size: 1.2em;
}
p {
  margin: 0.6em 0;
}
.decision {
  bottom: 0;
  background: #081e20ed;
}
.decision p {
  margin: 0 0 0.7em;
  color: #ffdf91;
}
.mark {
  position: absolute;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 24px #fff7b47a;
}
.hidden-site button[aria-pressed="true"] {
  background: #f7df96;
  color: #182d2a;
}
.actions {
  display: flex;
  gap: 1em;
  align-items: center;
  flex-wrap: wrap;
}
.actions > div {
  flex: 1;
  min-width: 15em;
}
small {
  display: block;
  margin-top: 0.3em;
  color: #dceada;
}
button:disabled {
  opacity: 0.68;
  cursor: default;
}
.hidden-site .deeper {
  color: #aaf2df;
  padding: 0.4em 0.9em;
}
.ritual {
  position: absolute;
  top: 47%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #0b2224f5;
  border: 1px solid #d9b075;
  width: min(80%, 37em);
  padding: 1em;
  text-align: center;
}
.ritual b,
.ritual strong {
  display: block;
  color: #ffe7ab;
}
.flow,
.moves {
  display: flex;
  justify-content: center;
  gap: 0.6em;
  margin: 0.75em auto;
}
.flow span {
  padding: 0.4em 0.8em;
  background: #244648;
  border-radius: 0.3em;
  color: #e1faff;
}
.next-trail {color:#aadfcf;margin-top:.65em}
.ritual .cache {color:#ffe4a1;background:#493a25}
.ritual .trial-move {
  background: #315445;
}
.ritual > button {
  margin: 0 0.4em;
  color: #c4dcd1;
  border-color: #78938e;
}
</style>
