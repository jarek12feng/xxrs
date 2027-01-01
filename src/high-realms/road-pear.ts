import { ageAtMonth, homeMemory } from "../proof-chronicle/home-years";
import { pearRecord } from "../proof-chronicle/reflection";
import { firstAnswer } from "../qi-journey/first-answer";
import { worldSeason } from "../world-revisits/landscapes";
import type { Page } from "./page";
import type { Road } from "./road-chapter";
import { letterKey, letterLeaves, letterIn } from "./home-letter";

function oldHouse({s}: Page) {
  const trip = s.proofChronicle?.entries.find(e => e.fact === "returnHome" || e.fact === "leaveHome");
  if (trip) {
    const memory = homeMemory(s, trip)!;
    return memory.sentence + memory.detail;
  }
  const first = s.qiJourney.volume?.trail?.home;
  return (first === undefined ? "旧宅梁下，" : "你" + ageAtMonth(s, first) + "岁那年见过的屋梁下，") +
    "如今摆了两长排书架。最靠门的那一本，已经翻得起了毛边。你顺着姓氏往回找，指腹从一辈辈人的名字上滑过去。";
}

function yearRing(p: Page, early: boolean) {
  const { s } = p;
  const fact = early ? "foundation" : "nascent";
  const record = s.proofChronicle?.entries.find(e => e.fact === fact);
  const when = record?.month ?? (!early ? p.v.formed : undefined);
  const age = when === undefined ? "" : "那年你" + ageAtMonth(s, when) + "岁。";
  const echo = firstAnswer(s.qiJourney.narrative?.motive, fact);
  const line = early ? "筑基那一日，" : "凝成元婴那一日，";
  const sound = echo ? "你自己当时的声音又从树里响起来。" + echo : "山中的灵气还在往经脉里走。远处江心一线白帆，正要拐进药乡。";
  return line + age + sound;
}

export function pearRoad(p: Page, r: Road) {
  const start = p.v.homeward?.path?.[0];
  if (start && !start.startsWith("orch")) return previousPear(p,r);
  const herb = r.picked("orchFather");
  const late = r.picked("orchBook");
  const kept = p.v.homeward?.pear === "keepPear";
  const book = pearRecord(p.s)?.fact;
  const fresh = r.picked("orchWood") && r.path[0] === "orchWood:garden";
  const family = r.picked("orchFamily");
  switch (r.at) {
    case "start":
      return r.beat(p.frame.title,p.frame.story,[["orchWood","抚上老梨树",p.s.version>=199?"garden":"years"]]);
    case "garden":
    case "years":
      p.frame.music = fresh ? "home" : "empty-yard";
      return r.beat("梨园 · 离家那日","",[
        ["orchFather","接下父亲晒的白芷","carry"],
        ["orchFlower","接下阿禾篮中的梨花","carry"]
      ]);
    case "carry":
      p.frame.music = "empty-yard";
      return r.beat("梨园 · 掌中春秋","",[
        ["orchBook","压进故乡的旧谱","choose"],
        ["orchHand","放到阿禾手里","choose"],
        ...fresh ? [["orchFamily","递给父亲和阿禾","choose"] as const] : []
      ]);
    case "choose":
      if (fresh) {
        p.frame.music = "herb-lamplight";
        const greeting = family ? "阿禾的女儿踮着脚来接"+(herb?"白芷":"梨花")+"。“娘说您在山上。山上什么样呀？”"
          : late ? (herb ? "白芷压在父亲那一页。" : "花瓣落在谱里那个端正的「禾」字上。")+"纸背透出一句：“山上什么样呀？”"
          : herb ? "阿禾闻了闻白芷。“你爹晒的。往山上去了那么久，捎封信给咱们瞧瞧？”"
          : "阿禾把杖头抵在树上那道旧刻旁，接过梨花。“瞧，还高出这么一截呢。你那山上，也开梨花么？”";
        return r.beat("梨园 · 见字如面",greeting,[["orchPaper","解开药囊，取出信纸","letter"]]);
      }
      p.frame.music = "home";
      return r.decide("梨树下 · 当年那一笔",
        (late ? (herb ? "白芷落在父亲的名字上。" : "干透的花瓣贴着谱里那个端正的「禾」字。") :
          (herb ? "白发的阿禾把白芷凑到鼻尖。“你爹翻的药，哪一面都晒得透。”" : "白发的阿禾拿杖头比了比旧刻，笑着接过花。“这回可不许说我矮了。”")) +
        (book === "pearBook" ? "你写下的「一丈二尺」后，又添了好几笔。" : book === "pearKnot" ? "药囊上的尺结已绕不过树干。" : "风过，掌中只余树皮的粗粝。") +
        "孩子举着竹尺。“那两道刻痕，你要带走么？”");
    case "letter":
      p.frame.music = "herb-lamplight";
      return r.beat("一纸家书 · 择一景入梦","",letterLeaves(p.s).flatMap(pair=>
        pair.map((scene,i)=>["orchInk_"+scene.id+"_"+pair[1-i]!.id,"寄去"+scene.name,"sent"] as const)));
    case "sent":
      p.frame.music = "herb-lamplight";
      return r.beat(family?"梨园 · 父亲拆了信":late?"谱堂 · 翻到这一页":"梨园 · 阿禾拆了信","",[
        ["orchFold","把另一景收回袖里","folded"],
        ...!family && !late ? [["orchTurn","把信翻过来，也给她看另一面","turned"] as const] : []
      ]);
    case "turned":
      p.frame.music = "herb-lamplight";
      return r.beat("梨园 · 纸背","",[["orchFold","将信留在那一年","folded"]]);
    case "folded": {
      p.frame.music = "home";
      const {keep,turned} = letterIn(p.s,letterKey(r.path))!;
      return r.decide("梨树下 · 当年那一笔",(turned ? "阿禾把信对折，夹进了船账。" : "「"+keep.name+"」还留在袖里。")+
        (book === "pearBook" ? "你写下的「一丈二尺」后，又添了好几笔。" : book === "pearKnot" ? "药囊上的尺结已绕不过树干。" : "风过，掌中只余树皮的粗粝。")+
        "树影重又铺满石阶。树下一个孩子举着竹尺。“那两道刻痕，你要带走么？”");
    }
    case "after":
      p.frame.music = "home";
      return r.leave("循渡钟下山，去青石渡","梨树下 · 新的一横",
        kept ? "孩子瞧瞧你的袖口，又摸了摸树干。“还在！我还当您把那一笔拿走了呢。”" :
        "孩子把竹尺贴到树上，脚跟偷偷离了地。门外船工催了两遍，这一回，你等他量完才走。");
  }
}

// Mid-visit saves from the earlier chapter keep their own sequence.
function previousPear(p: Page, r: Road) {
  const { s, v, frame, has } = p;
  const book = pearRecord(s)?.fact;
  const old = r.picked("pearBook");
  const small = r.picked("pearKneel");
  const early = r.picked("pearFirst");
  const motive = s.qiJourney.narrative?.motive;
  const reply = firstAnswer(motive, "ferry");
  const season = {
    spring: "梨花开了一树。树下的孩子们拿衣襟兜着落花，谁也不肯先走。",
    summer: "青梨还硬。几个孩子踩上石阶，轮流去够枝梢最低的那一个。",
    autumn: "晒席上滚着黄梨。一个孩子拿竹竿去勾，梨没勾着，倒把竹竿挂在了枝上。",
    winter: "枝上垂着冰棱。几个孩子在檐下搓着手，等冰化了，要拿空药瓶去接。",
  }[worldSeason(s.month)];
  if (["rings","echo","other","interval","home","reply"].includes(r.at)) frame.music = "empty-yard";
  if (["mark","choose","after","child","bye"].includes(r.at)) frame.music = "home";
  switch (r.at) {
    case "start":
      return r.beat(frame.title, frame.story + "树后传来一声脆响。一个孩子抱着竹尺从旧宅跑出来，鞋底还粘着半片白芷。", [
        ["pearBook","进旧宅，找父亲那一页","house"],
        ["pearBag","在树下解开旧药囊","bag"],
      ]);
    case "house":
      return r.beat("药乡 · 旧宅作了谱堂", oldHouse(p) + "门边的竹尺忽然探进来，轻轻点在「禾」字上。", [
        ["pearPage","翻到阿禾名下","cloth"],
        ["pearDoor","沿着竹尺看向门外","cloth"],
      ]);
    case "bag":
      return r.beat("旧园 · 掌心的针脚",
        (book === "pearKnot" ? "那道量过一丈二尺的结还在。你把线头抻直，老梨树又长粗了。" : "青线早已褪成浅灰。药囊翻到里头，贴着内衬的几针，颜色还同新的一样。") +
        "孩子从树后绕过来，拿袖子在树皮上蹭了两下。“您这个字，跟那上头的好像。”", [
          ["pearThread","把药囊贴到树上","cloth"],
          ["pearStitch","翻出线头，给他看末笔","cloth"],
        ]);
    case "cloth":
      return r.beat("梨树下 · 歪了一笔",
        (old ? (r.picked("pearPage") ? "纸上一个端端正正的「禾」，树上那一个，末笔却歪得厉害。" : "越过门槛，正对着阿禾刻在树上的字。") :
          r.picked("pearStitch") ? "他用指甲挑起末笔，线头底下还藏着一个小结。" : "你把两个字重在一处。布瘪进去一点，歪出去的那一捺就对上了。") +
        "孩子把竹尺贴着树根立好。“这两个人，谁高些？”两道横线一高一低，低的那道，已经快叫树皮合住了。", [
          ["pearKneel","蹲到当年的高度，平视旧刻","rings"],
          ["pearLight","引一线神识，照进树皮深处","rings"],
        ]);
    case "rings":
      return r.beat("旧刻 · 一岁一痕",
        (small ? "你屈膝，低下头。两道刻痕间忽然露出一道斜线。有个人量身量时，脚跟悄悄离了地。" : "木纹在掌中一圈圈亮起。最里头两道浅痕挨在一起，其中一道底下，还有人补了一笔。") +
        "指尖碰到老树，几百道年轮在眼前层层展开。两处有光，一处极细，一处映着雷云。", [
          ["pearFirst","循最细的光，回望筑基那年","echo"],
          ["pearThunder","按住雷纹，回望凝婴那年","echo"],
        ]);
    case "echo":
      return r.beat(early ? "树心 · 筑基" : "树心 · 凝婴", yearRing(p, early) +
        (early ? "那时树根还没越过石阶。院里有人在翻药，竹筛磕在窗沿上。" : "雷声落尽，药乡的江岸已经往外挪了好远。新渡口上挂着一盏你不认得的灯。"), [
          ["pearOther",early ? "顺着年轮，走到雷声落尽时" : "逆着年轮，回到初筑基时","other"],
          ["pearWindow","收拢神识，只看那一扇窗","interval"],
        ]);
    case "other":
      return r.beat(early ? "树心 · 凝婴" : "树心 · 筑基", yearRing(p, !early) +
        "两圈木纹映在一起。窗格换了，屋瓦也换了。檐角挂药篓的铁钩，起初只挂一个小篓，后来挂得满满当当，最后空了。", [
          ["pearWindows","将两年的窗影合在一处","interval"],
        ]);
    case "interval":
      return r.beat("谱堂 · 窗下",
        (r.picked("pearWindow") ? "你把那一圈木纹留在指尖，眼前的旧窗只开了半扇。窗外的影子从矮到高，又慢慢佝偻下去。" : "窗外的梨枝穿过了旧窗影。你伸出手，枝头停在掌中。") +
        (old ? "书页从头翻到尾，父亲的名字和你的名字之间，隔着一行极小的生卒年月。你的那一行，后半截还空着。" : oldHouse(p)), [
          ["pearName","伸手摸一摸父亲的名字","home"],
          ["pearOpen","推开另一扇窗，让风进来","home"],
        ]);
    case "home":
      return r.beat("旧园 · 临行那日",
        (r.picked("pearName") ? "手指抹过纸背，父亲名字底下的纸，薄得透光。" : "白芷的气味从晒场那头过来，药囊贴着胸口动了一下。") +
        (reply ? "那年你站在渡口，船工已经催了两遍。" + reply : "风里传来一声催船的吆喝。你记起离家那天，回头看时，院门还敞着。") +
        "檐下那个拿竹尺的孩子也跟着回头。", [
          ["pearSay","朝当年那株树下答一句","reply"],
          ["pearSilence","把当年的身影留在窗上","reply"],
        ]);
    case "reply": {
      const answer = {
        peak: "“阿禾，我后来与人比剑，赢过，也输过。山外还有好高的山。”",
        life: "“阿禾，我来赴约了。”你抬手摸了摸鬓边，指缝里一根白发也没有。",
        kin: "“背带还结实，放心。”你握紧了药囊，慢慢松开。",
        world: book ? "“那年量过了，一丈二尺。如今可又得拿根长绳来。”" : "“今日我带了尺来。”你向孩子借了那把竹尺。",
        quiet: "“我走了这么远，才知道那天想跟你说什么。阿禾，我还想再走下去。”",
        unspoken: "“我回来了。”屋檐下轻轻响了一声。",
      }[motive ?? "unspoken"];
      return r.beat("窗前 · 回音",
        (r.picked("pearSay") ? answer : "药囊还挂在少年肩头。窗上的影子张了张嘴，转身奔向江边。你抬起手，隔着窗纸送了他一程。") +
        "院里没有人答话。过了一会儿，竹尺在石阶上敲了两下。“您还没告诉我呢。那两道印子，哪一道是您的？”", [
          ["pearPoint","指给他看最矮的那一道","mark"],
          ["pearHeel","学那年量身高的样子，踮起脚","mark"],
        ]);
    }
    case "mark":
      return r.beat("梨树下 · 旧尺",
        (r.picked("pearHeel") ? "孩子一眼便瞧见你的脚跟，笑得手里的尺都拿不稳了。“那得重来！”" : "“这么矮？”他先量了量自己，又仰脸去看你。") +
        (has("graftSpring") ? "洞府那枝梨的影子落在他肩上，一枝在山中，一枝在此地。" : has("graftHome") ? "接枝那一道口子已长平，细细的枝桠里，流过一缕熟悉的灵息。" : "他把一张薄纸按在树上，纸下透出两道细细的横纹。") +
        "“等我长大，这两道印还在么？”", [
          ["pearHand","接过竹尺，抚平旧刻上的纸","choose"],
        ]);
    case "choose":
      return r.decide("梨树下 · 带去天外的身量",
        (book === "pearBook" ? "你留在谱中的「一丈二尺」旁，后人又量过好多回。" : book === "pearKnot" ? "药囊上的尺结轻轻碰着手腕。" : "孩子往旁边挪了半步，给你腾出位置。") +
        "你一收手，指间浮起一缕微光。这一次离山，天门那头再没有这株老梨树。");
    case "after":
      return r.beat("旧园 · 够不够得着", season + (v.homeward?.pear === "keepPear"
        ? "拿尺的孩子盯着你的袖口，忽然跑回树下，摸了摸那两道横线。“还在！我还当您拿走了呢。”"
        : v.homeward?.pear === "measure" ? "孩子坐到你身边，也屈膝去够那道横线。你们的影子从树根一路拖到院门口。"
        : "拿尺的孩子叫来了同伴。他们量完老树，又拿竹尺挨个去量彼此，最小的那一个一直排到最后。"), [
          ["pearChild","将尺交到最小的孩子手里","child"],
          ["pearWatch","往旁边让让，看他们自己量","child"],
        ]);
    case "child":
      return r.beat("梨树下 · 新的一横",
        (r.picked("pearChild") ? "小手把尺横了过来。“你们站好，我来画。”最高的那个乖乖低下了头。" : "最小的孩子悄悄垫了块砖。轮到他时，大家都朝树梢看去。") +
        "炭笔画过树皮，新的一横恰好接在「禾」字的末笔上。孩子们一哄而散。你走到院门边，背后忽然响起脚步声。", [
          ["pearTurn","在门槛外回头","bye"],
        ]);
    case "bye":
      return r.leave("循渡钟下山，去青石渡", "院门 · 船要开了",
        "那孩子一路追来，把一片白芷塞进你掌心。“渡口新修了路，从这边走，来得及！”你顺着他手指的方向望去。远处一道白帆转过江湾，钟声穿过了梨树。");
  }
}
