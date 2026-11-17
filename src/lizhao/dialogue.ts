import type { Lizhao } from './state';

export function lizhaoDialogue(l: Lizhao): readonly string[] {
  if (l.allocation === 'seize' && ['settled', 'exposed', 'repelled', 'killed', 'bypassed'].includes(l.pursuit)) return ['追药的事告一段落了，港口的药柜还照常开着。', '要补药便按柜上的章程来，旁人的私事，我不替谁应承。'];
  if (l.allocation === 'seize') return ['拿走的那份余药，原先有人订下。港口已经为这事起了争执。', '炉火的事我能照看，人情账，你得自己说清。'];
  if (l.allocation === 'share') return ['你留下的排潮法，我收在药柜里了。下一船药也用得上。', '你的药份封好了。下回缺药，沿这条老路来找。'];
  if (l.allocation === 'private') return ['各人的药份已经分清，余下的争论就放下吧。', '药匣封紧些，莫让海雾又沾进去。'];
  if (l.route !== 'none' && !l.recipeVerified) return ['行装就在药囊旁，缺什么再添。', '潮毒最会趁人逞强。路不稳便回来，认准的石道不会跑。'];
  if (l.recipeVerified) return ['药滴凝稳了，你的那两份我已封好。', '余下药株和排潮记录，咱们坐下来分清，省得日后伤和气。'];
  return ['闻见这股涩气没有？药性叫海潮浸乱了。', '先辨清再入炉。药还没炼成，急着分也只是分一把废草。'];
}

export function hanDialogue(l: Lizhao): readonly string[] {
  if (['killed', 'bypassed', 'repelled', 'settled', 'exposed'].includes(l.pursuit)) return [];
  return l.pursuit === 'defeated'
    ? ['这场是我输了。', '要如何了结，你直说。别拿空话折辱我。']
    : ['那份药材的账，还没说清。', '我既在这里等你，就不会听两句好话便让路。'];
}
