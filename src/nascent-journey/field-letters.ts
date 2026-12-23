import type { NascentJourney } from "./state";

const witnessLetters = {
  boat: ["探舟艄公", "洗船时留下一条泥印", "人都点过名了。我洗船底时，发现还有一条红线，其上叠着新泥。那根断针不能用了，你要比先后，可以到接舟岸找我认这个印。"],
  brake: ["旧界闸守碑人", "外碑下沿还有抄本", "你顶住闸轮时，我听见下面一片石叶落死了。夹在里头的那页旧录还有抄本。愿意趁晴来看，就来碑林摸一摸外碑下沿。"],
  bank: ["古渡掌灯人", "灯架下留着两张更签", "你那一手把我和徒弟都圈在灯架底下。人回来了，远岸那只浮标却没回来。我把对岸送来的更签留在灯房，两张合看，还认得闸响的时辰。"],
} as const;

const fieldLetters = {
  lamp: ["药畦看水人", "梨根边先湿了一掌宽", "我方才把锄头插在末畦。梨根边那一掌土先湿，末畦迟了一阵，也见了泉。两处先后我已按你留下的灯芯记在桩上，新添的药畦还要另勘。"],
  locks: ["副闸当值船工", "两只空舟的水签", "头舟的尾签和第二只舟的靠岸签都钉在闸房了。我们拿两片木板照你的刻格重排了一遍。这一段空舟有了谱，重船装货还得另量。"],
  beacon: ["旧闸守标人", "银叶过闸的背印", "主架熄了以后，我还在副架外看见你送走的那点银光。银叶在旧闸背面擦出一道白印，我照样拓下寄你。等你要自己回来时，还可用它校方向。"],
} as const;

/** A distant witness reports only the intervention and prototype this life actually saw. */
export function halfGateLetters(j: NascentJourney) {
  const letters: {id: string; sender: string; title: string; body: string}[] = [];
  if (j.gate.response !== "none" && j.gate.ridgeSkiff !== "drifting") {
    const [sender,title,body] = witnessLetters[j.gate.response];
    const rescued = j.gate.ridgeSkiff;
    const note = rescued==="hull" && j.gate.response==="bank" ? "掌尺棚的空艇能走浅汊。浮标落水那一刻，我留了两张更签，一并送到古渡灯房了。"
      : j.gate.response==="boat" && j.oldSites?.needle ? "你把测针护住了。我也留了一份船底的泥印，交给下一班学量水的孩子。"
      : j.gate.witness==="shearCog" ? "断齿撑住了石叶。旧档末行的字都还在，我已照样抄了，给下一班留着。"
      : body;
    letters.push({id:"nascent:gate-witness", sender,title: note===body ? title : "当班人留了副本",body:note});
  }
  if (j.works.complete && j.works.plan !== "none") {
    const [sender,title,body] = fieldLetters[j.works.plan];
    letters.push({id:"nascent:prototype-report", sender,title,body});
  }
  if (j.pilgrimage.first && j.pilgrimage.second && j.works.plan !== "none") {
    const report = {
      lamp: ["药庄掌水人", "旧水尺还在", "昨夜换更，徒弟自己按旧水尺开了末畦的水口。我清早去收锄，鞋底沾的都是湿泥。你若回来，走下边的田埂好些。"],
      locks: ["接舟岸班头", "换班簿上的新手印", "这是第三班自己收的缆。新来的孩子先看水签，才敢放第二只船。换班簿上那枚歪手印我让他留着，你到岸时还认得。"],
      beacon: ["旧闸守标人", "背面也有人来", "今早我在副标的背面捡到一根湿缆。回程的人从暗处认出了它。夜里熄主灯的时候，我又把副架的铆钉摸了一遍。"],
    }[j.works.plan];
    letters.push({id:"nascent:monument-report",sender:report[0],title:report[1],body:report[2]});
  }
  return letters;
}
