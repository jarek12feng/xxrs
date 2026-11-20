import { createApp, h, shallowRef } from "vue";
import ArtifactCast from "../src/scene2d/combat/ArtifactCast.vue";
import { artifactEffects } from "../src/scene2d/combat/artifact-effects";
import type { CombatPhase } from "../src/scene2d/combat/sequence";
import ConclavePanel from "../src/conclave/ConclavePanel.vue";
import { conclavePlayer } from "./conclave-checkpoint";
import OuterSeaPanel from "../src/outer-sea/OuterSeaPanel.vue";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import { dispatch, validState, migrateSave, type State, type Intent } from "../src/core";
import { foundationPower } from "../src/foundation-journey/combat";
import { challenges } from "../src/foundation-journey/content";
import {
  combatFeedback,
  type CombatFeedback,
} from "../src/foundation-journey/feedback";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";
const baseline = migrateSave(await fetch(
  "/docs/foundation-completion-20261113/normal-save-month1240.json",
).then((r) => r.json()));
const deerBaseline = migrateSave(await fetch("/docs/playtest-20261113/normal-save-month199.json").then(r=>r.json()));
const game = shallowRef(baseline),
  feedback = shallowRef<CombatFeedback | null>(null);
const seaBaseline = migrateSave(await fetch("/docs/outer-sea-continuation-20261113/normal-save-month1298.json").then(r=>r.json()));
const seaMode = shallowRef(false);
const conclaveMode = shallowRef(false);
function setupConclave(vault = false) {
  const p=conclavePlayer("spring"); p.arrive(); p.work(40);p.herbs(30);
  if (vault) {
    p.battle("contest");p.battle("contest");
    p.act({kind:"route",route:"shelter"});p.act({kind:"prepare"});p.act({kind:"enter"});p.battle("fight");
    p.work(18);p.act({kind:"attune"});
    p.send({type:"treasure",action:{kind:"withdraw",item:"tideSeal"}});
    p.send({type:"treasure",action:{kind:"deploy",item:"spiritPearl"}});
    p.work(10);p.herbs(4);p.act({kind:"prepare"});p.act({kind:"enter"});p.act({kind:"fight"});
  } else p.act({kind:"contest"});
  if (!validState(p.state) || !p.state.conclave.duel) throw Error("Invalid conclave fixture");
  game.value = structuredClone(p.state); conclaveMode.value = true; seaMode.value = false; feedback.value = null;
}
function setupSea() {
  conclaveMode.value = false;
  let s = structuredClone(seaBaseline);
  s.outerSea.cultivation = 60;
  for (const kind of ["prepare", "enter", "fight"] as const)
    s = dispatch(s, {type:"outerSea",action:{kind},id:`preview-sea-${kind}`});
  if (!validState(s) || !s.outerSea.duel) throw Error("Invalid sea fixture");
  game.value = s; seaMode.value = true; feedback.value = null;
}
const effectPhase = shallowRef<CombatPhase>("impact");
const effectsOpen = shallowRef(false);
let serial = 0;
function setup(
  main: "blade" | "breath" | "spring",
  target: "rank4" | "salamander" | "estate" | "deer",
  equipment: "sword" | "vial",
  auxiliary: "bell" | "mirror" | "cord",
) {
  seaMode.value = false;
  conclaveMode.value = false;
  const s = structuredClone(target === "deer" ? deerBaseline : baseline);
  s.foundationJourney.won = s.foundationJourney.won.filter(
    (id) => id !== target,
  );
  if (target === "rank4") {
    s.foundationJourney.board.wins = ["rank1", "rank2", "rank3"];
    s.foundationJourney.board.best = { rank1: 4, rank2: 4, rank3: 4 };
    s.foundationJourney.won = [
      ...new Set([
        ...s.foundationJourney.won,
        "rank1",
        "rank2",
        "rank3",
      ] as const),
    ];
  }
  if (target === "salamander") {
    s.foundationJourney.won = [
      ...new Set([...s.foundationJourney.won, "estate"] as const),
    ];
    s.foundationJourney.growth.routes.estate.prepared = true;
    s.foundationJourney.growth.routes.estate.choice = "careful";
  }
  if (target === "deer") {
    s.foundationJourney.growth.routes.snow.prepared = true;
    s.foundationJourney.growth.routes.snow.choice = "careful";
  }
  s.journey.main = main;
  s.journey.known = [...new Set([...s.journey.known, main])];
  s.growth.training[main] = 2;
  s.journey.equipped = equipment;
  s.journey.relics[equipment] = 2;
  s.treasures.equipped = [auxiliary];
  s.treasures.owned[auxiliary] = 1;
  s.herbs = 6;
  s.foundationJourney.duel = null;
  s.foundationJourney.last = "尚未出招";
  s.foundationJourney.location =
    target === "deer" ? "snow" : target === "salamander"
      ? "estate"
      : target === "estate"
        ? "estate"
        : "home";
  s.foundationJourney.duel = {
    ruleset: 2,
    id: target,
    hp: foundationPower(s).hp,
    enemy: challenges[target].hp,
    turn: 0,
    effect: "none",
    aid: false,
  };
  if (!validState(s)) throw Error("Invalid isolated test state");
  game.value = s;
  feedback.value = null;
}
setup("blade", "rank4", "sword", "bell");
createApp({
  render: () =>
    h("main", { style: { margin: 0, padding: "6px", maxWidth: "none" } }, [
      h("nav", { "aria-label": "隔离战斗检查" }, [
        h("button", {onClick: () => effectsOpen.value = !effectsOpen.value}, "法宝演出分阶段检查"),
        h("button", {onClick: () => setup("blade", "deer", "sword", "bell")}, "霜角鹿 / 传念"),
        h("button", {onClick: () => setupConclave()}, "诸宗会 / 镇潮印与长春"),
        h("button", {onClick: () => setupConclave(true)}, "归潮内殿 / 定神珠"),
        h("button", {onClick: setupSea}, "镇潮印 / 外海内府"),
        h(
          "button",
          { onClick: () => setup("blade", "rank4", "sword", "bell") },
          "剑经·钟 / 对人",
        ),
        h(
          "button",
          { onClick: () => setup("breath", "estate", "vial", "mirror") },
          "归元·瓶镜 / 阵法",
        ),
        h(
          "button",
          { onClick: () => setup("spring", "salamander", "vial", "cord") },
          "长春·瓶索 / 妖兽",
        ),
      ]),
      effectsOpen.value ? h("section", {"aria-label":"法宝演出复用检查"}, [
        ...(["approach","strike","impact","return"] as const).map((phase,index)=>h("button",{onClick:()=>effectPhase.value=phase},["离手","施放","命中","收势"][index])),
        h("div",{style:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"12px"}},
          Object.entries(artifactEffects).map(([id,effect])=>h("div",{style:{position:"relative",height:"260px",background:"#19372f",overflow:"hidden"}},[
            h("p",{style:{color:"#eee",padding:"12px"}},id === "sealAnchor" ? "镇潮印 · 升空放大镇压" : id === "tideCut" ? "潮纹剑 · 离手回潮" : "定神珠 · 悬浮反照"),
            h(ArtifactCast,{effect:effect!,phase:effectPhase.value,reflected:true,style:{left:"16%",right:"20%",top:"28%",bottom:"12%"}}),
          ]))),
      ]) : null,
      h(
        "p",
        { style: { fontSize: "12px", margin: "4px" } },
        conclaveMode.value ? `隔离指令检查点 · 自动走完前置路线用于演出验证 · 不读写玩家存档 · 灵草${game.value.herbs}` : `隔离合成检查点 · 由第${seaMode.value ? 1298 : game.value.foundationJourney.duel?.id === "deer" ? 199 : 1240}月备份复制并调整准备条件 · 不读写玩家存档 · 灵草${game.value.herbs}`,
      ),
      conclaveMode.value ? h(ConclavePanel, {
        game:game.value, busy:false,
        onAct:(intent: Intent)=>{
          const next=dispatch(game.value,{...intent,id:`conclave-preview-${++serial}`});
          if(!validState(next)) throw Error("Invalid conclave result");
          game.value=next;
        },
      }) : seaMode.value ? h(OuterSeaPanel, {
        game: game.value, busy: false,
        onAct: (intent: Intent) => {
          const next = dispatch(game.value,{...intent,id:`sea-preview-${++serial}`});
          if (!validState(next)) throw Error("Invalid sea result");
          game.value = next;
        },
      }) : h(FoundationPanel, {
        game: game.value,
        mode: game.value.foundationJourney.duel?.id.startsWith("rank")
          ? "board"
          : "journey",
        busy: false,
        combatFeedback: feedback.value,
        onAct: (intent: Intent) => {
          const before = game.value;
          const next = dispatch(before, {
            ...intent,
            id: `arts-preview-${++serial}`,
          });
          if (!validState(next)) throw Error("Invalid battle result");
          feedback.value = combatFeedback(before, next, intent);
          game.value = next;
        },
      }),
      h(
        "p",
        { "aria-label": "本合实际结算" },
        conclaveMode.value ? game.value.conclave.last : seaMode.value ? game.value.outerSea.last : game.value.foundationJourney.last,
      ),
    ]),
}).mount("#app");
