import type { State } from "../../world";
import { combatUnit } from "../../combat";
import { counterForce, lamp, wickArt, type WickChoice, lighting } from "./wick";
import type { MessageDraft } from "../../correspondence/sources";
import { canContest } from "./record";
import { married } from "../../ties/record";

const unit = combatUnit(2);
export function wickRule(
  s: State,
  choice = s.conclave.rival?.wick?.choice,
  contest = s.conclave.rival?.answer === "contest",
) {
  const art = wickArt(s, choice);
  if (!art) return "";
  const battle = s.nascentSoul.thunder.battle;
  if (choice === "petition" && (battle?.kind !== "tribulation" || battle.ruleset === 3)) {
    const gain = art.power * (battle?.combatScale ?? unit);
    if (battle?.turn === 1 && lighting(s)) return `空桩上现出一道白痕。此刻破开雷脉，空桩引雷多削雷 ${gain}。`;
    return `正式天劫第二重，首合辨势导雷，紧接着破开雷脉，空桩引雷多削雷 ${gain}。首合直攻也能引雷，却会遭虚影反噬。`;
  }
  if (choice === "teach" && contest)
    return (
      "第二重首合他会用回灯式拆招。辨势可抵消，否则减伤前再加 " +
      counterForce * unit +
      "。"
    );
  return (
    "正式天劫第二重首合，" +
    art.label +
    "可凭" +
    art.name +
    "多削雷 " +
    art.power * unit +
    "。"
  );
}
export function wickTell(s: State) {
  return lighting(s) ? wickRule(s) : "";
}
export function price(s: State, c: WickChoice) {
  const extra =
    c === "petition"
      ? "护潮房收走北台令。贺崇此生停在金丹，放弃外桩助力与争渡。"
      : c === "retain"
        ? "谱归你。他独扛第三重雷，仍可能陨落。"
        : "耗灵草 2。贺崇也能学会回灯式，能从天劫中自救，不能免去你出手造成的死劫。" +
          (canContest(s) ? "若再签生死帖，" + wickRule(s, c, true) : "");
  return wickRule(s, c, false) + extra;
}
export function wickReceipt(s: State) {
  const w = s.conclave.rival!.wick!;
  if (w.choice === "petition")
    return "阮芷把两枚指印拓在一张纸上。执事摘走了贺崇的北台令。他把自己的坐垫卷起来，递给徒弟。「拿着。堂下那排石阶，跪久了疼。」你从空桩上引下一线雷光。";
  if (w.choice === "retain")
    return "你收起回灯谱。贺崇扳断了通往弟子席的那根铜环。「上了台我自会想法子破你这招。阮芷，下去！」";
  if (w.choice === "teach")
    return "药汁浸透纸背，灯路在两张纸上同时亮起。贺崇一遍便学会了，反手灭了你的灯。「看清了？你我若再争渡，我还会这样出手。」";
  if (w.solved)
    return (
      (w.solved === "paired"
        ? "你分出两缕神念，扣住一前一后的火光。"
        : "你收住了先动的火。") +
      "两灯之间浮出一行逆写的小字。把余雷送还劫云，末席不必有人。阮芷将湿纸按在石面上。"
    );
  if (w.scorched)
    return "你捉到的是倒影。灯油烧干了，阮芷把剩下那盏往你这边推了推。再试要用灵草一株续灯。";
  return "护潮房手令　上北台者，须有亲传弟子具印，分担末雷。缺印者，撤令。\n阮芷的名字被刮穿了。两枚指印，缺的竟是同一角。";
}
export function wickVoice(s: State) {
  const w = s.conclave.rival!.wick!;
  if (w.choice) return "";
  if (w.solved)
    return married(s)
      ? "谱只有一张。给了我，咱们再交手，你这招就不灵了。"
      : "你收好谱。阮芷，把宗令给我！该填谁的名字，我亲自去找执事说。";
  if (w.scorched) return "慢了半息。别追灯影，看我松手那一下。";
  if (s.conclave.bell?.choice === "carve" || s.conclave.bell?.choice === "send")
    return "那年槐娘叫我松手。今日换我坐头一条船，叫阮芷坐第四条？";
  if (s.conclave.snowCase?.answer === "sign")
    return "她在雪地里签字作证，我一个字没拦。可今儿这张，她敢签一次，我就刮一次。";
  return "我想在北台结婴，练成一手分四道潮的本事。三条船到岸，第四条沉在眼前。他们已经给我立过一回碑了。还要再立一块么？";
}
export function wickTrace(s: State) {
  return lamp(s) === "outer"
    ? "贺崇一松指，外灯先偏。镜心里闪过一道光，内灯才跟着动。"
    : "贺崇一松指，内灯先偏。水里晃过一道光，外灯才跟着动。";
}
export function wickLetters(s: State, before?: State): MessageDraft[] {
  const w = s.conclave.rival?.wick;
  if (
    !before ||
    before.life !== s.life ||
    !w?.choice ||
    before.conclave.rival?.wick?.choice
  )
    return [];
  return [
    {
      id: "old-debt:wick",
      sender: "阮芷",
      title: w.choice === "petition" ? "两枚印" : "灯架下的字",
      received: s.month,
      kind: "reply",
      destination: "story",
      expires: null,
      reliability: "personal",
      body:
        (w.choice === "petition"
          ? "我去堂前递了状纸。师父在门外摆了两条长凳，把候审的弟子都叫去坐了。"
          : w.choice === "teach"
            ? "师父已经把回灯式教了我。他叫我再教一个人。等我问教谁，他指着外头一长排等点名的弟子。"
            : "我去收那只断环，才看见师父把自己的名字刻在了两张椅子底下。") +
        (w.choice === "teach" && canContest(s)
          ? "你们若签了生死帖，到第二重雷，千万记得辨清哪一盏灯先动。"
          : ""),
    },
  ];
}
export function wickFate(s: State) {
  const choice = s.conclave.rival?.wick?.choice;
  if (choice === "petition")
    return {
      title: "撤下来的北台令",
      line: "贺崇撤下北台令，与阮芷一同废去弟子承雷的旧例。",
      body:
        "护潮房拆了末席，削去师父的渡劫名籍。北台令断成两半，师父把它们钉在新学堂门上，上头写着「谁上台，谁接雷」。" +
        (married(s)
          ? "师娘领着第一批学生进来，一人发了一把量水尺。"
          : "头一堂课他就迟了。有人来找他试第四条缆。"),
    };
  if (choice === "teach")
    return {
      ascendedBy: "wick" as const,
      title: "第四盏灯",
      line: "贺崇使出你传他的回灯式，在北台结婴。",
      body:
        "第三重雷来时，师父朝天上抬了抬手。是你在灯前教的那一式。婴灯亮了。他请人从河口同时放出四条空船。" +
        (married(s) ? "师娘在岸上数着。" : "我在岸上数着。") +
        "最后一条靠岸，他蹲下去，摸了摸船底的「肆」字。",
    };
}
