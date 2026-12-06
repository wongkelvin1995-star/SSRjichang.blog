/** 由统一机场数据库推导的选购视图。只做价格与流量运算，不产生任何性能结论。 */
import { type Airport, isSS, toRows } from './airports.ts';
import { costPerGB, type PlanRow } from './calc.ts';

const dedicatedSet = (list: Airport[]) =>
  new Set(list.flatMap((a) => a.data.plans.filter((t) => t.kind === 'dedicated').map((t) => `${a.id}:${t.id}`)));

/** 资料列明 SS 的机场的普通月付档位 */
export function ssMonthly(list: Airport[]): PlanRow[] {
  const ss = list.filter(isSS);
  const ded = dedicatedSet(ss);
  return toRows(ss).filter((r) => r.cycle === 'month' && r.monthlyTrafficGB !== null && !ded.has(r.tier));
}

export function underBudget(list: Airport[], max: number) {
  return ssMonthly(list).filter((r) => r.price <= max).sort((a, b) => a.price - b.price || b.monthlyTrafficGB! - a.monthlyTrafficGB!);
}

/** 每家只取每 GB 成本最低的月付档位 */
export function bestValuePerBrand(list: Airport[]) {
  const best = new Map<string, PlanRow>();
  for (const r of ssMonthly(list)) {
    const cur = best.get(r.slug);
    if (!cur || costPerGB(r)! < costPerGB(cur)!) best.set(r.slug, r);
  }
  return [...best.values()].sort((a, b) => costPerGB(a)! - costPerGB(b)!);
}

export function highTraffic(list: Airport[], min = 700) {
  return ssMonthly(list).filter((r) => r.monthlyTrafficGB! >= min).sort((a, b) => costPerGB(a)! - costPerGB(b)!);
}

export function yearPacks(list: Airport[]) {
  const ids = new Set(list.flatMap((a) => a.data.plans.filter((t) => t.kind === 'yearpack').map((t) => `${a.id}:${t.id}`)));
  return toRows(list.filter(isSS)).filter((r) => ids.has(r.tier) && r.cycle === 'year').sort((a, b) => a.price - b.price);
}

export function dataPacks(list: Airport[]) {
  return toRows(list.filter(isSS)).filter((r) => r.cycle === 'once').sort((a, b) => costPerGB(a)! - costPerGB(b)!);
}
