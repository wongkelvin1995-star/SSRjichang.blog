/** 套餐对比表：按档位分行（同一行的价格对应同一份流量），服务端与浏览器端共用。 */
import { type PlanRow, cycleLabel, supportLabel, thirdPartyLabel, monthlyEquivalent, costPerGB, yuan, gb, escapeHtml as e } from './calc.ts';
import { badge } from './verify.ts';

export const columns = ['品牌', '套餐', '月付价格', '年付价格', '年付折算月均', '其他周期', '每月流量', '每 GB 成本', '其他协议', 'SS', 'SSR', '订阅获取条件', '优惠码', '适合用户'];

export interface Filters {
  maxMonthly: number | null;
  minTraffic: number | null;
  cycle: 'any' | 'month' | 'year';
  ss: boolean;
  ssr: boolean;
  multi: boolean;
  thirdParty: boolean;
}

export function groupTiers(rows: PlanRow[]): PlanRow[][] {
  const m = new Map<string, PlanRow[]>();
  for (const r of rows) (m.get(r.tier) ?? m.set(r.tier, []).get(r.tier)!).push(r);
  return [...m.values()];
}

export function applyFilters(tiers: PlanRow[][], f: Filters): PlanRow[][] {
  return tiers.filter((t) => {
    const r = t[0];
    const inCycle = f.cycle === 'any' ? t : t.filter((x) => x.cycle === f.cycle);
    if (!inCycle.length) return false;
    if (f.maxMonthly !== null) {
      const eqs = inCycle.map((x) => monthlyEquivalent(x.price, x.cycle)).filter((n): n is number => n !== null);
      if (!eqs.length || Math.min(...eqs) > f.maxMonthly) return false;
    }
    if (f.minTraffic !== null && (r.monthlyTrafficGB === null || r.monthlyTrafficGB < f.minTraffic)) return false;
    if (f.ss && r.ss !== 'confirmed') return false;
    if (f.ssr && r.ssr !== 'confirmed') return false;
    if (f.multi && r.otherProtocols.length + (r.ss === 'confirmed' ? 1 : 0) + (r.ssr === 'confirmed' ? 1 : 0) < 2) return false;
    if (f.thirdParty && r.thirdParty !== 'yes' && r.thirdParty !== 'conditional') return false;
    return true;
  });
}

export function rowHtml(t: PlanRow[], showBadges = true): string {
  const r = t[0];
  const by = (c: string) => t.find((x) => x.cycle === c);
  const month = by('month');
  const year = by('year');
  const once = by('once');
  const brand = r.mine ? `${e(r.brand)} <span class="tag">你录入</span>` : `<a href="/airports/${e(r.slug)}/">${e(r.brand)}</a>`;
  const vb = !showBadges || r.mine || !r.vPrice ? '' : `<br><span class="vrow">${badge(r.vPrice, r.vPrice === 'verified' ? '价格已核实' : r.vPrice === 'stale' ? '价格待更新' : '价格待核实')}${badge(r.vSite!, r.vSite === 'verified' ? '官网已核实' : r.vSite === 'stale' ? '官网待更新' : '官网待核实', 'shield')}</span>`;
  const others = t.filter((x) => x.cycle !== 'month' && x.cycle !== 'year').map((x) => `${cycleLabel[x.cycle]} ${yuan(x.price)}`);
  const traffic = r.totalTrafficGB ? `一次性 ${gb(r.totalTrafficGB)}` : gb(r.monthlyTrafficGB);
  const per = (x: PlanRow | undefined, label: string) => {
    const c = x ? costPerGB(x) : null;
    return c === null ? '' : `${label} ¥${c.toFixed(3)}`;
  };
  const cost = [per(month, '月付'), per(year, '年付'), per(once, '一次性')].filter(Boolean).join('<br>') || '—';
  return `<tr><th scope="row">${brand}${vb}</th>
<td>${e(r.plan)}</td>
<td class="num">${month ? yuan(month.price) : '—'}</td>
<td class="num">${year ? yuan(year.price) : '—'}</td>
<td class="num">${year ? yuan(monthlyEquivalent(year.price, 'year')) : '—'}</td>
<td>${others.join('<br>') || '—'}</td>
<td class="num">${traffic}</td>
<td class="num">${cost}</td>
<td>${e(r.otherProtocols.join('、') || '—')}</td>
<td>${supportLabel[r.ss]}</td>
<td>${supportLabel[r.ssr]}</td>
<td>${thirdPartyLabel[r.thirdParty]}${r.condition ? `<br><span class="fine">${e(r.condition)}</span>` : ''}</td>
<td>${e(r.coupons.join('、') || '—')}</td>
<td>${e(r.suitableFor || '—')}</td></tr>`;
}

/** 渲染多行；同一品牌的核实标签只在该品牌第一行出现，避免重复占位。 */
export function rowsHtml(tiers: PlanRow[][]): string {
  return tiers.map((t, i) => rowHtml(t, i === 0 || tiers[i - 1][0].slug !== t[0].slug || !!t[0].mine)).join('');
}
