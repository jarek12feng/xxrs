import type { Place, State } from '../world';
/** Completed facts survive leaving the atlas and reloading; reading never pays again. */
export function explorationClosure(s:State,place:Place){
 if(s.journey.maps[place]!==3)return;
 if(place==='valley')return {
  title:'旧营地的刻痕已辨清',speaker:'回春谷行路手记',
  body:s.journey.approach==='rescue'?'受伤的采药人已经脱险，营地笔记也保住了。药篓上的刻痕与雾岭线索一一对应。':s.journey.approach==='trace'?'营地笔记已收妥，采药人由同伴接走。你留下了雾岭线索，但没有听到他的那段见闻。':'旧营地与刻痕的线索已记下，下一段寻访通往雾岭。',
  quote:s.journey.approach==='rescue'?'他认出了刻痕，也答应替你向陆迟报平安。':s.journey.approach==='trace'?'那段见闻没有问到；笔记里的方向仍可继续查。':'线索已留存，重新翻看不会重做那次选择。',
  kept:s.journey.known.includes('herb')?'辨草录已在功法中，可比较并装配；此前收到的谢礼不会因重访再次发放。':'营地的线索已收妥，雾岭的方向也已记下。',
  next:'雾岭线索已留在图上，可按自己的修行准备决定何时前往。',
 };
 if(place==='peak')return {
  title:'雾海航图已收入行囊',speaker:'航图背记',
  body:'雾岭尽头的航线已抄清，隐在山瘴后的孤灯有了可以辨认的方向。此处阻路的交锋已经结束。',
  quote:'灯不灭，归人便有路。',
  kept:s.journey.known.includes('lantern')?'照夜篇已在功法中；雾海航图保留，重看无需再次交锋或领取谢礼。':'雾海航图已保留，随时可以再辨认通往孤灯的航线。',
  next:'可以循航图继续查守灯人的近况，也可以先回去整备。',
 };
 return {
  title:'家书已到，家门仍在',speaker:'陆迟母亲留下的话',
  body:'亲笔信已交到母亲手里。守灯人仍须留守，陆迟已接过回信纸；家人不再只望着山路等一个影子。',
  quote:'既然信能送来，就替我回一句，家里的门没换。',
  kept:'送信的谢礼已经入囊；家书送达的记录保留，不会因为重看再次发奖。',
  next:'这段寻亲已有收束。可以看看人物近况，继续自己的道途。',
 };
}
