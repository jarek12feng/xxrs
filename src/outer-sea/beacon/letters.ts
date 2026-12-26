import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import { firstLampLetter, fleetHerbs, mirrorSense, reliefMonth } from "./record";

export function lampLetters(s: State, before?: State): MessageDraft[] {
  if (s.realm < 2 || !s.outerSea.met || s.outerSea.cleared !== 2) return [];
  const r = s.outerSea.lamp;
  const out: MessageDraft[] = [];
  function send(id: string, sender: string, title: string, body: string, received = s.month) {
    out.push({
      id,
      kind: "news",
      sender,
      title,
      body,
      received,
      destination: "world",
      reliability: "personal",
      expires: null,
    });
  }
  if (s.realm === 2 && !r) {
    // Old saves may first resume with one long retreat or several short ones.
    const opened = before?.outerSea.cleared === 2 ? before.month : s.month;
    send(
      firstLampLetter,
      "顾沧遥",
      "三夜，三张洄灯驿的回单",
      "药船过古渡，总在两桩之间熄灯。船上没少一包药，倒多了一张回单，朱印还湿着。洄灯驿沉了多少年了？我去扎两架新灯。",
      opened,
    );
    const due = reliefMonth(s) ?? opened + 3;
    if (s.month >= due)
      send(
        "return-lamp:posts",
        "叶问苓",
        "双灯点起来了",
        "顾道友两只手都是竹刺，药船倒能照常走了。我在灯下守了一夜。浪一来，红影散了一处，另一处还钉在桩脚。",
        due,
      );
  }
  if (r?.partner === "su" && r.rescuedAt !== undefined && s.month > r.rescuedAt)
    send(
      "return-lamp:su",
      "苏婉宁",
      r.rescue === "slack" ? "第三响" : "半截衣袖",
      r.rescue === "slack"
        ? "昨夜下雨，檐下响了两声。我竟一直醒着，等那第三声。下回换我在岸上，你也只管把绳子交给我。"
        : "新袖子已经缝好了，特意短了一寸。你那一拽，我当时真想骂你。上了岸，见你的手抖得连个结也解不开，话就忘了。",
      r.rescuedAt + 1,
    );
  if (r?.filedAt !== undefined && s.month > r.filedAt) {
    const reply =
      r.hearing === "charge"
        ? "昨日顾师父来，隔着门叫我。我没应。"
        : "顾师父把旧钥匙塞到门缝里。这一回，我开了门。";
    send(
      "return-lamp:home",
      "闻苇",
      "娘的针线匣",
      (r.verdict === "public"
        ? "渡册改了。娘拎着针线匣到堤上，挨个给船工看那第七结。叶道友如今掌印，第一张回单请娘盖的。"
        : "六户人家都收到了手书。娘把底联缝进爹的旧衣里。渡册上那两个字还在，我明日还去找他们。") + reply,
      r.filedAt + 1,
    );
  }
  if (r?.mountedAt !== undefined && s.month > r.mountedAt) {
    if (r.mirror === "fleet")
      send(
        "return-lamp:fleet",
        "顾沧遥",
        "头一班夜船",
        `蚌镜照得见暗桩，昨晚多走了一班。船家说往后你在古渡照旧价购草，每份多捎灵草${fleetHerbs}。`,
        r.mountedAt + 1,
      );
    else
      send(
        "return-lamp:glass",
        "叶问苓",
        "掌镜送到了",
        `我把镜背又磨薄了一分。你试着迎着落叶照，连水底那几道细纹都数得清！可要是逆着潮水，怕是连自己的鼻尖也瞧不见。\n\n掌镜已送达 · 在潮隙深廊借对退潮时，辨潮神识 +${mirrorSense}。`,
        r.mountedAt + 1,
      );
  }
  return out;
}

export function lampReply(s: State, person: "gu" | "ye") {
  const r = s.outerSea.lamp;
  if (!r?.verdict) return;
  if (person === "ye")
    return r.verdict === "public"
      ? ["渡印在我这儿。闻渡留守的那一页，你随时可以来看。"]
      : ["那六封手书都有顾道友的指印。渡册上，我先替闻家留一页空白。"];
  return [
    r.hearing === "charge" ? "阿苇走水路，我沿堤走。她说不肯跟我同船。" : "阿苇肯听我说话了。她掌舵，我给她摇桨。",
    r.verdict === "public" ? "渡印交给叶道友了。册上「闻渡」两个字，是我自己一笔一画写上去的。"
      : r.filedAt === s.month ? "那六封手书，封封有我的指印。到了人家门口，还得我亲自开口。" : "六家都去过了。闻家那一趟，我还得再去。",
  ];
}
