/** 核实状态的展示逻辑。所有页面都通过这里读取，保证首页、详情页、价格对比页一致。 */
import type { Airport } from './airports.ts';

export type VState = 'verified' | 'stale' | 'unverified';
export type Verification = Airport['data']['verification'];

export const itemLabels: Record<keyof Verification['items'], string> = {
  brand: '品牌资料', officialWebsite: '官方网站', entryLink: '官网入口链接', pricing: '套餐价格', traffic: '套餐流量',
  operation: '品牌上线及运营状态', nodes: '节点线路', protocol: '网络协议', client: '客户端支持', thirdParty: '第三方订阅兼容性',
  coupon: '优惠码', payment: '支付方式', support: '客服渠道', speedTest: '节点测速资料',
};
export const stateLabel: Record<VState, string> = { verified: '已核实', stale: '待更新', unverified: '待核实' };

export const verifyDisclaimer =
  '本站依据品牌公开资料、官方网站信息、套餐资料及站长实际测试记录，对各项机场资料进行整理与核实。核实状态代表对应资料在记录时获得确认，不代表对未来价格、网络稳定性或服务质量作出永久保证。';

const svg = (inner: string) => `<svg class="vi" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">${inner}</svg>`;
const icons = {
  check: svg('<circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M4.6 8.3l2.4 2.4 4.4-4.9" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'),
  shield: svg('<path d="M8 1.2l5.8 2v4.3c0 3.2-2.3 5.7-5.8 7.3C4.5 13.2 2.2 10.7 2.2 7.5V3.2z" fill="currentColor"/><path d="M5.2 7.9l1.9 1.9 3.6-4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  dot: svg('<circle cx="8" cy="8" r="4.2" fill="currentColor"/>'),
  gauge: svg('<circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M4 10.4a4.3 4.3 0 018 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><path d="M8 10l2.3-2.6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>'),
  alert: svg('<circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M8 4.2v4.5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="8" cy="11.4" r="1" fill="#fff"/>'),
  ring: svg('<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/>'),
};
type Icon = keyof typeof icons;

export function badge(state: VState, text: string, icon: Icon = 'check'): string {
  const ic = state === 'verified' ? icons[icon] : state === 'stale' ? icons.alert : icons.ring;
  return `<span class="vbadge v-${state}">${ic}${text}</span>`;
}

/** 站点入口、价格、运营、测速四枚摘要标签 */
export function summaryBadges(v: Verification): string[] {
  const it = v.items;
  const site = v.officialWebsiteVerified ? badge('verified', '官网已核实', 'shield') : badge(it.officialWebsite.status, it.officialWebsite.status === 'unverified' ? '官网待核实' : '官网待更新');
  const price = v.pricingVerified ? badge('verified', '价格已核实', 'check') : badge(it.pricing.status === 'verified' ? 'stale' : it.pricing.status, it.pricing.status === 'stale' ? '价格待更新' : '价格待核实');
  const op = v.operationalStatus === 'normal' ? badge('verified', '正常运营', 'dot') : v.operationalStatus === 'stale' ? badge('stale', '运营待更新') : badge('unverified', '运营待核实');
  const speed = v.speedTestVerified === 'owner' ? badge('verified', '站长实测 · 已记录', 'gauge') : v.speedTestVerified === 'vendor' ? (it.speedTest.status === 'verified' ? badge('verified', '品牌方测速 · 已核实', 'gauge') : badge('stale', '品牌方测速 · 待更新')) : badge('stale', '测速待更新');
  // 官网已核实但推广注册入口有问题时单独提示，避免读者误以为按钮指向官网域名
  const entry = v.officialWebsiteVerified && it.entryLink.status !== 'verified' ? [badge(it.entryLink.status, '注册入口待确认')] : [];
  return [site, ...entry, price, op, speed];
}

export function summaryHtml(v: Verification): string {
  return summaryBadges(v).join('');
}

export function countChip(v: Verification): string {
  const s: VState = v.verificationStatus === 'verified' ? 'verified' : v.verificationStatus === 'partial' ? 'stale' : 'unverified';
  const label = v.verificationStatus === 'verified' ? '核实' : v.verificationStatus === 'partial' ? '部分核实' : '待核实';
  return `<span class="vbadge v-${s}">${s === 'verified' ? icons.check : s === 'stale' ? icons.alert : icons.ring}${label} ${v.verifiedCount}/${v.totalCount}</span>`;
}
