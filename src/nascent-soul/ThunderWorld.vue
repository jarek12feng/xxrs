<script setup lang="ts">
import { activeLifeWard, hasThunderShell, shellName } from "./thunder-shell";
import { sealTell } from "./seal-art";
import { computed, ref, watch } from "vue";
import type { State } from "../core";
import { characterArt, heroArt, heroBattlePose } from "../presentation/art";
import TribulationWorld from "../scene2d/tribulation/TribulationWorld.vue";
import type { TribulationPresentation } from "../scene2d/tribulation/presentation";
import { phasedThunder, staleReading } from "./thunder-phases";
import {wickTell} from "../conclave/old-debt/wick-story";
import { thunderArtName, thunderSignal, thunderWaves } from "./thunder";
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
  landed.value = {
    serial: now.last.serial,
    label: move === "discern" && staleReading(b) && !(activeLifeWard(before) && now.lifeWard?.spentAt !== undefined) && !(hasThunderShell(before) && after.fieldPractice?.golden?.spent)
      ? "复辨旧痕 · 削雷减弱"
      : hasThunderShell(before) && after.fieldPractice?.golden?.spent
      ? shellName(before)
      : activeLifeWard(before) && now.lifeWard?.spentAt !== undefined
        ? "寿契燃尽，保命退关"
        : art && thunderArtName(before, art),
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
          tell: sealTell(props.game)+thunderSignal(b).tell+wickTell(props.game)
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
