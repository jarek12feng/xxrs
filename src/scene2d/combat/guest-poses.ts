import { computed, ref, watch } from "vue";
import type { CombatBeat } from "./sequence";
import type { RivalCastData } from "../../combat/rivals";
import { useCombatSheets } from "./use-combat-sheets";

const none: string[] = [];
const sheets = {
  blood: ["/art/guest-duel/yin-jin-poses.webp"],
  beast: ["/art/guest-duel/sang-xiu-poses.webp", "/art/guest-duel/marten-poses.webp"],
};
const caster = {
  ready: "0 0",
  seal: "50% 0",
  direct: "100% 0",
  lift: "0 100%",
  summon: "50% 100%",
  draw: "50% 100%",
  stagger: "100% 100%",
};
const marten = {
  crouch: "50% 0",
  flight: "100% 0",
  land: "0 100%",
  protect: "50% 100%",
  bound: "100% 100%",
};

// A completed scout leaves the marten on the flank until the next command.
export function petStation(intent?: RivalCastData) {
  return intent && ["build", "counter", "finish"].includes(intent.tactic) ? "44%" : "75%";
}

// Both actors read the same committed beat, including the stance behind a player art.
export function guestMotion(b: CombatBeat) {
  const intent = b.incomingRival;
  const school = intent?.style.school;
  if (!intent || (school !== "blood" && school !== "beast")) return;
  const pet = school === "beast";
  const tactic = intent.tactic;
  const recall = tactic === "counter" || tactic === "rest" || tactic === "shelter";
  const cut = !!intent.skill.interruptible && (b.snapshot.artMove ?? b.snapshot.effect) === b.incomingTell;
  const contact = b.phase === "impact";
  const back = b.phase === "return";
  const broken = cut || !b.snapshot.enemy;
  const ward = contact && !broken && pet && (tactic === "counter" || tactic === "shelter");
  const windup = tactic === "finish" ? "lift" : pet && recall ? "summon" : "seal";
  const cast =
    pet && recall
      ? "summon"
      : tactic === "rest" || (pet && tactic === "build")
        ? "seal"
        : !pet && tactic === "build"
          ? "draw"
          : "direct";
  const pose = b.phase === "approach" ? windup : contact && broken ? "stagger" : back ? "ready" : cast;
  const animal =
    b.phase === "approach"
      ? "crouch"
      : contact
        ? ward
          ? "protect"
          : "land"
        : back || recall || tactic === "build"
          ? "bound"
          : "flight";
  const feedback =
    !contact || !b.snapshot.enemy
      ? ""
      : ward
        ? "回护卸力"
        : !cut
          ? ""
          : tactic === "counter"
            ? "回护被破"
            : tactic === "disrupt"
              ? "截气哨已断"
              : pet
                ? "合围已散"
                : tactic === "build"
                  ? "血线已断"
                  : "血刺已破";
  return { pose, animal, cut, ward, feedback, casterFrame: caster[pose], petFrame: marten[animal] };
}
export type GuestMotion = NonNullable<ReturnType<typeof guestMotion>>;

// Wait for the whole pair. If one sheet arrives late use idle art for this exchange.
export function useGuestSheets(
  current: () => RivalCastData | undefined,
  beat: () => CombatBeat | null | undefined,
) {
  const urls = computed(() => {
    const school = current()?.style.school;
    return school === "blood" || school === "beast" ? sheets[school] : none;
  });
  const loaded = useCombatSheets(
    () => urls.value,
    (src, w, h) => (src === sheets.beast[1] ? w === 1632 && h === 832 : w === 1728 && h === 1088),
  );
  const playing = ref<string[]>([]);
  watch(beat, (b) => {
    if (!b || !urls.value.length) playing.value = none;
    else if (b.phase === "approach")
      playing.value = urls.value.every((src) => loaded.value.has(src)) ? urls.value : [];
  });
  return playing;
}
