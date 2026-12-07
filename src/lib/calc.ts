/** 套餐成本与匹配的纯函数：服务端页面、浏览器工具与单元测试共用。 */

export type Cycle = 'month' | 'quarter' | 'halfyear' | 'year' | 'twoyear' | 'threeyear' | 'once';
export type SupportStatus = 'confirmed' | 'unsupported' | 'unverified';
export type ThirdParty = 'yes' | 'conditional' | 'no' | 'unknown';

export interface PlanRow {
  key: string;
  /** 同一档位（同一份流量）的标识 */
  tier: string;
  brand: string;
  slug: string;
  plan: string;
  cycle: Cycle;
  price: number;
  monthlyTrafficGB: number | null;
  totalTrafficGB: number | null;
  ss: SupportStatus;
  ssr: SupportStatus;
  otherProtocols: string[];
  thirdParty: ThirdParty;
  condition: string;
  limitations: string[];
  coupons: string[];
  suitableFor: string;
  /** 核实摘要（来自统一核实数据）：价格与官网入口 */
  vPrice?: 'verified' | 'stale' | 'unverified';
  vSite?: 'verified' | 'stale' | 'unverified';
  /** true 表示读者在本机录入的条目，而非本站资料 */
  mine?: boolean;
}

export const cycleLabel: Record<Cycle, string> = {
  month: '月付',
  quarter: '季付',
  halfyear: '半年付',
  year: '年付',
  twoyear: '两年付',
  threeyear: '三年付',
  once: '一次性',
};

export const supportLabel: Record<SupportStatus, string> = {
  confirmed: '资料列明支持',
  unsupported: '不支持',
  unverified: '资料未列出',
};

export const thirdPartyLabel: Record<ThirdParty, string> = {
  yes: '提供',
  conditional: '需联系客服',
  no: '不提供',
  unknown: '待核实',
};

export function cycleMonths(c: Cycle): number | null {
  return { month: 1, quarter: 3, halfyear: 6, year: 12, twoyear: 24, threeyear: 36, once: null }[c];
}

/** 折算月均价。一次性套餐没有固定周期，返回 null。 */
export function monthlyEquivalent(price: number, cycle: Cycle): number | null {
  const m = cycleMonths(cycle);
  return m ? price / m : null;
}

export function totalTraffic(p: Pick<PlanRow, 'cycle' | 'monthlyTrafficGB' | 'totalTrafficGB'>): number | null {
  const m = cycleMonths(p.cycle);
  if (m === null) return p.totalTrafficGB;
  return p.monthlyTrafficGB === null ? null : p.monthlyTrafficGB * m;
}

export function costPerGB(p: Pick<PlanRow, 'price' | 'cycle' | 'monthlyTrafficGB' | 'totalTrafficGB'>): number | null {
  const t = totalTraffic(p);
  return t ? p.price / t : null;
}

export interface CostInput {
  price: number;
  cycle: Cycle;
  trafficGB: number | null;
  usedPerMonthGB: number | null;
  discountPercent: number;
  discountAmount: number;
  /** 一次性流量包预计用几个月 */
  onceMonths?: number | null;
}

export function costBreakdown(i: CostInput) {
  const paid = Math.max(0, i.price * (1 - i.discountPercent / 100) - i.discountAmount);
  const months = cycleMonths(i.cycle) ?? (i.onceMonths || null);
  const allotted = i.trafficGB === null ? null : i.cycle === 'once' ? i.trafficGB : i.trafficGB * (months as number);
  let used: number | null = null;
  if (allotted !== null && i.usedPerMonthGB !== null && months) used = Math.min(allotted, i.usedPerMonthGB * months);
  return {
    paid,
    months,
    monthly: months ? paid / months : null,
    allotted,
    perGB: allotted ? paid / allotted : null,
    used,
    perUsedGB: used ? paid / used : null,
    usageRate: allotted && used !== null ? used / allotted : null,
  };
}

export interface MatchQuery {
  budgetPerMonth: number;
  trafficPerMonthGB: number;
  cycle: 'any' | 'month' | 'year';
  protocol: 'any' | 'ss' | 'ssr';
}

/** 返回匹配套餐以及每一类被排除的原因计数。缺少数据的套餐不会被当作符合。 */
export function matchPlans(rows: PlanRow[], q: MatchQuery) {
  const excluded = { cycle: 0, protocol: 0, price: 0, traffic: 0, incomplete: 0 };
  const matched: PlanRow[] = [];
  for (const r of rows) {
    if (q.cycle !== 'any' && r.cycle !== q.cycle) { excluded.cycle++; continue; }
    if (q.protocol !== 'any' && r[q.protocol] !== 'confirmed') { excluded.protocol++; continue; }
    const eq = monthlyEquivalent(r.price, r.cycle);
    if (eq === null || r.monthlyTrafficGB === null) { excluded.incomplete++; continue; }
    if (eq > q.budgetPerMonth) { excluded.price++; continue; }
    if (r.monthlyTrafficGB < q.trafficPerMonthGB) { excluded.traffic++; continue; }
    matched.push(r);
  }
  matched.sort((a, b) => monthlyEquivalent(a.price, a.cycle)! - monthlyEquivalent(b.price, b.cycle)!);
  // 同一档位只保留折算最低的付款周期
  const seen = new Set<string>();
  return { matched: matched.filter((r) => !seen.has(r.tier) && !!seen.add(r.tier)), excluded };
}

export function yuan(n: number | null, digits = 2): string {
  return n === null ? '—' : `¥${Number(n.toFixed(digits))}`;
}
export function gb(n: number | null): string {
  return n === null ? '—' : `${Number(n.toFixed(1))} GB`;
}
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
