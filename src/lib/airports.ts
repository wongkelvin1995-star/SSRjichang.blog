import { getCollection, type CollectionEntry } from 'astro:content';
import { monthlyEquivalent, type Cycle, type PlanRow } from './calc.ts';

export type Airport = CollectionEntry<'airports'>;
export type Tier = Airport['data']['plans'][number];

/** 按站长指定顺序返回机场条目（编辑推荐顺序，不是测速排名）。 */
export async function getAirports(): Promise<Airport[]> {
  const list = await getCollection('airports');
  return list.sort((a, b) => a.data.order - b.data.order);
}

export const isSS = (a: Airport) => a.data.ss.status === 'confirmed';
export const isSSR = (a: Airport) => a.data.ssr.status === 'confirmed';

export function classify(a: Airport['data']) {
  const ss = a.ss.status === 'confirmed';
  const ssr = a.ssr.status === 'confirmed';
  if (ss && ssr) return 'SS 与 SSR 均兼容';
  if (ssr) return 'ShadowsocksR 兼容';
  if (ss) return a.otherProtocols.length ? 'Shadowsocks 兼容 · 多协议' : 'Shadowsocks 兼容';
  if (a.otherProtocols.length > 1) return '其他多协议（未列 SS）';
  if (a.otherProtocols.length) return `${a.otherProtocols[0]} 协议（未列 SS）`;
  return '协议待核实';
}

export function protocolList(a: Airport['data']): string[] {
  return [
    ...(a.ss.status === 'confirmed' ? ['Shadowsocks'] : []),
    ...(a.ssr.status === 'confirmed' ? ['ShadowsocksR'] : []),
    ...a.otherProtocols,
  ];
}

export function toRows(airports: Airport[]): PlanRow[] {
  return airports.flatMap((a) =>
    a.data.plans.flatMap((t) =>
      (Object.entries(t.prices) as [Cycle, number | undefined][])
        .filter((e): e is [Cycle, number] => e[1] !== undefined)
        .map(([cycle, price]) => ({
          key: `${a.id}:${t.id}:${cycle}`,
          tier: `${a.id}:${t.id}`,
          brand: a.data.name,
          slug: a.id,
          plan: t.name,
          cycle,
          price,
          monthlyTrafficGB: t.monthlyTrafficGB,
          totalTrafficGB: t.totalTrafficGB,
          ss: a.data.ss.status,
          ssr: a.data.ssr.status,
          otherProtocols: a.data.otherProtocols,
          thirdParty: a.data.thirdParty,
          condition: a.data.subscriptionCondition,
          limitations: a.data.limitations,
          coupons: a.data.coupons.map((c) => c.code),
          suitableFor: a.data.suitableFor[0],
          vPrice: a.data.verification.pricingVerified ? 'verified' : a.data.verification.items.pricing.status === 'verified' ? 'stale' : a.data.verification.items.pricing.status,
          vSite: a.data.verification.items.officialWebsite.status,
        })),
    ),
  );
}

/** 最低的真实月付价，以及最低的年付折算月均价（不含独享定制与一次性流量包）。 */
export function entryPrices(a: Airport) {
  const regular = toRows([a]).filter((r) => r.monthlyTrafficGB !== null);
  const dedicated = new Set(a.data.plans.filter((t) => t.kind === 'dedicated').map((t) => `${a.id}:${t.id}`));
  const pick = (cycle: Cycle) =>
    regular
      .filter((r) => r.cycle === cycle && !dedicated.has(r.tier))
      .sort((x, y) => monthlyEquivalent(x.price, x.cycle)! - monthlyEquivalent(y.price, y.cycle)!)[0];
  return { month: pick('month'), year: pick('year') };
}
