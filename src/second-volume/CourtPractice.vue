<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { moves } from "../combat";
import { courtPosition } from "../high-realms/court-play";
import { courtForm, formNames } from "../high-realms/court-record";
import { browseActions } from "../presentation/field-controls";
import { dressedSheet, hasTechniqueSheets, techniqueSheets } from "../scene2d/combat/rival-poses";
import { peerArtAt, sceneFigure } from "./attire";
import CourtTrial from "./CourtTrial.vue";

type Action = { id: string; text: string; hint: string; blocked: string };
const props = defineProps<{ game: State; actions: readonly Action[]; locked: boolean }>();
const emit = defineEmits<{ take: [id: string] }>();
const view = computed(() => courtPosition(props.game));
const frame = computed(() => {
  const { at, f, reverse, picked, turn, move } = view.value;
  const live = at === "receive" || at === "result";
  const exchange = f && at !== "start" ? f.turns[turn] : undefined;
  const watching = !!exchange && !live;
  const play = !!exchange && (at.startsWith("watch") || at.startsWith("other") || at === "release" || at === "result");
  const hero = live || !exchange ? "nascent" : picked("duelGold") ? "golden" : "nascent";
  const form = live || !exchange ? courtForm(props.game) : f!.form;
  const gesture = at === "cast" || at === "mirror" ? (picked("duelCastBlade") ? "blade" : "breath")
    : live ? ({ guard: "spring", strike: "blade", discern: "breath" } as const)[move]
    : form === "still" || form === "clear" ? "breath" : form;
  const portrait = exchange && f && peerArtAt(f.realm === 3 ? "元婴" : "金丹", f.name, "ready");
  const sheet = exchange && f && dressedSheet(f.name, portrait);
  const foe = sheet && hasTechniqueSheets(f!.name) ? techniqueSheets(sheet)[exchange!.response] : sheet;
  const image = "/art/hero-life/" + hero;
  const trace = at === "cast" || at === "mirror";
  const guest = !exchange && !trace && view.value.present && sceneFigure(props.game, "贺崇");
  return {
    live, exchange, watching, play, reverse, foe, portrait, trace, guest,
    player: image + "-" + gesture + ".webp",
    idle: image + "-idle.webp",
    title: live ? "今日 · " + formNames[form] : exchange
      ? Math.floor(f!.age / 12) + "岁 · " + formNames[form] : "",
    action: live ? (play ? moves[move] : "凝神待招") : play ? exchange?.name : "",
    spectator: watching || (trace && !picked("duelFollow")),
    mirrored: reverse && (watching || live || trace),
  };
});
function take(a: Action) {
  if (!props.locked && !a.blocked) emit("take", a.id);
}
</script>

<template>
  <CourtTrial v-if="view.f && (view.at.startsWith('shelter') || view.at==='receive')"
    :game="game" :locked="locked" :gold="view.picked('duelGold')" :round="Number(view.at.slice(7)) || 0"
    @finish="emit('take', $event)" />
  <div v-else class="court-practice" :data-at="view.at" :class="{ reversed: frame.mirrored }">
    <div class="ring" :key="view.at + view.move" :class="{ clash: frame.play, trace: frame.trace }" aria-hidden="true">
      <div v-if="frame.spectator" class="actor observer">
        <img src="/art/hero-life/nascent-idle.webp" alt="" />
        <span>今日的你</span>
      </div>
      <div class="actor hand" :class="{ memory: frame.watching || frame.trace, alone: !frame.guest && !frame.foe && !frame.portrait }">
        <i v-if="frame.play || frame.trace" :style="{ backgroundImage: 'url(' + frame.player + ')' }" />
        <img v-else :src="frame.idle" alt="" />
        <span v-if="frame.title">{{ frame.title }}<b v-if="frame.action">{{ frame.action }}</b></span>
      </div>
      <div v-if="(frame.foe || frame.portrait) && frame.exchange" class="actor foe memory">
        <img v-if="!frame.foe" :src="frame.portrait" alt="" />
        <i v-else :style="{ backgroundImage: 'url(' + frame.foe + ')' }" />
        <span>{{ view.f?.name }} · {{ view.f?.realm === 3 ? "元婴" : "金丹" }}<b>{{ frame.exchange.enemy }}</b></span>
      </div>
      <div v-else-if="frame.guest" class="actor foe">
        <img :class="{ flip: frame.guest.mirror }" :src="frame.guest.src" alt="" />
      </div>
      <div v-if="frame.play" class="burst" />
    </div>
    <div role="group" aria-label="北台" class="gestures"
      @keydown.left.stop="browseActions($event, -1)" @keydown.up.stop="browseActions($event, -1)"
      @keydown.right.stop="browseActions($event, 1)" @keydown.down.stop="browseActions($event, 1)">
      <button v-for="a in actions" :key="a.id" :data-step="a.id"
        type="button" :disabled="locked || !!a.blocked" @click="take(a)">
        {{ a.text }}<small v-if="a.blocked || a.hint">{{ a.blocked || a.hint }}</small>
      </button>
    </div>
  </div>
</template>

<style scoped>
.court-practice {
  position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden;container-type:size;
  background:linear-gradient(transparent 70%,#071b2380 98%);
}
.ring {position:absolute;inset:0;animation:emerge .48s ease-out both}
.actor {
  position:absolute;bottom:22%;width:0;height:min(39cqh,21cqw);
  filter:drop-shadow(0 4px 5px #10111a80);
}
.hand {left:34%}
.foe {left:66%}
.hand.alone {left:46%}
.actor::before {
  content:"";position:absolute;width:12cqw;height:3cqh;bottom:-1%;translate:-50%;
  background:radial-gradient(ellipse,#18221eb3,transparent 68%);
}
.actor :is(img,i) {
  position:absolute;bottom:0;left:0;height:100%;max-width:none;translate:-50% 0;
  width:auto;display:block;object-fit:contain;
}
.actor i {aspect-ratio:2;background-size:200% 200%;background-repeat:no-repeat}
.actor img.flip, .reversed .observer img, .reversed .trace .hand i {scale:-1 1}
.reversed .ring:not(.trace) .hand {height:min(37cqh,20cqw);bottom:23%}
.reversed .foe {height:min(41cqh,22cqw);bottom:21%}
.memory :is(i,img) {
  opacity:.91;filter:saturate(.72) brightness(1.15) drop-shadow(0 0 9px #96faef99);
}
.observer {left:12%;height:min(45cqh,24cqw);bottom:17%;z-index:2}
.reversed .observer {left:88%}
.trace .hand.alone {left:59%}
.reversed .trace .hand {left:41%}
.actor span {
  position:absolute;bottom:100%;left:0;translate:-50% 0;text-align:center;white-space:nowrap;
  background:linear-gradient(90deg,transparent,#092228cc 18% 82%,transparent);
  color:#fdedc7;padding:.25em 2em;font-size:clamp(13px,2.3cqh,23px);
  line-height:1.35;text-shadow:0 1px 4px #000;
}
.actor b {display:block;color:#c8fff3;font-weight:500}
.observer span {font-size:clamp(12px,2cqh,20px)}
.burst {
  position:absolute;left:50%;bottom:39%;width:20cqw;aspect-ratio:1;translate:-50% 50%;
  background:radial-gradient(ellipse,#fffcde,#f1d99440 32%,transparent 66%);
  mix-blend-mode:screen;opacity:0;animation:glint 1.1s ease-out both;
}
.clash .actor i,.trace i {animation:stroke 1.15s step-end both}
.clash .hand,.clash .foe {animation:close-in 1.15s ease-in-out both}
.hand {--step:6cqw}
.foe {--step:-6cqw}
.gestures {
  display:flex;align-items:center;justify-content:center;gap:3cqw;
  position:absolute;inset:82% 3% 3%;
}
.gestures button {
  pointer-events:auto;min-width:17cqw;max-width:40cqw;min-height:7cqh;padding:.55em 1.5em;
  border:1px solid #c1a973b3;border-radius:4px;font:inherit;font-size:clamp(14px,2.75cqh,26px);
  color:#fff3d3;background:linear-gradient(#213e3fef,#102226f5);box-shadow:0 4px 12px #0c131960;
  cursor:pointer;letter-spacing:.06em;line-height:1.4;
}
.gestures button:is(:hover,:focus-visible):enabled {
  background:linear-gradient(#406060,#1c3638);border-color:#ffe2a6;
  outline:1px solid #ffdc88;outline-offset:3px;
}
.gestures button:disabled {cursor:default}
.gestures small {display:block;color:#bde2d6;font-size:.77em;letter-spacing:.015em}
.gestures:has(button:nth-child(4)) {gap:1.5cqw}
.gestures:has(button:nth-child(4)) button {padding-inline:.85em;font-size:clamp(14px,2.45cqh,24px)}
/* The two figures are also the hit targets for choosing a vantage point. */
[data-at="place"] .gestures {inset-inline:18%;gap:0;justify-content:space-around}
[data-at="place"] button {position:relative}
[data-at="place"] button::before {
  content:"";position:absolute;bottom:100%;left:50%;translate:-50% 0;width:17cqw;height:48cqh;
}
.court-practice:has([data-step="road-duelNear"]:is(:hover,:focus-visible)) .hand,
.court-practice:has([data-step="road-duelAcross"]:is(:hover,:focus-visible)) .foe {
  filter:drop-shadow(0 0 8px #ffe29cba);
}
@keyframes emerge {from{opacity:.35}}
@keyframes close-in {0%,100%{translate:0}40%,56%{translate:var(--step)}}
@keyframes stroke {
  0%{background-position:0 0}22%{background-position:100% 0}
  39%{background-position:0 100%}72%,100%{background-position:100% 100%}
}
@keyframes glint {0%,35%,100%{opacity:0;scale:.25}48%{opacity:.94;scale:.85}68%{opacity:0;scale:1.5}}
@media (prefers-reduced-motion:reduce){
  .ring,.ring .actor,.ring .actor i,.ring .burst {animation:none}
  .clash .actor i,.trace i {background-position:0 100%}
}
</style>
