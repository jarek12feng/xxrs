# 故人刀 · 秦照晚

2026-12-27，男主路线，存档版本 158。以下含结局。

## 从哪儿开始

筑基在行前居空闲时，打开[炉边 · 秦照晚](forge.jpg)。可以取一截玄铁，也可以看俞枭演逆水刀。错过初见仍可从金丹古渡接入。古渡案过去至少三个月，空闲时看「故人刀」。每次见面后的提示和见闻里会留下下一步线索。修行、行旅照常计月，看对白和交手不扣年月。

| 古渡旧事 | 重逢 |
| --- | --- |
| 斩俞枭、取断刀、账册焚毁 | 她问遗言，拔听雪讨债。说谎到查清旧案时会被拆穿 |
| 断刀脉、留账册 | 对手印查供状，追七笔入山钱 |
| 交托案房 | 拓印寻人，俞枭去向未明 |
| 到得太迟，只破印中残留刀意 | 辨旧刀送别，无寻仇战 |

## 后果与边界

- 炉前只救人会放走携印人。只抢印会伤她的右手，若当时尚未结婴，后面的寿元也会改变。剑修佩剑、长春携瓶、吐纳御灵宝、元婴分念或消耗护脉丹，可同时取印救人。炉印能削去未了后山母印两万气势。
- 她拦下第一枚透骨钉。之后才有修器、木匣和崖边重逢。可告辞、只论刀法，或留下听她说话。只有最后一种能看到她欲言又止的辞别。
- 苏婉宁须已经结契且当时能在场，才有洞府门前的茶。没有第二条道侣线，不累计秦照晚好感，不写苏婉宁的选择、婚契和结局，不把支线设为破境条件。
- 元婴旧案落定后可结交、相忘或留下旧仇。同境界才可接下雪岭生死战。越线前可以拒战，越线后败亡。错过她的寿限时，已结识且仍有旧事者能回旧铺见学徒。

## 试玩

用 [规则实录](../../../tests/qin-zhaowan.test.ts) 中的男主林知远、木灵根、种子 277 从新人生跑到元婴，按同路线生成各段存档。Chrome 独立测试环境中从「继续游戏」分段点击，桌面 1280 × 720，另抽查 820 × 720。结契对照档在同一条实录上设置已结契、答应心意与伴侣标记，通过游戏校验后载入。未从头重玩苏婉宁全线。

| 现场 | 检查内容 |
| --- | --- |
| [红衣问刀](question.jpg) · [较窄窗口](narrow.jpg) | 遗言、腰牌、还刃、谎言、拔刀。复查窄窗五个选项与滚动范围 |
| [听雪出鞘](battle.jpg) · [水边伏击](ambush.jpg) | 普通战能收招。读刀守、辨、守、辨、攻，胜后收手。开局连攻败退，增加伤势。伏弩客首击由秦照晚截住 |
| [地火炉](fire.jpg) · [救人](save.jpg) · [守火结算](repair.jpg) | 分别选择救人和长春药气两全，复查脚下落点、玄铁实得和木匣提示 |
| [崖边](sunset.jpg) · [洞府外](tea.jpg) · [北岭辞行](farewell.jpg) | 结契档接匣，未结契档没有洞府戏。核对对白、人物朝向、离场和道侣记录 |
| [雪山埋剑](death.jpg) | 拒绝再谈旧案，接战后连续失招，确认进入死亡结算 |

核对了开声后播放的问刀、交锋、收刀曲目与格挡音效。未做设备听感、真人节奏、Steam 或全部分辨率验收。截图为分段试玩，部分拍摄后调整了年龄标注和提示文字。

## 美术记录

三张透明 PNG 由内置 ImageGen 生成，按场景引用。出刀图用炉边立绘作参考。以下为实际提示词。

### [public/art/qin-zhaowan/forge.png](../../../public/art/qin-zhaowan/forge.png)

```text
Generate one new transparent full-body in-game character cutout, portrait 2:3 canvas. Original character Qin Zhaowan, adult Chinese woman age 29, wandering saber bladesmith in a classical Chinese xianxia RPG. Exquisitely hand-painted semi-realistic Chinese wuxia illustration rendered in detailed opaque gouache and ink with subtle natural textures, lifelike adult proportions (7.5 heads tall), grounded restrained human beauty. Single entire figure head to toe both boots visible with just a small transparent margin, no ground, no shadow, no background, no text. Three-quarter stance facing the viewer's LEFT, eyes looking to the left, resolute closed mouth, black hair tied in a high long ponytail with a simple bronze clasp. Deep cinnabar red narrow-sleeved cross-collar hanfu robes, weathered split hem layered with dark oxblood pleats over dark trousers and short black cloth boots, blackened leather bracers with a few subtle old pale burn marks on the right hand, work belt with a small smith's hammer. She rests one hand on the hilt of a long elegant traditional Chinese single edged dao sword in its dark scabbard at her left hip, the other steadies the scabbard, ready to draw. Distinctive slightly windblown silhouette with long black ponytail and coat trailing to the right. Hands anatomically precise. Soft daylight from upper left. No modern elements, no fantasy armor, no anime, no photorealism, no lettering, fully isolated alpha sprite.
```

### [public/art/qin-zhaowan/saber.png](../../../public/art/qin-zhaowan/saber.png)

```text
Edit the supplied transparent game sprite to create her combat pose, keeping the very same adult character, hairstyle, costume, brushwork and proportions. Single isolated full-body cutout on genuine transparent alpha. Change her pose: in a tense Chinese saber-fighting stance, takes one step to the left and draws her single saber. She faces and looks to the LEFT. She holds the long gently curved, broad bright steel blade unsheathed, one hand firmly grasping hilt, point extending forward and slightly down to the viewer's lower left, other hand behind her holding the empty scabbard to the right. Keep her upright and both boots firmly on the same baseline. Show ENTIRE figure, entire blade and boots. No background, no lettering, no effects, no floor shadow. Only one woman, one sword and one empty scabbard.
```

### [public/art/qin-zhaowan/ambush.png](../../../public/art/qin-zhaowan/ambush.png)

```text
Original character sprite for a Chinese cultivation RPG. Isolated full body male Chinese adult ambusher in a dark ink blue scarf mask covering nose and mouth, hair tied in small Chinese topknot, black narrow sleeve hanfu with ink blue overcoat and grey cloth belt, cloth boots, in an alert low attacking stance looking to the viewer's LEFT. He holds a short wooden Chinese crossbow aimed low to viewer left in his two hands. No sword. Gritty hand painted semi-realistic Eastern wuxia game art, textured gouache, subtle daylight, life-like anatomy. Transparent alpha cutout, no background or shadow, both feet and whole weapon entirely in frame without clipping. Full upright portrait 2:3 ratio, minimal padding at top and bottom, one figure, no writing or frame. No modern or industrial details.
```
