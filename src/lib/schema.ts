import { z } from 'astro/zod';

const day = z.coerce
  .date()
  .transform((d) => d.toISOString().slice(0, 10));

/** 协议状态：confirmed 表示有书面资料列明，且必须写明依据与日期；它不代表本站独立实测。 */
const support = z
  .object({
    status: z.enum(['confirmed', 'unsupported', 'unverified']),
    evidence: z.string().default(''),
    verifiedAt: day.optional(),
  })
  .refine((s) => s.status !== 'confirmed' || (s.evidence.trim().length > 0 && !!s.verifiedAt), {
    message: 'status 为 confirmed 时必须同时填写 evidence（依据）和 verifiedAt（核对日期）',
  });

const price = z.number().positive().optional();

/** 一个档位对应一份流量，可有多个计费周期价格。 */
const tier = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    kind: z.enum(['cycle', 'yearpack', 'datapack', 'dedicated']),
    monthlyTrafficGB: z.number().positive().nullable(),
    totalTrafficGB: z.number().positive().nullable(),
    /** 各周期实际支付的总价（人民币元） */
    prices: z.object({ month: price, quarter: price, halfyear: price, year: price, twoyear: price, threeyear: price, once: price }),
    note: z.string().default(''),
  })
  .refine((t) => Object.values(t.prices).some((v) => v !== undefined), { message: '档位至少需要一个价格' })
  .refine((t) => (t.kind === 'datapack' ? t.monthlyTrafficGB === null : t.totalTrafficGB === null), {
    message: '一次性流量包只填 totalTrafficGB，周期档位只填 monthlyTrafficGB',
  });

const vState = z.enum(['verified', 'stale', 'unverified']);
const vItem = z.object({ status: vState, sources: z.array(z.string()), note: z.string().default('') });
const itemKeys = ['brand', 'officialWebsite', 'entryLink', 'pricing', 'traffic', 'operation', 'nodes', 'protocol', 'client', 'thirdParty', 'coupon', 'payment', 'support', 'speedTest'] as const;

/** 品牌资料核实：本站对资料在记录时获得确认的状态，不是第三方认证。 */
const verification = z.object({
  verificationStatus: z.enum(['verified', 'partial', 'pending']),
  verifiedCount: z.number().int(),
  totalCount: z.number().int(),
  officialWebsiteVerified: z.boolean(),
  pricingVerified: z.boolean(),
  operationalStatus: z.enum(['normal', 'stale', 'unknown']),
  protocolVerified: z.boolean(),
  clientVerified: z.boolean(),
  speedTestVerified: z.enum(['owner', 'vendor', 'none']),
  couponVerified: z.boolean(),
  verifiedAt: day,
  verificationSource: z.array(z.string()).min(1),
  items: z.object(Object.fromEntries(itemKeys.map((k) => [k, vItem])) as Record<(typeof itemKeys)[number], typeof vItem>),
});

export const airportSchema = z.object({
  verification,
  name: z.string().min(1),
  nameEn: z.string().default(''),
  /** 站长指定的编辑推荐顺序 */
  order: z.number().int().positive(),
  intro: z.string().min(1),
  logo: z.string().default(''),
  logoAlt: z.string().default(''),
  website: z.url(),
  registerUrl: z.url().optional(),
  affiliate: z.boolean().default(true),
  founded: z.string().default(''),
  whyIncluded: z.string().min(1),
  suitableFor: z.array(z.string()).min(1),
  notSuitableFor: z.array(z.string()).min(1),
  limitations: z.array(z.string()).min(1),
  precautions: z.array(z.string()).default([]),
  conclusion: z.string().min(1),
  plans: z.array(tier).default([]),
  planNotes: z.array(z.string()).default([]),
  trafficRules: z.array(z.string()).default([]),
  coupons: z.array(z.object({ code: z.string(), note: z.string() })).default([]),
  nodes: z.object({ regions: z.string().default(''), detail: z.string().default('') }),
  lineTypes: z.string().default(''),
  ss: support,
  ssr: support,
  otherProtocols: z.array(z.string()).default([]),
  platforms: z.string().default(''),
  devices: z.string().default(''),
  thirdParty: z.enum(['yes', 'conditional', 'no', 'unknown']),
  subscriptionCondition: z.string(),
  streaming: z.array(z.string()).default([]),
  service: z.array(z.string()).default([]),
  sources: z.array(z.object({ label: z.string(), type: z.enum(['owner', 'vendor', 'third-party']), url: z.url().optional() })).min(1),
  sourceFile: z.string().min(1),
  datePublished: day,
  dateModified: day,
  sourceVerifiedAt: day,
});

export const testRecordSchema = z.object({
  airport: z.string(),
  title: z.string(),
  /** owner：站长提供的实测；vendor：品牌方资料；third-party：第三方公开资料 */
  origin: z.enum(['owner', 'vendor', 'third-party']),
  testedAt: z.string(),
  sortDate: z.string(),
  timezone: z.string(),
  isp: z.string(),
  device: z.string(),
  network: z.string(),
  client: z.string(),
  nodeRegion: z.string(),
  method: z.string(),
  results: z.array(z.string()).min(1),
  screenshots: z.array(z.object({ src: z.string(), alt: z.string().min(4), width: z.number(), height: z.number() })).default([]),
  limitations: z.string().min(1),
  source: z.string().min(1),
});

export const articleSchema = z.object({
  title: z.string(),
  seoTitle: z.string().max(60),
  description: z.string().min(40).max(160),
  category: z.enum(['年度机场选购', 'ShadowsocksR 研究', '消费决策', '年度网络研究']),
  order: z.number().int(),
  datePublished: day,
  dateModified: day,
  conclusion: z.string().min(20),
  sources: z.array(z.object({ label: z.string(), url: z.string() })).min(1),
  related: z.array(z.object({ label: z.string(), href: z.string() })).min(2),
});
