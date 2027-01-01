<script setup lang="ts">
import { computed, ref, nextTick, watch } from "vue";
import { meetingNow } from "./visits/meetings";
import { names } from "./visits/record";
import type { State } from "../world";
import { profiles, reminder, type Option } from "./people";
const props = defineProps<{
  game: State;
  options: Option[];
  disabled: boolean;
}>();
const emit = defineEmits<{ go: [id: string]; pause: [] }>();
const meeting = computed(() => meetingNow(props.game));
const notice = computed(() => {
  const alert = reminder(props.game, props.options);
  return meeting.value && (!alert || alert === "来信")
    ? names[meeting.value.who]
    : alert;
});
const sheet = ref<HTMLDialogElement>(),
  open = ref(false),
  pick = ref(""),
  detail = ref<HTMLElement>();
const people = computed(() =>
  open.value ? profiles(props.game, props.options, meeting.value) : [],
);
const person = computed(
  () => people.value.find((c) => c.id === pick.value) ?? people.value[0],
);
function select(id: string) {
  pick.value = id;
  if (detail.value) detail.value.scrollTop = 0;
}
async function show() {
  if (props.disabled) return;
  emit("pause");
  open.value = true;
  select(people.value[0]?.id ?? "");
  await nextTick();
  sheet.value?.showModal();
}
function close() {
  sheet.value?.close();
  open.value = false;
}
function visit(a: Option) {
  if (props.disabled || a.blocked || !person.value?.reply.includes(a)) return;
  close();
  emit("go", a.id);
}
function move(e: KeyboardEvent) {
  if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
  e.preventDefault();
  const i = people.value.findIndex((c) => c.id === pick.value),
    n = people.value.length;
  select(people.value[(i + (e.key === "ArrowDown" ? 1 : -1) + n) % n]!.id);
  sheet.value?.querySelector<HTMLButtonElement>("[aria-pressed=true]")?.focus();
}
watch(
  () => props.game,
  () => {
    if (open.value) close();
  },
);
</script>
<template>
  <button
    data-people
    :data-visit="meeting?.at"
    :title="meeting ? meeting.place + ' · ' + meeting.line : undefined"
    :disabled="disabled"
    :class="{ mail: notice }"
    @click="show"
  >
    {{ meeting?.at === "feet" || meeting?.at === "bell" ? "来访" : "故人" }}{{ notice ? " · " + notice : "" }}
  </button>
  <Teleport to="body">
    <dialog
      ref="sheet"
      aria-label="故人往来"
      @keydown.esc.stop.prevent="close"
      @close="open = false"
    >
      <template v-if="open">
        <div class="top">
          <strong>故人往来</strong><span>第 {{ game.month }} 月</span
          ><button @click="close">收起</button>
        </div>
        <div class="pages" v-if="person">
          <nav aria-label="故人" @keydown="move">
            <button
              v-for="c of people"
              :key="c.id"
              :data-contact="c.id"
              :aria-pressed="person.id === c.id"
              @click="select(c.id)"
            >
              {{ c.title.split(" · ")[0]
              }}<small v-if="c.due || c.voice || c.reply.length">{{
                c.id === meeting?.who
                  ? "新"
                  : c.due
                    ? "约"
                    : c.voice
                      ? "信"
                      : "访"
              }}</small>
            </button>
          </nav>
          <article ref="detail">
            <h2>{{ person.title }}</h2>
            <p v-if="person.due" class="due">{{ person.due }}</p>
            <section
              v-if="person.id === meeting?.who && meeting"
              class="encounter"
              :key="meeting.at"
            >
              <img
                v-if="meeting.portrait"
                :src="'/art/' + meeting.portrait + '.webp'"
                alt=""
              />
              <div>
                <small>{{ meeting.place }}</small
                >{{ meeting.line }}
              </div>
            </section>
            <blockquote v-if="person.voice && person.id !== meeting?.who">
              {{ person.voice }}
            </blockquote>
            <template v-for="(a, i) in person.reply" :key="a.id">
              <button
                :data-reply="a.id"
                :disabled="disabled || !!a.blocked"
                @click="visit(a)"
              >
                {{ a.text }}<span v-if="a.months"> · {{ a.months }} 月</span
                ><small v-if="a.hint">{{ a.hint }}</small
                ><small class="due" v-if="a.blocked">{{ a.blocked }}</small>
              </button>
              <blockquote
                v-if="i === 1 && person.voice && person.id === meeting?.who"
              >
                {{ person.voice }}
              </blockquote>
            </template>
            <p v-if="person.news">{{ person.news }}</p>
            <p v-if="person.past" class="past">{{ person.past }}</p>
            <p v-if="!person.news && !person.past && !person.reply.length">
              信笺上只有旧时落款，近来未得音讯。
            </p>
          </article>
        </div>
        <p v-else>行囊里还没有故人的书信。</p>
      </template>
    </dialog>
  </Teleport>
</template>
<style scoped>
.encounter {
  display: flex;
  align-items: center;
  gap: 0.75em;
  margin: 0 0 0.85em;
  padding: 0.65em 0.85em;
  background: linear-gradient(105deg, #b9ae7140, #43685820);
  border-left: 2px solid #c6a76a;
  color: #fcf1d0;
}
.encounter small {
  color: #f0cf8e;
  margin-bottom: 0.3em;
  letter-spacing: 0.08em;
}
.encounter img {
  width: 21%;
  height: 7em;
  object-fit: cover;
  object-position: center top;
  mask-image: linear-gradient(black 74%, transparent);
}
@media (prefers-reduced-motion: no-preference) {
  .encounter {
    animation: receive 0.2s ease-out;
  }
  @keyframes receive {
    from {
      opacity: 0.3;
    }
    to {
      opacity: 1;
    }
  }
}

button[data-people] {
  color: inherit;
  font: inherit;
  border: 1px solid #b99f6869;
  background: #0f302edb;
  border-radius: 4px;
  padding: 0.32em 0.85em;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: none;
}
button[data-people]:is(:hover, :focus-visible) {
  background: #34564a;
  outline: 1px solid #f8d999;
}
button.mail {
  color: #ffe1a0;
  border-color: #d8b371;
}
dialog {
  width: min(820px, 94vw);
  max-height: 90dvh;
  background: linear-gradient(135deg, #163331, #071d20 73%);
  color: #f7efda;
  border: 1px solid #b89e65;
  border-radius: 7px;
  padding: clamp(12px, 2vw, 28px);
  box-sizing: border-box;
  box-shadow: 0 16px 68px #0009;
  font-family: "Songti SC", "SimSun", serif;
  font-size: clamp(15px, 1.15vw, 19px);
  line-height: 1.75;
  margin: auto;
}
dialog::backdrop {
  background: #020e11a8;
}
.top,
.pages,
nav button {
  display: flex;
  align-items: center;
  gap: 1em;
}
.top {
  border-bottom: 1px solid #c6ab714f;
  padding-bottom: 0.8em;
  margin-bottom: 1em;
}
.top strong {
  font-size: 1.25em;
  letter-spacing: 0.16em;
  color: #ffe0a1;
}
.top button {
  margin-left: auto;
}
.pages {
  align-items: stretch;
  height: min(57dvh, 480px);
}
nav,
article {
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #948461 transparent;
  overscroll-behavior: contain;
}
nav {
  width: clamp(98px, 26%, 177px);
  border-right: 1px solid #b79c6055;
  padding-right: 0.6em;
}
article {
  flex: 1;
  padding: 0 0.6em 1em;
}
h2 {
  font-size: 1.17em;
  color: #ffdfa0;
  margin: 0 0 0.6em;
}
dialog button {
  font: inherit;
  cursor: pointer;
  background: #22403a;
  color: #fff3cf;
  border: 1px solid #d2b56e59;
  border-radius: 4px;
  box-shadow: none;
  padding: 0.35em 0.8em;
  text-align: left;
}
nav button,
article button {
  width: 100%;
  margin-bottom: 0.42em;
}
nav button {
  background: none;
  border-color: transparent;
  justify-content: space-between;
  gap: 0.25em;
  padding: 0.45em;
}
dialog button:hover:enabled,
dialog button:focus-visible,
dialog button[aria-pressed="true"] {
  background: #35564b;
  border-color: #ddb971;
  outline: none;
}
dialog button:disabled {
  cursor: default;
  opacity: 0.75;
}
small {
  display: block;
  color: #c1d7c6;
  line-height: 1.5;
}
nav small,
.due {
  color: #fbd48e;
}
blockquote {
  margin: 0.8em 0;
  color: #ecdfbd;
}
.past {
  border-top: 1px solid #b79c6055;
  padding-top: 0.7em;
  color: #c2d6cd;
}
</style>
