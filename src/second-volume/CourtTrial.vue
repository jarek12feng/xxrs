<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, toRaw, watch } from "vue";
import type { State } from "../world";
import { moves } from "../combat";
import { courtForm, formNames } from "../high-realms/court-record";
import { bout, courtTrial } from "../high-realms/court-trial";
import { opponentRealmName } from "../realm-pressure";
import { peerArtAt } from "./attire";
import { dressedSheet, hasTechniqueSheets, techniqueSheets } from "../scene2d/combat/rival-poses";
import { useRoadSound } from "./road-sound";

const props = defineProps<{ game: State; locked: boolean; gold: boolean; round: number }>();
const emit = defineEmits<{ finish: [id: string] }>();
const root = ref<HTMLElement>();
const sound = useRoadSound();
const gold = ref(props.gold);
const selected = ref(props.round);
const recording = computed(() => toRaw(props.game).high!.court!);
const f = computed(() => (gold.value ? recording.value.gold : recording.value.north)!);
const alternate = computed(() => (gold.value ? recording.value.north : recording.value.gold));
const art = computed(() => formNames[courtForm(props.game)]);
let trial = courtTrial(toRaw(props.game), f.value, selected.value);
const battle = shallowRef(trial.view());
const hover = ref("");
const page = ref(0);
const flash = ref(0);
const last = computed(() => battle.value.log.at(-1));
const playing = computed(() => flash.value > 0 && last.value && !last.value.automatic);
const incoming = computed(() => battle.value.log.filter(a => !a.automatic).reduce((sum, a) => sum + a.stroke.incoming, 0));
const old = computed(() => f.value.turns[selected.value]!);
const oldHurt = computed(() => f.value.turns.slice(selected.value).reduce((sum, t) => sum + t.incoming, 0));
const alreadyEnded = computed(() => !battle.value.threat && battle.value.log.every(a => a.automatic));
const auto = computed(() => battle.value.actions.find(a => a.id === "auto"));
const actions = computed(() => battle.value.actions.filter(a => a.id !== "auto"));
const visible = computed(() => actions.value.slice(page.value * 5, page.value * 5 + 5));
const advice = computed(() => {
  const a = battle.value.actions.find(a => a.id === hover.value);
  if (!a) return battle.value.threat?.sign || "察看对方起势。基础招回灵，功法、法宝可接续出招。";
  return [a.text, a.advice, a.prediction || a.hint].filter(Boolean).join("　");
});
const result = computed(() => {
  if (alreadyEnded.value) return "还没走到这一合，推演已见分晓。可从前一合再来。";
  if (battle.value.status === "loss") return "旧影散了。退回一步，试试另一种接法。";
  if (!incoming.value) return "你撤去护体灵光。他低头看了看，两袖完好。";
  if (!oldHurt.value) return "那年他毫发无伤。你刚要再往前走，他已抢先一步，挡在你身前。";
  return incoming.value < oldHurt.value ? "你替他卸去了几分力道。这一回，他站得比那年稳。"
    : "胜负已分。你回过头，那年的自己还站在原处，手里攥着半截衣袖。";
});
const actors = computed(() => {
  const who = f.value;
  const portrait = peerArtAt(who.realm === 3 ? "元婴" : "金丹", who.name, "ready");
  const sheet = dressedSheet(who.name, portrait);
  const stroke = last.value?.stroke;
  const tell = playing.value ? stroke?.response : battle.value.threat?.response;
  const pose = sheet && hasTechniqueSheets(who.name) && tell ? techniqueSheets(sheet)[tell] : sheet;
  const gesture = stroke?.move === "guard" ? "spring" : stroke?.move === "discern" ? "breath" : "blade";
  return { portrait, pose, player: "/art/hero-life/nascent-" + gesture + ".webp" };
});
function focus(action = "[data-cast]") {
  void nextTick(() => {
    const target = root.value?.querySelector<HTMLElement>(action + ":enabled");
    target?.focus({ preventScroll: true });
    hover.value = target?.dataset.cast ?? "";
  });
}
function reset(round: number, change = false) {
  if (props.locked) return;
  if (change) gold.value = !gold.value;
  selected.value = round;
  trial = courtTrial(toRaw(props.game), f.value, round);
  battle.value = trial.view();
  flash.value = page.value = 0;
  hover.value = "";
  sound("stone-echo");
  focus(battle.value.threat ? "[data-cast]" : "[data-retry]");
}
function play(id: string) {
  if (props.locked || !trial.play(id)) return;
  battle.value = trial.view();
  flash.value++;
  page.value = 0;
  hover.value = "";
  sound(last.value!.stroke.move);
  focus(battle.value.threat ? "[data-cast]" : "[data-retry]");
}
function undo() {
  if (props.locked || !playing.value) return;
  const previous = battle.value.log.filter(a => !a.automatic).slice(0, -1);
  reset(selected.value);
  for (const a of previous) trial.play(a.id);
  battle.value = trial.view();
}
function finish() {
  if (props.locked) return;
  emit("finish", gold.value === props.gold ? "road-duelPart" : gold.value ? "road-duelForgetNorth" : "road-duelForgetGold");
}
function key(e: KeyboardEvent) {
  if (props.locked) return;
  if (e.key === "Escape") {
    e.preventDefault();
    focus("[data-leave]");
    return;
  }
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  const buttons = [...root.value!.querySelectorAll<HTMLButtonElement>("button:enabled")];
  const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
  const shift = ["ArrowUp","ArrowLeft"].includes(e.key) ? -1 : 1;
  buttons[(at + shift + buttons.length) % buttons.length]?.focus({ preventScroll: true });
}
watch(() => props.locked, locked => { if (!locked) focus(); }, { immediate: true });
</script>

<template>
  <section ref="root" class="court-trial" aria-label="一念护身" @keydown.stop="key">
    <header class="life mine">
      <strong>今日 · {{ art }}</strong><span>灵力 {{ battle.mana }}</span>
      <meter :max="battle.maxHp" min="0" :value="battle.hp" aria-label="己方气血" />
      <small>气血 {{ battle.hp }} / {{ battle.maxHp }}　敛至{{ opponentRealmName(f) }}</small>
    </header>
    <header class="life rival">
      <strong>{{ f.name }} · {{ opponentRealmName(f) }}</strong><span>灵力 {{ battle.foeMana }}　蓄势 {{ battle.charge }}</span>
      <meter :max="battle.maxEnemy" min="0" :value="battle.enemy" aria-label="对方气血" />
      <small>气血 {{ battle.enemy }} / {{ battle.maxEnemy }}　法宝余 {{ battle.uses }} 次</small>
    </header>
    <div class="warning" aria-live="polite">
      <strong v-if="battle.threat">第 {{ battle.round + 1 }} 合　{{ battle.threat.tool }}</strong>
      <strong v-else>{{ battle.status === 'win' ? '胜 · 旧影犹在' : '旧影散去' }}</strong>
      <span>{{ battle.threat?.tell || result }}</span>
    </div>
    <div :key="flash" aria-hidden="true" class="ring" :class="{ playing, lost:battle.status==='loss', won:battle.status==='win', protect:playing && !oldHurt && incoming }">
      <img class="young" :src="'/art/hero-life/' + (gold ? 'golden' : 'nascent') + '-idle.webp'" alt="" />
      <div class="player">
        <i v-if="playing" :style="{backgroundImage:'url('+actors.player+')'}" />
        <img v-else src="/art/hero-life/nascent-idle.webp" alt="" />
      </div>
      <div class="enemy">
        <i v-if="actors.pose" :style="{backgroundImage:'url('+actors.pose+')'}" />
        <img v-else :src="actors.portrait" alt="" />
      </div>
      <div v-if="playing" class="flame" @animationend="!locked && sound('blade-ring',.28)" />
    </div>
    <aside class="former">
      <b>{{ Math.floor(f.age / 12) }} 岁 · {{ bout[f.source] }}</b>
      <span>从第 {{ selected + 1 }} 合护他</span>
      <span>{{ old.enemy }} → {{ old.name }}</span>
      <span>{{ old.incoming ? '当时承伤 ' + old.incoming : '当时毫发无伤' }}</span>
      <button v-if="alternate" :disabled="locked" @click="reset(0, true)">换战 · {{ bout[alternate.source] }}</button>
    </aside>
    <aside class="seek">
      <b>回到旧战</b>
      <div>
        <button v-for="(t,i) of f.turns" :key="i" :disabled="locked" :aria-pressed="i===selected"
          :title="t.enemy+' · 当时承伤 '+t.incoming" :aria-label="'第'+(i+1)+'合 '+t.enemy+' 当时承伤'+t.incoming"
          :class="{wounded:t.incoming}" @click="reset(i)">{{ i + 1 }}</button>
      </div>
      <small>{{ f.turns.some(t => t.incoming) ? "朱点处，他受过伤" : "点选介入的一合" }}</small>
    </aside>
    <div class="report" aria-live="polite">
      <template v-if="playing && last">{{ last.stroke.name }} 应 {{ last.stroke.enemy }}　破敌 {{ last.stroke.damage }}　承伤 {{ last.stroke.incoming }}　·　护他至今承伤 {{ incoming }}</template>
      <template v-else>{{ selected ? '前 '+selected+' 合照旧势推演，从此刻起，你替他出手。' : oldHurt ? '借今日功法推演，护他少受一分伤。' : '那年他未受伤。敛去境界之威，你可还能护他周全？' }}不伤真身，不改往事。</template>
    </div>
    <div v-if="battle.threat" class="commands">
      <div class="preview">{{ advice }}</div>
      <div class="casts" @mouseleave="hover=''">
        <button v-for="a in visible" :key="a.id" :data-cast="a.id" :disabled="locked"
          @focus="hover=a.id" @mouseenter="hover=a.id" @click="play(a.id)">{{ a.text }}</button>
        <button v-if="actions.length>5" :disabled="locked" @click="page=(page+1)%Math.ceil(actions.length/5); hover=''; focus()">
          {{ page ? '换招' : '更多招式' }} {{ page+1 }}/{{ Math.ceil(actions.length/5) }}
        </button>
      </div>
    </div>
    <div v-else-if="alreadyEnded" class="commands end">今日的出手已与当年不同，第 {{ battle.round }} 合便分出了胜负。</div>
    <div v-else class="commands end">
      <span>{{ selected ? '从第 '+(selected+1)+' 合起' : '从起手算起' }}，当年承伤 {{ oldHurt }}　·　亲自护他承伤 {{ incoming }}</span>
      <small v-if="last && battle.status==='loss'">方才「{{ last.stroke.enemy }}」可用{{ moves[last.stroke.response] }}应对。</small>
    </div>
    <div class="tools">
      <button v-if="auto" :disabled="locked" @click="play('auto')">顺势一招</button>
      <button v-if="playing" :disabled="locked" @click="undo">退回一合</button>
      <button v-if="alreadyEnded" data-retry :disabled="locked" @click="reset(battle.round-1)">回到第 {{ battle.round }} 合</button>
      <button v-else data-retry :disabled="locked" @click="reset(selected)">从介入处重试</button>
      <button data-leave :disabled="locked" @click="finish">{{ battle.status === 'win' ? '收回分念，回剑架旁' : '退开，任他走完' }}</button>
    </div>
  </section>
</template>

<style scoped>
.court-trial{position:absolute;inset:0;z-index:6;container-type:size;overflow:hidden;color:#fff1d3;text-shadow:0 2px 5px #08131d;background:linear-gradient(#08212966,transparent 40%,#071a2466 63%,#071a24ed 88%);font-size:clamp(13px,2.45cqh,26px)}
.life,.warning,.former,.seek,.commands,.report,.tools{position:absolute;z-index:1}
.life{top:5%;width:27%;display:flex;justify-content:space-between;flex-wrap:wrap;gap:.22em;padding:.55em .95em;background:#091e26ce;border-radius:5px}
.mine{left:3%;--bar:#91e4c4}.rival{right:3%;--bar:#e9ac7e}
.life span,.life small,.seek small,small{font-size:.82em;color:#d3e4db}
.life meter{appearance:none;height:.45em;width:100%;background:#0b141f}
meter::-webkit-meter-bar{background:#0b141f;border:none}meter::-webkit-meter-optimum-value{background:var(--bar)}
.warning{inset:11% 32% auto;display:grid;text-align:center;padding:.35em .6em;background:linear-gradient(90deg,transparent,#091e26dd 14% 86%,transparent);line-height:1.42}
.warning strong,.former b,.seek b{color:#f6d08e}
.ring{position:absolute;inset:0;pointer-events:none}
.young,.player,.enemy{position:absolute;height:37%;bottom:36%;filter:drop-shadow(0 5px 4px #0a182690)}
.young{height:30%;left:24%;bottom:41%;translate:-50%;opacity:.8;filter:drop-shadow(0 0 9px #b1fbff)}
.player{left:36%;--dash:6cqw}.enemy{left:65%;--dash:-7cqw}
.ring :is(i,.player img,.enemy img){position:absolute;bottom:0;translate:-50%;height:100%;width:auto;max-width:none;display:block}
.ring i{aspect-ratio:2;background-size:200% 200%;background-repeat:no-repeat}
.playing :is(.player,.enemy){animation:advance .82s ease-out both}
.playing i{animation:swing .82s step-end both}
.won .enemy,.lost .young{opacity:.22;animation:withdraw 1.2s ease-out both}
.won.playing .enemy{animation:advance .82s ease-out both,withdraw 1.2s ease-out both}
.won.protect .young{left:50%;height:35%;bottom:37%;animation:protect 1.4s ease-out both}
.flame{position:absolute;left:50%;top:45%;width:19cqw;aspect-ratio:1;translate:-50% -50%;background:radial-gradient(ellipse,#fffee1,#ffe4a440 33%,transparent 68%);mix-blend-mode:screen;animation:glint .38s both}
.former,.seek{top:24%;padding:.75em;display:grid;gap:.5em;text-align:center;font-size:.87em;background:#0b232cdb;border-radius:5px}
.former{left:2%;width:17%;font-size:.82em}.seek{right:3%;width:15%}.seek div{display:grid;grid-template-columns:repeat(3,1fr);gap:.27em}
.seek button{position:relative}.seek .wounded:after{content:"";position:absolute;right:12%;top:14%;background:#ffa287;box-shadow:0 0 6px #db623d;border-radius:50%;width:.35em;aspect-ratio:1}
.seek [aria-pressed=true]{background:#625238;border-color:#ffd696}
.report{inset:auto 9% 29%;text-align:center;padding:.33em;background:linear-gradient(90deg,transparent,#0b232ee6 12% 88%,transparent)}
.commands{inset:72% 2% 10%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.48em}
.preview{font-size:.92em;color:#d4f3e7;line-height:1.4;text-align:center}
.casts,.tools{display:flex;justify-content:center;gap:.85em}
.tools{inset:auto 2% 2.1%;font-size:.86em}
.court-trial button{cursor:pointer;pointer-events:auto;font:inherit;color:#fff3d3;background:linear-gradient(#254246f5,#0d242ef7);border:1px solid #cca968ad;padding:.46em 1em;border-radius:4px;line-height:1.3}
.court-trial button:is(:hover,:focus-visible):enabled{outline:2px solid #f3cf86;outline-offset:2px;background:#385654}
.court-trial button:disabled{cursor:default}
.casts button{min-width:11cqw;max-width:21cqw;padding-inline:.68em}.court-trial .seek button{padding:.28em .08em}
.tools button{background:#12293580;border-color:#8cb5b555}.tools button:last-child{color:#ffe0a2}
@keyframes advance{0%,100%{translate:0}40%,54%{translate:var(--dash)}}
@keyframes withdraw{0%,45%{opacity:1}100%{opacity:.22}}
@keyframes protect{0%,35%{left:24%;bottom:41%;height:30%}48%{opacity:0;left:24%}49%{opacity:0;left:48%}100%{opacity:.9}}
@keyframes swing{0%{background-position:0 0}23%{background-position:100% 0}39%{background-position:0 100%}76%,100%{background-position:100% 100%}}
@keyframes glint{0%,65%,100%{opacity:0;scale:.18}87%{opacity:1;scale:1}}
@media(prefers-reduced-motion:reduce){.ring :is(.player,.enemy,i,.flame),.ring .young,.won.protect .young,.won.playing .enemy{animation:none}.playing i{background-position:0 100%}.flame{display:none}}
</style>
