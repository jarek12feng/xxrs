import type { State } from "../world";
import type { Peer } from "./peers";
import { activityInterruption } from "../scene-activity";
import { cultivationStageIndex, realmStageLabel } from "../progression";
import { techniques } from "../techniques";
import { flagStep } from "./escort-flag";

const forms = {
  blade: {
    name: "抢先截势",
    gong: "巩砚的肩头才动，剑光已停在他袖前。他想换步，脚跟却先滑到了粉线边。",
    pei: "两道衣影刚分开，你的剑脊已横住裴逐风的剑格。他被自己的来势推到了粉线边。",
    send: "剑光往前递了半寸",
    catch: "你撤剑回身，托住了他的手肘",
  },
  spring: {
    name: "回气托劲",
    gong: "巩砚才沉肩，你的灵息已顺着来势绕了回去。他两脚岔开，没能再往前挪。",
    pei: "裴逐风的剑才递到半途，你的灵息已绕上剑脊。他一抬腕，整条衣袖都绷紧了。",
    send: "你松开手，那股回劲才送到他脚下",
    catch: "你将那股劲引回掌心，扶他站稳",
  },
  breath: {
    name: "听息定步",
    gong: "巩砚吸气的刹那，你的灵息便封住了他落脚的地方。他想换步，脚下只响了半声。",
    pei: "衣影虽有两道，换气声却只一处。你循声送出一缕灵息，裴逐风的剑便停在袖外。",
    send: "你迎着他换气的空隙，向前踏了半步",
    catch: "你先收住灵息，等他把这口气喘匀",
  },
} as const;

// Called only for a dated, defeated opponent still present in the qi yard.
// A middle-stage victory has no late-stage timestamp. Never turn the current
// cultivation advantage into an assertion about that earlier fight.
export function rematchForm(s: State, id: Peer, victory: number) {
  const main = s.journey.main;
  if ((main !== "spring" && main !== "blade" && main !== "breath") || !s.journey.known.includes(main) ||
      s.injury || activityInterruption(s)) return;
  const gong = id === "gongyan";
  const facts = s.proofChronicle?.entries;
  const beforeOrbit = victory < (facts?.find(f => f.fact === "pouch")?.month ?? 0);
  const beforeFoundation = victory < (facts?.find(f => f.fact === "foundation")?.month ?? 0);
  if (s.realm === 0) {
    if (!s.qiJourney.cultivation.middle) return;
    const stage = cultivationStageIndex(s);
    // Gong can return from the missed flag race as a middle-stage opponent.
    if (!(stage >= 2 && s.qiJourney.gates >= 1) &&
        !(stage === 1 && gong && beforeOrbit && flagStep(s) !== "wheel")) return;
  }
  const form = forms[main];
  const memory = s.realm && beforeFoundation
    ? "「台上赢我那回，你还没筑基呢！」"
    : beforeOrbit ? "「头一回交手，你连小周天都还没通！」" : "";
  const steps = s.realm ? "连退两步" : "后退一步";
  return {
    main,
    label: techniques[main].name + " · " + form.name,
    realm: realmStageLabel(s),
    caught: (gong ? form.gong : form.pei) + memory,
    send: form.send + "。" + (gong
      ? "巩砚" + steps + "，两脚都出了线。「只一招？待我把这道辙画宽些！」"
      : "裴逐风" + steps + "，靴底擦过白线。「第二剑还攥在手里，人倒先出去了。」"),
    catch: form.catch + "。" + (gong
      ? "巩砚低头看了看。白线一丝未乱。「你这手，能把一车药送下陡坡，连盖子都不颠。」"
      : "裴逐风的靴尖停在线内。「你还空出一只手来扶我？这回算你赢。」"),
  };
}
export type RematchForm = NonNullable<ReturnType<typeof rematchForm>>;
