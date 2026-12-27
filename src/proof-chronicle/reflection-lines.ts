import type { Fact } from './content';

type Commitment = 'stay' | 'teach';
interface ReflectionMoment {
  weight: number;
  commitment: Commitment;
  keep: string;
  entrust: string;
}

// A person, site or record can be left in established hands. An affirmative
// response says what the player will personally take responsibility for.
export const reflectionMoments: Partial<Record<Fact, ReflectionMoment>> = {
  leaveHome: {
    weight: 100, commitment: 'stay',
    keep: '往后我来照应药乡的路', entrust: '让后来的药船各走各的路',
  },
  returnHome: {
    weight: 100, commitment: 'stay',
    keep: '往后我去帮药乡守晒场', entrust: '晒药的事交给家里人照看',
  },
  longLife: {
    weight: 80, commitment: 'stay',
    keep: '我留下再看一轮百年明月', entrust: '把望月的竹椅留在江边',
  },
  summit: {
    weight: 80, commitment: 'teach',
    keep: '接下后来人递来的战帖', entrust: '将试剑台留给下一辈',
  },
  unbound: {
    weight: 80, commitment: 'stay',
    keep: '独自再走一趟旧路', entrust: '把行囊送给将远行的人',
  },
  devotion: {
    weight: 80, commitment: 'stay',
    keep: '去赴一场旧约', entrust: '把相约的地方记在信里',
  },
  inquiry: {
    weight: 80, commitment: 'teach',
    keep: '再授一回分念的法门', entrust: '将分念心得留在藏书阁',
  },
  shelter: {
    weight: 80, commitment: 'stay',
    keep: '往后仍由我亲手留退路', entrust: '把认归路的记号留在岸上',
  },
  witness: {
    weight: 80, commitment: 'teach',
    keep: '亲手教后来人辨别凭据', entrust: '把凭据留给当值的人',
  },
  keeping: {
    weight: 80, commitment: 'stay',
    keep: '去替往后的同行人守约', entrust: '将旧约收入路册，交后人照看',
  },
  ferryEscort: {
    weight: 60, commitment: 'stay',
    keep: '仍在无名渡接送末班船', entrust: '末班船以后托给当值的渡工',
  },
  ferryBreak: {
    weight: 76, commitment: 'teach',
    keep: '把破闸伤簿的教训传下去', entrust: '把那半截铜线留在新簿旁',
  },
  ferryOpen: {
    weight: 70, commitment: 'teach',
    keep: '亲手教人如何护名留证', entrust: '把裁过姓名的副簿交给渡工',
  },
  pactSeize: {
    weight: 90, commitment: 'teach',
    keep: '把我先动手那一笔也写进手稿', entrust: '把当初的分取簿留在照玄',
  },
  suMap: {
    weight: 55, commitment: 'teach',
    keep: '亲授图上两个归路记号', entrust: '那半张图仍由她做主',
  },
  suRescue: {
    weight: 85, commitment: 'stay',
    keep: '往后我来守古道的外侧归绳', entrust: '把古道的归绳交给当值船工',
  },
  suSupplied: {
    weight: 65, commitment: 'stay',
    keep: '留在岸上，候每一班归船', entrust: '让下一班药船捎药，照常走',
  },
  suAlone: {
    weight: 65, commitment: 'teach',
    keep: '教后来人认清实测的水线', entrust: '把原图留在古渡',
  },
  shareCharts: {
    weight: 75, commitment: 'teach',
    keep: '照着公图，亲手领后来人走一趟', entrust: '把署过名的公图交给旧同道',
  },
  sealCharts: {
    weight: 75, commitment: 'teach',
    keep: '另教可传的法子，私记仍收好', entrust: '把行记收好，各自守原约',
  },
  lizhaoShare: {
    weight: 70, commitment: 'teach',
    keep: '亲手把排潮法教给下一班', entrust: '把排潮簿交给当值药工',
  },
  lizhaoSeize: {
    weight: 90, commitment: 'teach',
    keep: '教人排潮，也写下我扣药那一笔', entrust: '把当年的领药签留在原处',
  },
};
