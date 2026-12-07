import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildVerification, priceAnomalies } from '../scripts/verification-rules.mjs';

/** 夹具数据，仅用于测试。 */
const data = (o: object = {}) => ({
  website: 'https://a.example.com/', registerUrl: 'https://a.example.com/#/?code=1',
  name: '夹具云', nameEn: 'Fixture', ss: { status: 'confirmed' }, ssr: { status: 'unverified' }, otherProtocols: [], thirdParty: 'conditional',
  subscriptionCondition: '联系客服', coupons: [{ code: 'x', note: '折扣：8 折' }], planNotes: [],
  nodes: { regions: '香港，共 2 个地区，60 个节点' },
  plans: [{ id: 't1', name: 'A', kind: 'cycle', monthlyTrafficGB: 100, totalTrafficGB: null, prices: { month: 20, year: 204 } }], ...o,
});
const chart = { origin: 'owner', title: '宽带节点实测图', sortDate: '2026-12-02', nodeRegion: '见结果列表', results: ['节点：60 个，响应 60 个'], method: '' };
const okLink = [{ url: 'https://a.example.com/', ok: true, status: 200, finalHost: 'a.example.com', title: '夹具云 线路检测' }];
const run = (over: object = {}) => buildVerification({
  slug: 'fx', data: data(), tests: [chart], today: '2026-12-07', sourceDate: '2026-12-03', linkCheckedDate: '2026-12-07', link: okLink,
  md: { platforms: 'Windows', hasPayment: true, hasChannel: true, hasSupportTime: false }, overrides: {}, ...over,
});

test('有近期站长实测、入口正常、价格无异常时核实为通过', () => {
  const v = run();
  assert.equal(v.verificationStatus, 'verified');
  assert.equal(v.operationalStatus, 'normal');
  assert.equal(v.officialWebsiteVerified, true);
  assert.equal(v.items.nodes.status, 'verified');
  assert.equal(v.items.thirdParty.status, 'stale');
});

test('有独立官网时，官网与推广入口分开判断', () => {
  const v = run({
    data: data({ website: 'https://official.example.top/' }),
    link: [{ ...okLink[0], finalHost: 'other.example.org' }, { url: 'https://official.example.top/', ok: true, status: 200, finalHost: 'official.example.top', title: '夹具云官网' }],
  });
  assert.equal(v.officialWebsiteVerified, true);
  assert.equal(v.items.entryLink.status, 'stale');
});

test('入口跳转到不同域名时不能显示官网已核实', () => {
  const v = run({ link: [{ ...okLink[0], finalHost: 'other.example.org' }] });
  assert.equal(v.officialWebsiteVerified, false);
  assert.equal(v.items.entryLink.status, 'stale');
});

test('入口打不开、无测试记录时不能判定正常运营', () => {
  const v = run({ tests: [], link: [{ url: 'https://a.example.com/', ok: false, status: 0, error: 'Timeout' }] });
  assert.equal(v.operationalStatus, 'unknown');
  assert.equal(v.items.entryLink.status, 'stale');
  assert.equal(v.speedTestVerified, 'none');
});

test('只有超过 30 天的品牌方记录时为待更新而不是正常运营', () => {
  const v = run({ tests: [{ ...chart, origin: 'vendor', title: '品牌方提供测速', sortDate: '2026-07-18', nodeRegion: '共 60 个' }] });
  assert.equal(v.items.operation.status, 'stale');
  assert.equal(v.speedTestVerified, 'vendor');
  assert.equal(v.items.speedTest.status, 'stale');
});

test('节点数与资料不一致时节点线路待核实', () => {
  const v = run({ tests: [{ ...chart, results: ['节点：19 个，响应 18 个'] }] });
  assert.equal(v.items.nodes.status, 'unverified');
});

test('价格异常（年付高于两次半年付）使价格待核实', () => {
  const plans = [{ id: 't1', name: 'B', kind: 'cycle', monthlyTrafficGB: 150, totalTrafficGB: null, prices: { halfyear: 120, year: 250 } }];
  assert.equal(priceAnomalies(plans).length, 1);
  const v = run({ data: data({ plans }) });
  assert.equal(v.items.pricing.status, 'unverified');
  assert.equal(v.pricingVerified, false);
});

test('优惠码缺少折扣说明时不算已核实；人工覆盖优先', () => {
  assert.equal(run({ data: data({ coupons: [{ code: 'x', note: '折扣比例未注明' }] }) }).items.coupon.status, 'unverified');
  assert.equal(run({ overrides: { nodes: { status: 'unverified', note: '人工' } } }).items.nodes.note, '人工');
});

test('站长确认品牌方测速不会变成“站长实测”', () => {
  const vendor = { ...chart, origin: 'vendor', title: '品牌方提供测速', sortDate: '2026-05-02', nodeRegion: '共 60 个' };
  const v = run({ tests: [vendor], overrides: { speedTest: { status: 'verified', sources: ['站长确认（2026-12-07）'], note: 'x' } } });
  assert.equal(v.items.speedTest.status, 'verified');
  assert.equal(v.speedTestVerified, 'vendor');
});

test('站长确认运营时写明依据，且不产生测速记录', () => {
  const v = run({ tests: [], operatingConfirmed: '站长确认（2026-12-07）' });
  assert.equal(v.operationalStatus, 'normal');
  assert.deepEqual(v.items.operation.sources, ['站长确认（2026-12-07）']);
  assert.equal(v.speedTestVerified, 'none');
  assert.equal(v.items.speedTest.status, 'stale');
});
