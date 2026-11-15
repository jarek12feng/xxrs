import { createApp, h, ref } from 'vue';
import ActionFeedback from '../src/ActionFeedback.vue';
import type { ActionReceipt } from '../src/action-feedback';
import '../src/style.css';
const months = ref(60), serial = ref(0);
createApp({ render: () => h('main', [
  h('nav', { style: 'position:fixed;top:0;z-index:200' }, [1,6,18,60,120].map(n => h('button', { onClick: () => { months.value = n; serial.value++; } }, `${n}月 · 重播`))),
  h('div', { class: 'feedback-layer' }, h(ActionFeedback, { key: serial.value, expanded: true, receipt: {
    title: '出关 · 灵息渐稳', tone: 'success', ritual: null, months: months.value,
    changes: [], notes: ['隔离表现预览，不读写游戏存档。'], cost: '', next: '收拾行装，再赴山外。',
    retreat: { startMonth: 11, startAge: 203, months: months.value, requestedMonths: months.value, gender: 'male', realm: 1 },
  } satisfies ActionReceipt })),
]) }).mount('#app');
