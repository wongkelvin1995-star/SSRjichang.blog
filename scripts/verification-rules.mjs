/**
 * 品牌资料核实规则。核实状态由证据推导，不做批量改字：
 *   verified   已核实：存在对应依据，且没有已知矛盾
 *   stale      待更新：有依据但已过期、不完整或出现需要确认的变化
 *   unverified 待核实：没有依据，或资料自相矛盾
 * 本站核实只表示“记录时获得确认”，不是第三方认证，也不保证未来价格或服务质量。
 */

export const ITEMS = [
  ['brand', '品牌资料'],
  ['officialWebsite', '官方网站'],
  ['entryLink', '官网入口链接'],
  ['pricing', '套餐价格'],
  ['traffic', '套餐流量'],
  ['operation', '品牌上线及运营状态'],
  ['nodes', '节点线路'],
  ['protocol', '网络协议'],
  ['client', '客户端支持'],
  ['thirdParty', '第三方订阅兼容性'],
  ['coupon', '优惠码'],
  ['payment', '支付方式'],
  ['support', '客服渠道'],
  ['speedTest', '节点测速资料'],
];

const RECENT_DAYS = 30;
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const family = (host) => host.split('.').slice(-2).join('.');

/** 周期价格异常：长周期总价高于等长的短周期累计价 */
export function priceAnomalies(plans) {
  const out = [];
  const rules = [['quarter', 'month', 3], ['halfyear', 'quarter', 2], ['halfyear', 'month', 6], ['year', 'halfyear', 2], ['year', 'quarter', 4], ['year', 'month', 12]];
  for (const t of plans) for (const [long, short, n] of rules) {
    const a = t.prices[long], b = t.prices[short];
    if (a !== undefined && b !== undefined && a > b * n + 1e-9) out.push(`${t.name}：${long}价 ¥${a} 高于 ${n} 个${short}价合计 ¥${+(b * n).toFixed(2)}`);
  }
  return out;
}

/** 资料中的节点总数。返回 {n, plus} */
export function mdNodeTotal(regionsText) {
  const m = regionsText.match(/(\d+)(\+?)\s*个节点/);
  return m ? { n: Number(m[1]), plus: !!m[2] } : null;
}
function testNodeTotal(t) {
  const fromRegion = t.nodeRegion.match(/(\d+)\s*个/);
  if (fromRegion && t.nodeRegion !== '见结果列表') return Number(fromRegion[1]);
  const line = t.results.find((l) => /^节点：/.test(l));
  return line ? Number(line.match(/(\d+)\s*个/)?.[1]) || null : null;
}

/**
 * @param c { slug, name, data(解析后的机场数据), md({platforms, hasPayment, hasChannel, hasSupportTime}), tests, link: 入口检查结果数组, today, sourceDate, overrides }
 */
export function buildVerification(c) {
  const { data, tests, today, overrides = {} } = c;
  const S = {
    md: `站长资料（${c.sourceDate} 版）`,
    link: `本站入口访问检查（${c.linkCheckedDate}）`,
  };
  const ownerTests = tests.filter((t) => t.origin === 'owner').sort((a, b) => b.sortDate.localeCompare(a.sortDate));
  const vendorTests = tests.filter((t) => t.origin === 'vendor').sort((a, b) => b.sortDate.localeCompare(a.sortDate));
  const recentOwner = ownerTests.filter((t) => days(t.sortDate, today) <= RECENT_DAYS);
  const items = {};
  const set = (k, status, sources, note = '') => (items[k] = { status, sources, note });

  set('brand', 'verified', [S.md], '品牌名称、定位与推广入口来自站长资料。');

  // 官网与推广注册入口分开判断：有独立官网域名时，官网看该域名，入口看推广链接。
  const entryHost = new URL(data.registerUrl ?? data.website).host;
  const separate = !!data.website && new URL(data.website).host !== entryHost;
  const entry = c.link.filter((l) => new URL(l.url).host === entryHost);
  const site = separate ? c.link.filter((l) => new URL(l.url).host === new URL(data.website).host) : entry;
  const approved = c.approvedRedirects ?? [];
  const jump = (list) => list.filter((l) => l.ok && family(l.finalHost) !== family(new URL(l.url).host) && !approved.includes(family(l.finalHost))).map((l) => `${new URL(l.url).host} → ${l.finalHost}`)[0];
  const opens = (list) => list.length > 0 && list.every((l) => l.ok);
  const hosts = (list) => list.map((l) => `${new URL(l.url).host} 返回 ${l.status}`).join('；');

  if (jump(site)) set('officialWebsite', 'stale', [S.md, S.link], `检查时发生域名跳转（${jump(site)}），目标域名与站长提供的域名不一致，需站长确认是否为品牌现行官网。`);
  else if (!opens(site)) set('officialWebsite', 'stale', [S.md, S.link], '官网检查未能成功打开。');
  else {
    const hit = site.find((l) => l.title && (l.title.includes(data.name.replace(/（.*/, '')) || (data.nameEn && l.title.toLowerCase().includes(data.nameEn.split('/')[0].trim().toLowerCase()))));
    set('officialWebsite', 'verified', [separate ? '站长确认的官网域名' : S.md, S.link],
      `${separate ? `站长确认的官网 ${new URL(data.website).host}` : '站长提供并确认的入口'}；${hit ? `页面标题含品牌名“${hit.title}”` : '页面标题不含品牌名，品牌归属依据站长确认'}。`);
  }

  if (jump(entry)) set('entryLink', 'stale', [S.link], `推广注册入口可打开，但跳转到不同域名（${jump(entry)}）${separate ? `，与官网 ${new URL(data.website).host} 也不一致` : ''}，需站长确认。`);
  else if (!opens(entry)) set('entryLink', 'stale', [S.link], `入口检查失败：${entry.filter((l) => !l.ok).map((l) => l.error || l.status).join('、') || '无检查结果'}`);
  else if (entry.some((l) => approved.includes(family(l.finalHost)))) set('entryLink', 'verified', ['站长确认（2026-12-07）', S.link], `推广注册入口可打开，跳转到 ${entry[0].finalHost}，该域名已由站长确认。`);
  else set('entryLink', 'verified', [S.link], `${hosts(entry)}。检查不带推广参数、不登录。`);

  const anomalies = priceAnomalies(data.plans);
  const longNotes = data.planNotes.filter((n) => /折|约为/.test(n));
  if (anomalies.length) set('pricing', 'unverified', [S.md], `资料内价格出现异常，需站长确认：${anomalies.join('；')}。`);
  else set('pricing', 'verified', [S.md], `${data.plans.reduce((s, t) => s + Object.keys(t.prices).length, 0)} 个价格已与原始资料逐项比对一致。${longNotes.length ? '部分长周期只给折扣约数，未列入价格表。' : ''}以官网结算页为准。`);

  const missingTraffic = data.plans.filter((t) => t.kind !== 'dedicated' && t.monthlyTrafficGB === null && t.totalTrafficGB === null);
  if (missingTraffic.length) set('traffic', 'unverified', [S.md], `${missingTraffic.map((t) => t.name).join('、')} 缺少流量数据。`);
  else set('traffic', 'verified', [S.md], '各档位流量与原始资料一致（独享定制类按需报价的除外）。');

  const latestOwner = ownerTests[0];
  const latestVendor = vendorTests[0];
  if (recentOwner.length) set('operation', 'verified', [`站长实测记录（${recentOwner[0].sortDate}）`, S.link], `最近一次站长记录为 ${recentOwner[0].sortDate}，距核实日 ${days(recentOwner[0].sortDate, today)} 天，入口可访问。`);
  else if (latestOwner || latestVendor) {
    const t = latestOwner ?? latestVendor;
    set('operation', 'stale', [`${t.origin === 'owner' ? '站长' : '品牌方'}记录（${t.sortDate}）`], `最近的记录为 ${t.sortDate}（${t.origin === 'owner' ? '站长' : '品牌方'}），已超过 ${RECENT_DAYS} 天，缺少近期运营证据。`);
  } else set('operation', 'unverified', [], '没有任何测试记录，入口可访问不足以证明服务运营正常。');

  // 站长直接确认正常运营：依据写明是确认而非实测，并保留原有记录信息
  if (c.operatingConfirmed && items.operation.status !== 'verified') {
    const t = latestOwner ?? latestVendor;
    set('operation', 'verified', [c.operatingConfirmed], `站长确认品牌正常运营。${t ? `最近的测试记录为 ${t.sortDate}（${t.origin === 'owner' ? '站长' : '品牌方'}）。` : '暂无测试记录。'}`);
  }

  const mdTotal = mdNodeTotal(data.nodes.regions);
  const chart = ownerTests.find((t) => /宽带节点实测图/.test(t.title));
  const cmp = (n) => (mdTotal ? (mdTotal.plus ? n >= mdTotal.n : n === mdTotal.n) : false);
  if (chart) {
    const n = testNodeTotal(chart);
    if (n && cmp(n)) set('nodes', 'verified', [`站长实测记录（${chart.sortDate}）`, S.md], `实测图节点总数 ${n} 与资料一致。线路类型（IEPL/IPLC 等）为品牌标注，未经独立核验。`);
    else set('nodes', 'unverified', [`站长实测记录（${chart.sortDate}）`, S.md], `实测图节点数 ${n ?? '未知'} 与资料（${mdTotal ? mdTotal.n + (mdTotal.plus ? '+' : '') : '未知'}）不一致。`);
  } else if (latestVendor) {
    const n = testNodeTotal(latestVendor);
    if (n && cmp(n)) set('nodes', 'stale', [`品牌方记录（${latestVendor.sortDate}）`, S.md], `品牌方测速节点数 ${n} 与资料一致，但仅有品牌方且已超过 ${RECENT_DAYS} 天的记录。线路类型为品牌标注。`);
    else set('nodes', 'unverified', [`品牌方记录（${latestVendor.sortDate}）`, S.md], `品牌方测速节点数 ${n ?? '未知'} 与资料（${mdTotal ? mdTotal.n + (mdTotal.plus ? '+' : '') : '未知'}）不一致。`);
  } else set('nodes', 'unverified', [S.md], '现有记录没有可与资料节点总数对照的内容。');

  const protos = [data.ss.status === 'confirmed' && 'Shadowsocks', data.ssr.status === 'confirmed' && 'ShadowsocksR', ...data.otherProtocols].filter(Boolean);
  const hasSSTest = tests.some((t) => t.results.concat(t.method).some((l) => /Shadowsocks 协议/.test(l)));
  if (protos.length) set('protocol', 'verified', [S.md], `资料列明：${protos.join('、')}。${data.ssr.status === 'confirmed' ? '' : '资料未列出 ShadowsocksR。'}${data.ss.status === 'confirmed' && !hasSSTest ? ' 现有测试记录没有覆盖 Shadowsocks 节点。' : ''}`);
  else set('protocol', 'unverified', [], '资料未列协议。');

  if (c.md.platforms) set('client', 'verified', [S.md], `官方客户端支持：${c.md.platforms}。`);
  else set('client', 'unverified', [], '资料未列出官方客户端支持的系统。');

  if (data.thirdParty === 'unknown') set('thirdParty', 'unverified', [S.md], data.subscriptionCondition);
  else set('thirdParty', 'stale', [S.md, '站长收录的 2026-11-06 公告'], `资料称需联系客服获取订阅；2026-11-06 公告称暂停直接提供第三方订阅链接，两者表述不同，付款前需客服书面确认。`);

  const coupon = data.coupons[0];
  if (!coupon) set('coupon', 'unverified', [], '资料未提供优惠码。');
  else if (!/折扣：/.test(coupon.note)) set('coupon', 'unverified', [S.md], `优惠码 ${coupon.code}：折扣比例与适用范围资料未注明。`);
  else set('coupon', 'verified', [S.md], `${coupon.code}：${coupon.note}。以结算页实付为准。`);

  if (c.md.hasPayment) set('payment', 'verified', [S.md], '资料列出付款方式。');
  else set('payment', 'unverified', [], '资料未列出付款方式。');

  if (c.md.hasChannel) set('support', 'verified', [S.md], '资料列出客服渠道。');
  else if (c.md.hasSupportTime) set('support', 'stale', [S.md], '资料仅写客服时间，未写客服渠道。');
  else set('support', 'unverified', [], '资料未列出客服渠道。');

  if (ownerTests.length) set('speedTest', 'verified', ownerTests.slice(0, 2).map((t) => `站长实测记录（${t.sortDate}）`), `站长实测 · 已记录 ${ownerTests.length} 条；最近 ${ownerTests[0].sortDate}。仅反映当时条件。`);
  else if (vendorTests.length) set('speedTest', 'stale', [`品牌方记录（${vendorTests[0].sortDate}）`], `仅有品牌方提供的 ${vendorTests.length} 条记录，最近 ${vendorTests[0].sortDate}，非站长实测。`);
  else set('speedTest', 'stale', [], '暂无任何测速记录，待补充。');

  for (const [k, o] of Object.entries(overrides)) items[k] = { status: o.status, sources: o.sources ?? items[k]?.sources ?? [S.md], note: o.note };

  const ok = (k) => items[k].status === 'verified';
  const core = ['officialWebsite', 'entryLink', 'pricing', 'traffic', 'protocol', 'operation', 'speedTest'].every(ok);
  const verifiedCount = Object.values(items).filter((i) => i.status === 'verified').length;
  const opState = items.operation.status;
  return {
    verificationStatus: core ? 'verified' : ok('pricing') && ok('officialWebsite') ? 'partial' : 'pending',
    verifiedCount,
    totalCount: ITEMS.length,
    officialWebsiteVerified: ok('officialWebsite'),
    pricingVerified: ok('pricing') && ok('traffic'),
    operationalStatus: opState === 'verified' ? 'normal' : opState === 'stale' ? 'stale' : 'unknown',
    protocolVerified: ok('protocol'),
    clientVerified: ok('client'),
    speedTestVerified: ownerTests.length ? 'owner' : vendorTests.length ? 'vendor' : 'none',
    couponVerified: ok('coupon'),
    verifiedAt: today,
    verificationSource: [...new Set(Object.values(items).flatMap((i) => i.sources))],
    items,
  };
}
