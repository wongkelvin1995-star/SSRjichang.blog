import { test } from 'node:test';
import assert from 'node:assert/strict';
import { costBreakdown, costPerGB, matchPlans, monthlyEquivalent, totalTraffic, escapeHtml, type PlanRow } from '../src/lib/calc.ts';
import { applyFilters, groupTiers, rowHtml, type Filters } from '../src/lib/table.ts';

/** 夹具数据，仅用于测试，不会进入网站。 */
const row = (o: Partial<PlanRow>): PlanRow => ({
  key: 'k', tier: 't', brand: '夹具', slug: 'fx', plan: 'A', cycle: 'month', price: 20, monthlyTrafficGB: 100, totalTrafficGB: null,
  ss: 'confirmed', ssr: 'unverified', otherProtocols: [], thirdParty: 'conditional', condition: '', limitations: [], coupons: [], suitableFor: '', ...o,
});
const rows = [
  row({ key: 'a:m', tier: 'a' }),
  row({ key: 'a:y', tier: 'a', cycle: 'year', price: 192 }),
  row({ key: 'b:m', tier: 'b', price: 50, monthlyTrafficGB: 500, ss: 'unverified', otherProtocols: ['VLESS'] }),
  row({ key: 'c:o', tier: 'c', cycle: 'once', price: 100, monthlyTrafficGB: null, totalTrafficGB: 100 }),
];
const none: Filters = { maxMonthly: null, minTraffic: null, cycle: 'any', ss: false, ssr: false, multi: false, thirdParty: false };

test('折算月均与每 GB 成本使用同一周期的价格和流量', () => {
  assert.equal(monthlyEquivalent(192, 'year'), 16);
  assert.equal(monthlyEquivalent(540, 'threeyear'), 15);
  assert.equal(monthlyEquivalent(100, 'once'), null);
  assert.equal(totalTraffic(rows[1]), 1200);
  assert.equal(costPerGB(rows[1]), 0.16);
  assert.equal(costPerGB(rows[3]), 1);
});

test('成本计算器处理折扣与实际用量', () => {
  const r = costBreakdown({ price: 100, cycle: 'month', trafficGB: 200, usedPerMonthGB: 50, discountPercent: 20, discountAmount: 0 });
  assert.equal(r.paid, 80);
  assert.equal(r.perGB, 0.4);
  assert.equal(r.perUsedGB, 1.6);
  assert.equal(r.usageRate, 0.25);
  const once = costBreakdown({ price: 100, cycle: 'once', trafficGB: 100, usedPerMonthGB: null, discountPercent: 0, discountAmount: 200 });
  assert.equal(once.paid, 0);
  assert.equal(once.monthly, null);
});

test('预算匹配排除未列明协议、超预算与缺月度数据的套餐，且同档只出现一次', () => {
  const r = matchPlans(rows, { budgetPerMonth: 60, trafficPerMonthGB: 100, cycle: 'any', protocol: 'ss' });
  assert.deepEqual(r.matched.map((x) => x.key), ['a:y']);
  assert.equal(r.excluded.protocol, 1);
  assert.equal(r.excluded.incomplete, 1);
  assert.equal(matchPlans(rows, { budgetPerMonth: 999, trafficPerMonthGB: 0, cycle: 'any', protocol: 'ssr' }).matched.length, 0);
});

test('表格按档位分组并按周期过滤', () => {
  const tiers = groupTiers(rows);
  assert.equal(tiers.length, 3);
  assert.equal(applyFilters(tiers, { ...none, cycle: 'year' }).length, 1);
  assert.equal(applyFilters(tiers, { ...none, maxMonthly: 18 }).length, 1);
  assert.equal(applyFilters(tiers, { ...none, minTraffic: 400 }).length, 1);
  assert.equal(applyFilters(tiers, { ...none, ssr: true }).length, 0);
  assert.equal(applyFilters(tiers, { ...none, multi: true }).length, 0);
  assert.match(rowHtml(tiers[0]), /¥16/);
});

test('读者录入内容会被转义', () => {
  assert.equal(escapeHtml('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
  assert.ok(!rowHtml([row({ mine: true, brand: '<script>' })]).includes('<script>'));
});
