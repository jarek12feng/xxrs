import type { SecretPact } from "./state";

export const pactSparInvitation =
  "我在断碑驿用右手练剑。照玄门前挡风的剑，我改了个回锋。你若路过，陪我拆三招。";

export const pactSparUnlocked = (p: SecretPact) =>
  p.outcome === "yield" && p.trial === "complete";

export const pactSparAtInn = (p: SecretPact) =>
  p.site === "brokenStele" && p.outcome === "yield";

const sparCues = [
  { expected: "guardFlow", text: "贺崇右手拔剑，抬肘压向你胸前。头一招还是照玄门前那记重剑。" },
  { expected: "readFlow", text: "剑影扫向你左肩，贺崇的右脚却碾响了另一侧的砂石。" },
  { expected: "readFlow", text: "他收剑露出右腕。照玄那一回，他要停一息才能再出剑。如今他右腕在转，剑尖仍对着你的剑脊。" },
] as const;

export const pactSparCue = (progress: number) => sparCues[progress]!;

const sparResponses = [
  "双剑一碰，你守住中线。贺崇用右手把剑接了回去。",
  "你侧过半步，避开实招。贺崇右手收剑，左手仍垂在身侧。",
  "你看见他右腕翻转，撤开半尺。照玄护脉法接上了这记回锋：他的剑掠过你方才的落点，一气转回鞘口。贺崇低头把剑插回去：「这一下，我等了十几年。」",
] as const;

export function pactSparResponse(progress: number, correct: boolean) {
  if (correct) return sparResponses[progress]!;
  return [
    "贺崇抬着的右肘仍往前送，重剑压到胸前，你脚跟在砖线上蹭出半道白痕。",
    "左肩旁的剑影先散了。右边砂石又响一声，贺崇的实剑已擦到袖口。",
    "你刚抬剑，贺崇右腕便翻了过来。剑脊压住你的剑，剑尖停在你袖口。他松开剑：「再看我这只手。」",
  ][progress]!;
}
