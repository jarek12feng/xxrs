<script setup lang="ts">
import { stoneVisit } from "../qi-journey/breath-stone";
import { floodError } from "../qi-journey/high-water";
import { activityInterruption } from "../scene-activity";
import { letterDesk, accessibleChapter } from "./desk";
import type { StoryChapter } from "../scene2d/story-routing";
import { commitmentTiming } from "./digest";
import { messageLead } from "./leads";
import PersonalContacts from "./PersonalContacts.vue";
import { computed, onMounted, ref, watch } from "vue";
import type { Intent, State } from "../world";
import {
  correspondenceQuote,
  messageStatus,
  type CorrespondenceAction,
} from "./rules";
import { messageThreads, correspondenceThread, commitments } from "./view";
import { messageSources } from "./sources";
import { messageKinds, type Letter, type MessageKind } from "./state";
const props = defineProps<{ game: State; busy: boolean; initialLetter?: string; inbox?: ReturnType<typeof letterDesk> }>();
const emit = defineEmits<{
  act: [intent: Intent];
  caravan: [];
  chapter: [id: StoryChapter];
  navigate: [destination: Letter["destination"] | "cartBoard"];
}>();
function atCaravan(id:string) {
  const available = id === "flood:ford" ? !floodError(props.game) : id.startsWith("stone:") && stoneVisit(props.game);
  return available && !activityInterruption(props.game);
}
const names: Record<MessageKind, string> = {
  rumor: "坊间传闻",
  news: "人物与世事",
  opportunity: "机缘风声",
  notice: "会讯通知",
  invitation: "邀约",
  request: "求助",
  reply: "往来回音",
};
const filter = ref<"current" | "past" | "people" | "archive" | "all" | "unread" | "read" | "followed" | MessageKind>(props.game.realm ? "current" : "all");
const page = ref(0);
const selected = ref("");
const threadsPerPage = 4;
const letters = computed(() => props.game.correspondence.letters);
function matches(l: Letter) {
  switch (filter.value) {
    case "current":
    case "all": return true;
    case "people": return l.reliability === "personal" || l.kind === "reply";
    case "archive": return l.response !== "none" || l.expires !== null && l.expires <= props.game.month;
    case "unread": return !l.read;
    case "read": return l.read;
    case "followed": return l.followed;
    default: return l.kind === filter.value;
  }
}
const desk = computed(() => props.inbox ?? letterDesk(props.game));
const past = computed(() => {
  const currentIds = new Set(desk.value.current.map(group => group.id));
  return desk.value.threads.filter(group => !currentIds.has(group.id));
});
const filtered = computed(() => {
  if (filter.value === "current") return desk.value.current;
  if (filter.value === "past") return past.value;
  if (filter.value === "all") return desk.value.threads;
  return desk.value.threads.flatMap(group => {
    const latest = group.letters.filter(matches).at(-1);
    return latest ? [{...group, latest}] : [];
  });
});
const route = computed(() => desk.value.leads.find(x => x.letter.id === selected.value));
const suggestions = computed(() => desk.value.leads.filter(x => !desk.value.urgent.includes(x.letter)));
const pages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / threadsPerPage)),
);
const visible = computed(() =>
  filtered.value.slice(page.value * threadsPerPage, (page.value + 1) * threadsPerPage),
);
const highlights = computed(() => desk.value.urgent);
const appointments = computed(() => commitments(props.game));
const threadLetters = computed(() =>
  letters.value.filter(
    (l) => correspondenceThread(l.id) === correspondenceThread(selected.value),
  ),
);
function openThread(group: ReturnType<typeof messageThreads>[number]) {
  open(group.latest);
}
const lead = computed(() =>
  current.value ? messageLead(props.game, current.value) : "",
);
const current = computed(() =>
  letters.value.find((l) => l.id === selected.value),
);
const awaitingSurveyReply = computed(() => current.value?.kind === "invitation" &&
  current.value.id.startsWith("su-agenda:") && current.value.response === "none");
watch(filter, () => {
  page.value = 0;
}, { flush: "sync" });
watch(pages, (n) => {
  page.value = Math.min(page.value, n - 1);
});
function act(action: CorrespondenceAction) {
  emit("act", { type: "correspondence", action });
}
function open(l: Letter) {
  selected.value = l.id;
  if (!l.read) act({ kind: "read", letter: l.id });
}
function error(kind: "accept" | "decline" | "confirm") {
  return current.value
    ? correspondenceQuote(props.game, { kind, letter: current.value.id })
    : "";
}
onMounted(() => {
  const initial = letters.value.find(l => l.id === props.initialLetter);
  if (initial && !props.busy) {
    if (!filtered.value.some(g => g.id === correspondenceThread(initial.id))) filter.value = "all";
    const thread = filtered.value.findIndex(group => group.id === correspondenceThread(initial.id));
    page.value = Math.floor(Math.max(0, thread) / threadsPerPage);
    open(initial);
    return;
  }
  const known = new Set(letters.value.map((l) => l.id));
  if (
    !correspondenceQuote(props.game, { kind: "collect" }) &&
    messageSources(props.game).some((l) => !known.has(l.id))
  )
    act({ kind: "collect" });
});
</script>
<template>
  <section class="correspondence" :class="{ 'survey-invitation': awaitingSurveyReply }" aria-label="传讯与旧信">
    <PersonalContacts :game="game" :busy="busy" @act="emit('act', $event)" />
    <details v-if="appointments.length" class="mail-appointments">
      <summary>我的约定与关注会期 · {{ appointments.length }}</summary>
      <details v-for="a in appointments" :key="a.id" class="appointment-detail">
        <summary>{{ a.title }} · {{ a.deadline === null ? "不定日期" : `最迟第${a.deadline - 1}月` }}</summary>
        <p>{{ a.place }}</p>
        <p>{{ a.preparation }}</p>
        <p>{{ commitmentTiming(game, a) }}</p>
        <p v-if="a.deadline === null || (a.window && a.travelMonths !== null)">
          {{
            a.travelMonths === null
              ? "去路还得在地图上核对。"
              : a.travelMonths === 0
                ? "已在目的地。"
                : `路上至少要${a.travelMonths}个月。`
          }}
        </p>
        <button :disabled="busy" @click="atCaravan(a.id) ? emit('caravan') : emit('navigate', a.destination)">
          查看去路与安排
        </button>
      </details>
    </details>
    <div class="mail-toolbar">
      <label
        >查阅
        <select v-model="filter">
          <option v-if="game.realm" value="current">往来 · 隐去过期信</option>
          <option v-if="game.realm" value="past">过期旧信</option>
          <option value="all">全部往来</option>
          <option value="people">故人来信</option>
          <option value="archive">已回应与过期</option>
          <option value="unread">未读来信</option>
          <option value="read">已读来信</option>
          <option value="followed">我关注的</option>
          <option v-for="kind in messageKinds" :key="kind" :value="kind">
            {{ names[kind] }}
          </option>
        </select></label
      >
      <span
        >{{ filtered.length }} 件往来 · 共 {{ letters.filter((l) => !l.read).length }} 封未读 ·
        {{ letters.length }} 封留存</span
      >
    </div>
    <p v-if="!letters.length" class="mail-empty">
      尚无来信。结识同道、留下信路，或在拍卖行领过目录后，消息会沿旧路送来。
    </p>
    <div v-else class="mail-layout">
      <div class="mail-list">
        <div v-if="pages > 1" class="mail-pages">
          <button :disabled="page === 0" @click="page--">上一页</button
          ><span>{{ page + 1 }} / {{ pages }}</span
          ><button :disabled="page + 1 >= pages" @click="page++">下一页</button>
        </div>
        <div class="thread-list">
          <p v-if="!visible.length">此类暂无消息。</p>
          <button
            v-for="group in visible"
            :key="group.id"
            class="mail-card"
            :class="{
              selected: correspondenceThread(selected) === group.id,
              unread: group.unread > 0,
            }"
            :disabled="busy"
            @click="openThread(group)"
          >
            <small
              >{{ names[group.latest.kind] }} · {{ group.latest.sender }}
              {{ group.letters.some((l) => l.followed) ? "· 已关注" : "" }}</small
            >
            <span class="mail-heading"
              ><strong>{{ group.latest.id.startsWith('tide:') ? group.latest.title : group.title }}</strong
              ><span
                class="mail-read-badge"
                :class="{ fresh: group.unread > 0 }"
                >{{ group.unread ? `未读 ${group.unread}` : "已读" }}</span
              ></span
            >
            <small
              >{{ group.letters.length }} 封往来 · 第
              {{ group.latest.received }} 月 ·
              {{ messageStatus(game, group.latest) }}</small
            >
          </button>
        </div>
      </div>
      <article v-if="current" class="mail-letter" aria-live="polite">
        <button class="return-mail" @click="selected = ''">回信案</button>
        <details v-if="threadLetters.length > 1">
          <summary>此事往来 · {{ threadLetters.length }} 封</summary>
          <nav class="mail-thread" aria-label="此事往来">
            <button
              v-for="letter in threadLetters"
              :key="letter.id"
              :disabled="busy"
              :aria-current="selected === letter.id ? 'true' : undefined"
              @click="open(letter)"
            >
              {{ letter.read ? "已读" : "未读" }} · 第{{ letter.received }}月 · {{ letter.title }}
            </button>
          </nav>
        </details>
        <p class="mail-origin">
          {{ current.sender }} ·
          {{
            {
              personal: "本人来信／亲历记录",
              public: "公开告知",
              hearsay: "转述传闻",
            }[current.reliability]
          }}
        </p>
        <h3>
          {{ current.title }}
          <span class="mail-read-badge" :class="{ fresh: !current.read }">{{
            current.read ? "已读" : "未读"
          }}</span>
        </h3>
        <p class="mail-body">{{ current.body }}</p>
        <p v-if="lead" class="mail-lead">{{ lead }}</p>
        <template v-if="awaitingSurveyReply">
          <small v-if="!error('accept')">回信不耗月份或物资，寄出后不能改口。若没赶上，她会独自勘测近壁。</small>
          <div class="mail-actions">
            <button :disabled="busy || !!error('accept')" @click="act({ kind: 'accept', letter: current.id })">
              回信 · 同探侧廊
            </button>
            <button :disabled="busy || !!error('decline')" @click="act({ kind: 'decline', letter: current.id })">
              回信 · 这次不同行
            </button>
          </div>
          <small v-if="error('accept')">{{ error('accept') }}</small>
        </template>
        <button v-if="route && accessibleChapter(game, route.chapter)" class="mail-route"
          :disabled="busy" @click="emit('chapter', route.chapter)">循信查看 · {{ route.place }}</button>
        <p class="mail-state">现况：{{ messageStatus(game, current) }}</p>
        <p v-if="current.response !== 'none'">
          你的回信：{{
            {
              accepted: "愿意同行",
              declined: "暂且谢绝",
              confirmed: "已核验来信",
              none: "",
            }[current.response]
          }}
        </p>

        <div class="mail-actions">
          <button
            :disabled="
              busy ||
              !!correspondenceQuote(game, {
                kind: 'follow',
                letter: current.id,
              })
            "
            @click="act({ kind: 'follow', letter: current.id })"
          >
            {{ current.followed ? "取消关注" : "记下此事" }}
          </button>
          <button
            :disabled="busy || (current.id.startsWith('race:cart:') && !!activityInterruption(game))"
            @click="atCaravan(current.id) ? emit('caravan') : emit('navigate', current.id.startsWith('race:cart:') ? 'cartBoard' : current.id.startsWith('friend:su:') ? 'world' : current.destination)"
          >
            {{
              atCaravan(current.id) ? "去山下药车旁" : current.id.startsWith("friend:su:") ? "查看古渡去路" : current.destination === "story"
                ? "回到现场"
                : current.destination === "arena"
                  ? current.id.startsWith("race:cart:") ? activityInterruption(game) || "去听松看旧车旗" : "查看擂台与榜单"
                  : current.destination === "relationship"
                    ? "查看人物"
                    : current.destination === "sect"
                      ? "查看师门"
                      : "查看地图与去路"
            }}
          </button>
        </div>
        <small v-if="correspondenceQuote(game, {kind:'follow',letter:current.id})">{{ correspondenceQuote(game, {kind:'follow',letter:current.id}) }}</small>
        <template v-if="current.id === 'pact:invitation'">
          <div class="mail-actions">
            <button
              :disabled="busy || !!error('accept')"
              @click="act({ kind: 'accept', letter: current.id })"
            >
              回信 · 愿意同行</button
            ><button
              :disabled="busy || !!error('decline')"
              @click="act({ kind: 'decline', letter: current.id })"
            >
              回信 · 暂且谢绝
            </button>
          </div>
          <p>
            {{
              error("accept") ||
              "回信不耗月份或物资。赴府另需旅行，出发前请核对去路与条件。"
            }}
          </p>
        </template>
        <template v-if="current.id === 'reunion:invitation'">
          <button
            :disabled="busy || !!error('accept')"
            @click="act({ kind: 'accept', letter: current.id })"
          >
            回信 · 约在古渡相见
          </button>
          <p>
            {{
              error("accept") ||
              "只定约，不代替旅行。到外海古渡寻找侧堤故人之约；手头的事可先做妥。"
            }}
          </p>
        </template>
        <template v-if="current.id.startsWith('companion:') || current.id.startsWith('friend:su:')">
          <button
            :disabled="busy || !!error('confirm')"
            @click="act({ kind: 'confirm', letter: current.id })"
          >
            核验来信，记入人物经历
          </button>
          <p>
            {{
              error("confirm") ||
              "核验后按这封可靠来信更新已知近况，不替对方推进修行。"
            }}
          </p>
        </template>
        <small v-if="current.followed"
          >已留在“我关注的”。普通来信不会打断闭关；赴会前请核对日期和路程。</small
        >
      </article>
      <div v-else>
        <details v-if="highlights.length" class="mail-highlights" aria-label="当下要事" open>
          <summary>当下要事 · {{ highlights.length }}</summary>
          <button v-for="l in highlights.slice(0, 4)" :key="l.id"
            :disabled="busy" @click="open(l)">
            <strong>{{ l.sender }} · {{ l.title }}</strong>
            <small>{{ messageStatus(game,l) }} · 未读</small>
          </button>
          <p v-if="highlights.length > 4">其余 {{ highlights.length - 4 }} 件可在全部往来中查阅。</p>
        </details>
        <section v-if="suggestions.length" class="mail-highlights" aria-label="可追的线索">
          <strong>信里还有去处</strong>
          <button v-for="item in suggestions" :key="item.letter.id" :disabled="busy" @click="open(item.letter)">
            <strong>{{ item.place }} {{ item.timing }}</strong>
            <small>{{ item.letter.sender }} · {{ item.letter.title }} · {{ item.letter.read ? '已读' : '未读' }}</small>
          </button>
        </section>
        <div v-if="!highlights.length && !suggestions.length" class="letter-desk">
          <strong>暂无待拆的急信</strong>
          <p>旧约可在约定中核对，来信仍留在左侧。</p>
          <button @click="filter='people'">故人来信</button>
          <button @click="filter='followed'">我关注的</button>
          <button @click="filter='archive'">已回应与过期</button>
        </div>
        <button v-if="filter==='current' && past.length" @click="filter='past'">翻看过期旧信 · {{ past.length }} 件</button>
        <button v-else-if="filter==='past'" @click="filter='current'">返回当前往来</button>
        <p class="mail-intro">选一封信查看详情。点「记下此事」后，可在「我关注的」里找回。</p>
      </div>
    </div>
  </section>
</template>
<style scoped>
.letter-desk { padding:16px; background:#26473866; border-left:2px solid #c9ae78; }
.letter-desk button { margin:4px; }

.mail-appointments {
  border: 1px solid #8e8062;
  padding: 12px;
  margin-bottom: 18px;
}
.mail-appointments article + article {
  border-top: 1px solid #536064;
}
.mail-thread {
  display: grid;
  gap: 6px;
  margin-bottom: 16px;
}
.mail-thread button {
  text-align: left;
}
.mail-thread button[aria-current="true"] {
  border-color: #f0d7a4;
}
.correspondence {
  color: #e7dfc9;
}
.mail-intro,
.mail-origin {
  color: #bfb7a4;
}
.mail-toolbar,
.mail-pages,
.mail-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.mail-toolbar {
  justify-content: space-between;
  margin-bottom: 18px;
}
.mail-toolbar select {
  background: #17262b;
  color: #f1e4c6;
  padding: 8px;
  border: 1px solid #8e8062;
  border-radius: 4px;
}
.mail-layout {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) minmax(300px, 1.7fr);
  gap: 24px;
  align-items: start;
}
.mail-list, .thread-list {
  display: grid;
  gap: 8px;
}
.mail-card {
  display: grid;
  gap: 7px;
  text-align: left;
  width: 100%;
  padding: 12px;
  background: #17292dcc;
  border: 1px solid #566467;
  color: #d8d5c9;
  border-radius: 5px;
}
.mail-read-filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.mail-read-filters button[aria-pressed="true"] {
  background: #d4b16a;
  color: #14231f;
  border-color: #ecd49e;
}
.mail-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.mail-read-badge {
  display: inline-block;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.6;
  padding: 2px 7px;
  border-radius: 4px;
  background: #293f3c;
  color: #c5d3ce;
  border: 1px solid #718a80;
}
.mail-read-badge.fresh {
  background: #e0be79;
  color: #202a22;
  border-color: #f5dc9d;
}
.mail-card.unread {
  border-left: 3px solid #d4b16a;
}
.mail-card.selected {
  background: #304348;
  border-color: #e0bc74;
}
.mail-card strong {
  font-size: 1rem;
  color: #f3dfae;
}
.mail-card small {
  line-height: 1.5;
}
.mail-letter {
  padding: 22px;
  border: 1px solid #8f805a;
  background: #1c292deb;
  border-radius: 6px;
  position: sticky;
  top: 0;
}
.mail-letter h3 {
  font-size: 1.4rem;
  color: #efd59d;
}
.mail-body {
  white-space: pre-line;
  line-height: 1.95;
}
.survey-invitation .mail-letter h3 { margin: 8px 0; }
.survey-invitation .mail-body { margin: 8px 0; line-height: 1.65; }
.mail-state {
  border-top: 1px solid #536064;
  padding-top: 15px;
  color: #d5c49c;
}
.mail-actions {
  margin: 16px 0;
}
.mail-empty {
  padding: 35px 18px;
  text-align: center;
  color: #bfb7a4;
}
.mail-pages {
  justify-content: space-between;
}
.mail-letter small {
  display: block;
  line-height: 1.7;
}
@media (max-width: 700px) {
  .mail-layout {
    grid-template-columns: 1fr;
  }
  .mail-letter {
    position: static;
  }
  .mail-list {
    max-height: 300px;
    overflow: auto;
  }
}

.correspondence .personal-contacts, .correspondence .mail-appointments { margin: 0 0 6px; padding: 6px 12px; }
.mail-toolbar label { display: flex; align-items: center; gap: 12px; white-space: nowrap; }
.correspondence .mail-toolbar select { width: auto; }
.correspondence .mail-toolbar { margin-bottom: 8px; }
.correspondence .mail-card, .correspondence .mail-highlights button { padding: 6px 10px; margin: 0; gap: 2px; }
.correspondence .mail-highlights button { margin-block: 4px; }
.correspondence .mail-pages button, .mail-letter .mail-actions button { margin: 0; padding: 6px 10px; }
.correspondence .return-mail { float: right; margin: 0 0 6px 10px; padding: 5px 10px; }
.correspondence .mail-letter { padding: 10px 16px; top: 64px; }
.correspondence .mail-letter :is(p, h3, .mail-actions) { margin-block: 6px; }
.correspondence .mail-letter p { line-height: 1.55; }
.correspondence .mail-state { padding-top: 6px; }
@media (min-width: 701px) {
  .mail-layout { gap: 14px; grid-template-columns: minmax(250px, 2fr) minmax(300px, 3fr); }
}
.mail-highlights { padding: 12px; border: 1px solid #aa9566; border-radius: 8px; margin-bottom: 12px; }
.mail-highlights button { display: grid; gap: 4px; width: 100%; text-align: left; margin: 6px 0; padding: 10px; }
</style>

<style scoped>
.appointment-detail { padding:10px 0; border-top:1px solid #536064; }
summary { cursor:pointer; line-height:1.6; }
</style>
