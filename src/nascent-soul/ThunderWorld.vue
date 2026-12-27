<script setup lang="ts">
import {fieldTell} from "../field-signs/battle-read";
import { shellName } from "./thunder-shell";
import { sealTell } from "./seal-art";
import { computed, ref, watch } from "vue";
import type { State } from "../core";
import { characterArt, heroArt, heroBattlePose } from "../presentation/art";
import TribulationWorld from "../scene2d/tribulation/TribulationWorld.vue";
import type { TribulationPresentation } from "../scene2d/tribulation/presentation";
import { landedThunder } from "../presentation/thunder-contact";
import { phasedThunder, staleReading } from "./thunder-phases";
import {wickTell} from "../conclave/old-debt/wick-story";
import { leafOpening, thunderArtName, thunderSignal, thunderWaves } from "./thunder";
import { artImplement } from "../scene2d/combat/artifact-effects";
import { battleImplement, battleImplementImage } from "../scene2d/combat/battle-implement";
const props = defineProps<{ game: State }>();
const emit = defineEmits<{ performing: [value: boolean] }>();
const colors = ["#a6ecff", "#c4a9ff", "#ffe3a0"];
// A cleared battle has no next turn, and a broken wave already shows its successor.
const landed = ref<{
  serial: number;
  label?: string;
  form?: "body" | "mind" | "unity";
  contact?: "split" | "recoil";
  illusion: boolean;
  implement?: NonNullable<TribulationPresentation["result"]>["implement"];
}>();
watch(() => props.game, (after, before) => {
  const old = before.nascentSoul.thunder, now = after.nascentSoul.thunder;
  if (now.last?.serial === old.last?.serial) return;
  const b = old.battle;
  if (!b || !now.last || now.last.serial !== (old.last?.serial ?? 0) + 1) {
    landed.value = undefined;
    return;
  }
  const phased = phasedThunder(b);
  const move = now.last.move;
  const art = now.last.art;
  const tool = (art && artImplement(art)) ?? battleImplement(before, move, thunderSignal(b).responses.includes(move));
  const image = tool && battleImplementImage(tool, before);
  const impact = landedThunder(before, after);
  const contact = impact === "split" || impact === "recoil" ? impact : undefined;
  landed.value = {
    contact,
    serial: now.last.serial,
    label: impact === "stale" ? "复辨旧痕 · 削雷减弱"
        : impact === "shell" ? shellName(before)
        : impact === "ward" ? "寿契燃尽，保命退关"
        : impact === "root" ? "活根应印 · 气势回满"
        : art ? thunderArtName(before, art)
        : contact === "split" ? ["截断雷根","真雷现形","一线破劫"][b.wave]
        : contact === "recoil" ? ["雷根反冲","虚影噬神","雷壁回震"][b.wave] : undefined,
    form: phased ? (["body", "mind", "unity"] as const)[b.wave] : undefined,
    illusion: phased && b.wave === 1 && b.turn % 3 === 0,
    implement: tool && image ? { image, tool, move } : undefined,
  };
});
const scene = computed<TribulationPresentation>(() => {
  const n = props.game.nascentSoul.thunder,
    b = n.battle,
    r = n.last?.serial === landed.value?.serial ? n.last : null,
    id = heroArt(props.game);
  return {
    hero: characterArt(id),
    cleared: n.cleared,
    victoryTitle: "劫云散尽 · 元婴初成",
    victoryText: "你亲手渡过了三重天劫。",
    assets: {
      strike: "/art/nascent-tribulation/lightning-strike-v1.webp",
      impact: "/art/nascent-tribulation/lightning-impact-v1.webp",
      ward: "/art/nascent-tribulation/tribulation-ward-v1.webp",
    },
    phase: b
      ? {
          title:
            b.kind === "practice"
              ? "引雷验法"
              : `第${b.wave + 1}重 · ${thunderWaves[b.wave]!.name}`,
          form: phasedThunder(b) ? (["body", "mind", "unity"] as const)[b.wave] : undefined,
          turn: b.turn + 1,
          signal: thunderSignal(b).name,
          tell: fieldTell(props.game,b,"storm")+sealTell(props.game)+thunderSignal(b).tell+wickTell(props.game)
            +(leafOpening(props.game) ? "离照莲脉亮起，此合护体可引雷入地。" : "")
            +(staleReading(b) ? "雷路已明。可循痕护体，或趁隙破雷。" : ""),
          hp: b.hp,
          maxHp: b.maxHp,
          pressure: b.enemy,
          maxPressure: b.maxEnemy ?? (b.kind === "practice" ? 220 : thunderWaves[b.wave]!.hp),
          color: colors[b.wave]!,
        }
      : null,
    result: r
      ? {
          serial: r.serial,
          contact: landed.value?.contact,
          form: landed.value?.form,
          illusion: landed.value?.illusion,
          implement: landed.value?.implement,
          label: landed.value?.label ?? { guard: "护体承雷", strike: "迎雷破脉", discern: "辨势引流" }[
            r.move
          ],
          damage: r.damage,
          incoming: r.incoming,
          ward: r.move !== "strike",
          hero: characterArt(
            n.cleared ? heroArt(props.game.social.gender, 2) : id,
            heroBattlePose(r.outcome === "loss" ? "loss" : r.move),
          ),
          color: colors[r.wave]!,
        }
      : null,
  };
});
</script>
<template>
  <TribulationWorld :scene="scene" @performing="emit('performing', $event)" />
</template>
