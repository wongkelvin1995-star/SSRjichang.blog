/**
 * Airport MD Intelligence Engine
 * 读取 data/airport-md/ 下的原始资料（只读，不修改），解析事实字段，
 * 合并 src/data/editorial/airports.mjs 的编辑分析，生成：
 *   src/content/airports/{slug}.md 与 src/content/tests/{slug}-N.md
 * 解析不了的价格行会直接报错退出，避免静默丢数据。
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import editorial from '../src/data/editorial/airports.mjs';
import ranking from '../src/data/editorial/ranking.mjs';
import verificationOverrides, { approvedRedirects, operatingConfirmed } from '../src/data/editorial/verification.mjs';
import { buildVerification } from './verification-rules.mjs';

const SRC = 'data/airport-md';
const OUT = 'src/content/airports';
const TESTS = 'src/content/tests';
/** 资料版本日期（00_总目录.md 标注的更新日期） */
const SOURCE_DATE = '2026-12-03';
const TODAY = '2026-12-05';
/** 本轮品牌资料核实的实际日期；只在人工完成新一轮核实（并重新运行 check-links.mjs）后修改 */
const VERIFIED_AT = '2026-12-07';
const linkChecks = JSON.parse(readFileSync('data/link-checks.json', 'utf8'));

for (const d of [OUT, TESTS]) {
  mkdirSync(d, { recursive: true });
  for (const f of readdirSync(d)) if (f.endsWith('.md')) rmSync(`${d}/${f}`);
}

function sections(text) {
  const out = { head: [] };
  let cur = 'head';
  const lines = text.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([一二三四五六七八九十]{1,2})、/);
    if (m && /^-{5,}/.test(lines[i + 1] ?? '')) { cur = m[1]; out[cur] = []; i++; continue; }
    out[cur].push(lines[i]);
  }
  return out;
}
const kv = (lines = [], key) => {
  for (const l of lines) {
    const m = l.match(new RegExp(`^\\s*${key}\\s*[：:]\\s*(.*)$`));
    if (m) return m[1].trim();
  }
  return '';
};
/** 键后面缩进的续行（用于分地区线路等多行字段） */
const block = (lines = [], key) => {
  const i = lines.findIndex((l) => new RegExp(`^${key}.*[：:]`).test(l));
  if (i < 0) return '';
  const first = lines[i].replace(/^[^：:]*[：:]\s*/, '').trim();
  const rest = [];
  for (let j = i + 1; j < lines.length && /^\s+\S/.test(lines[j]); j++) rest.push(lines[j].trim());
  return [first, rest.join('；')].filter(Boolean).join('；');
};
const num = (s) => Number(s.replace(/,/g, ''));

const cycleKeys = { 月付: 'month', 季付: 'quarter', 半年付: 'halfyear', 年付: 'year', 两年付: 'twoyear', 三年付: 'threeyear' };

function parsePlans(lines, file) {
  const plans = [];
  const notes = [];
  let kind = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (/^周期套餐/.test(line)) { kind = 'cycle'; continue; }
    if (/^年付(小包|轻量版)\s*[：:]$/.test(line)) { kind = 'yearpack'; continue; }
    if (/^不限时流量包/.test(line)) { kind = 'datapack'; continue; }
    if (/^独享/.test(line) && /[：:]$/.test(line)) { kind = 'dedicated'; continue; }
    if (/^长周期/.test(line)) { kind = 'note'; continue; }
    if (kind === 'note') { notes.push(line); continue; }
    if (!kind) throw new Error(`${file}: 套餐行缺少分类：${line}`);
    const m = line.match(/^((?:[^：（]|（[^）]*）)+)：(.*)$/);
    if (!m) { notes.push(line); continue; }
    const [, name, rest] = m;
    const tm = rest.match(/([\d.]+)\s*(GB|TB)(\/月)?/);
    const traffic = tm ? num(tm[1]) * (tm[2] === 'TB' ? 1000 : 1) : null;
    // 去掉价格后的括号说明，避免把“重置价”当成套餐价
    const trailing = rest.match(/（([^）]*)）\s*$/)?.[1] ?? '';
    const body = rest.replace(/（[^）]*）\s*$/, '');
    const prices = {};
    for (const p of body.matchAll(/(三年付|两年付|半年付|年付|季付|月付)\s*¥\s*([\d.,]+)/g)) prices[cycleKeys[p[1]]] = num(p[2]);
    if (!Object.keys(prices).length) {
      const single = body.match(/¥\s*([\d.,]+)\s*(\/月|\/年)?/);
      if (!single) throw new Error(`${file}: 无法解析价格：${line}`);
      prices[single[2] === '/月' ? 'month' : single[2] === '/年' ? 'year' : 'once'] = num(single[1]);
    }
    let finalName = name.trim();
    if (plans.some((p) => p.name === finalName || p.name.startsWith(`${finalName} `))) finalName = `${finalName} ${traffic}GB`;
    plans.push({
      id: `t${plans.length + 1}`, name: finalName, kind,
      monthlyTrafficGB: kind === 'datapack' ? null : traffic,
      totalTrafficGB: kind === 'datapack' ? traffic : null,
      prices, note: trailing,
    });
  }
  // 同名多档（如“永久不限时”）统一带上流量以便区分
  for (const p of plans) {
    if (plans.some((q) => q !== p && q.name.startsWith(`${p.name} `))) p.name = `${p.name} ${p.totalTrafficGB ?? p.monthlyTrafficGB}GB`;
  }
  return { plans, notes };
}

const originOf = (title) => (/品牌方/.test(title) ? 'vendor' : 'owner');

function parseTests(lines, slug, name, file) {
  const blocks = [];
  for (const l of lines) {
    const m = l.match(/^【([^】]+)】\s*(.*)$/);
    if (m) blocks.push({ title: m[1], when: m[2].trim(), lines: [] });
    else if (blocks.length && l.trim()) blocks.at(-1).lines.push(l.replace(/\s+$/, ''));
  }
  const out = [];
  for (const b of blocks) {
    if (b.lines.some((l) => /实测数据：待补充/.test(l))) continue;
    const dates = [...b.when.matchAll(/\d{4}-\d{2}-\d{2}/g)].map((m) => m[0]);
    if (!dates.length) throw new Error(`${file}: 测试记录缺少日期：${b.title}`);
    const isp = kv(b.lines, '测试网络') || (/联通/.test(kv(b.lines, '测试线路')) ? kv(b.lines, '测试线路') : '资料未提供');
    const isChart = /宽带节点实测图/.test(b.title);
    const skip = /^(数据来源|说明|测试网络|测试线路|测试节点|测试工具)：/;
    const results = b.lines.filter((l) => !skip.test(l.trim())).map((l) => l.trim());
    const origin = originOf(b.title);
    out.push({
      airport: slug,
      title: `${name}：${b.title}`,
      origin,
      testedAt: b.when,
      sortDate: dates.at(-1),
      timezone: '北京时间 UTC+8',
      isp,
      device: '资料未提供',
      network: isChart ? '中国测试（未注明省市与接入方式）' : kv(b.lines, '测试线路') || kv(b.lines, '测试网络') || '资料未提供',
      client: /官方客户端/.test(kv(b.lines, '数据来源')) ? `${name}官方客户端（版本未提供）` : kv(b.lines, '测试工具') || '资料未提供',
      nodeRegion: kv(b.lines, '测试节点') || '见结果列表',
      method: isChart ? '客户端节点延迟读数整理；平均值只统计有读数的节点' : kv(b.lines, '测试工具') || '资料未详述测试方法',
      results,
      screenshots: [],
      limitations: kv(b.lines, '说明') || '单次、特定环境下的记录，不代表长期表现；设备、客户端版本等条件未完整提供。',
      source: kv(b.lines, '数据来源') || (origin === 'vendor' ? '品牌方提供的资料' : '站长提供的测试记录'),
    });
  }
  return out;
}

const imageMeta = existsSync('public/lab/images.json') ? JSON.parse(readFileSync('public/lab/images.json', 'utf8')) : {};
const emit = (path, data, body = '') => writeFileSync(path, `---\n${JSON.stringify(data, null, 2)}\n---\n\n${body}\n`, 'utf8');

let nAir = 0, nTier = 0, nTest = 0;
const files = readdirSync(SRC).filter((f) => /^(0[1-9]|1\d|20)_.*\.md$/.test(f)).sort();
for (const file of files) {
  const no = file.slice(0, 2);
  const ed = editorial[no];
  if (!ed) throw new Error(`${file}: 缺少编辑分析条目`);
  const text = readFileSync(`${SRC}/${file}`, 'utf8').replace(/^﻿/, '');
  const s = sections(text);
  const basic = s['一'];
  const name = kv(basic, '中文名');
  const aff = kv(basic, '推广链接');
  const official = kv(basic, '官网');
  if (!name || !aff) throw new Error(`${file}: 缺少中文名或推广链接`);
  const protocols = kv(s['二'], '协议').replace(/（[^）]*）/g, '').split('、').map((x) => x.trim()).filter(Boolean);
  const has = (p) => protocols.includes(p);
  const proto = (p, label) => has(p)
    ? { status: 'confirmed', evidence: `站长提供的机场资料（${SOURCE_DATE} 版）协议栏列明 ${label}`, verifiedAt: SOURCE_DATE }
    : { status: 'unverified', evidence: `站长提供的机场资料协议栏未列出 ${label}` };
  const { plans, notes } = parsePlans(s['三'], file);
  const coupon = kv(s['七'], '优惠码');
  const couponNote = ['折扣', '适用套餐', '不适用', '使用限制'].map((k) => (kv(s['七'], k) ? `${k}：${kv(s['七'], k)}` : '')).filter(Boolean).join('；');
  const clean = (lines = []) => lines.map((l) => l.trim()).filter((l) => l && !/^防骗提醒/.test(l));
  const tests = parseTests(s['十'] ?? [], ed.slug, name, file);

  const airportData = {
    name,
    nameEn: (kv(basic, '英文名') || kv(basic, '英文品牌')).replace(/^—$/, ''),
    order: ranking.indexOf(ed.slug) + 1 || (() => { throw new Error(`${ed.slug} 未列入 ranking.mjs`); })(),
    intro: ed.intro,
    website: ed.officialSite || official || aff,
    registerUrl: aff,
    affiliate: true,
    founded: kv(basic, '成立时间') || (text.match(/成立于 (\d{4} 年 \d+ 月)/)?.[1] ?? ''),
    whyIncluded: ed.whyIncluded,
    suitableFor: ed.suitableFor,
    notSuitableFor: ed.notSuitableFor,
    limitations: ed.limitations,
    precautions: ed.precautions,
    conclusion: ed.conclusion,
    plans,
    planNotes: notes,
    trafficRules: clean(s['四']),
    coupons: coupon ? [{ code: coupon, note: couponNote || '折扣与适用范围资料未注明，以结算页为准' }] : [],
    nodes: { regions: kv(s['二'], '节点地区'), detail: kv(s['二'], '各地区节点数') || [...block(s['二'], '各地区线路类型').matchAll(/([\u4e00-\u9fff]+)：[^；]*?x(\d+)节点/g)].map((m) => `${m[1]} ${m[2]}`).join('、') },
    lineTypes: block(s['二'], '线路类型') || block(s['二'], '各地区线路类型'),
    ss: proto('Shadowsocks', 'Shadowsocks'),
    ssr: proto('ShadowsocksR', 'ShadowsocksR'),
    otherProtocols: protocols.filter((p) => p !== 'Shadowsocks' && p !== 'ShadowsocksR'),
    platforms: kv(s['五'], '支持系统') || kv(s['一'], '支持系统') || text.match(/支持\s*([A-Za-z、]+?)\s*四大平台/)?.[1] || '',
    devices: kv(s['五'], '设备数'),
    thirdParty: ed.thirdParty,
    subscriptionCondition: ed.thirdPartyNote,
    streaming: clean(s['六']),
    service: [...clean(s['八']), ...(ed.serviceConfirmed ?? [])],
    sources: [
      { label: `站长提供的机场资料《${file}》（${SOURCE_DATE} 版）`, type: 'owner' },
      ...(tests.some((t) => t.origin === 'vendor') ? [{ label: '资料内附的品牌方检测记录', type: 'vendor' }] : []),
    ],
    sourceFile: file,
    datePublished: TODAY,
    dateModified: VERIFIED_AT,
    sourceVerifiedAt: SOURCE_DATE,
  };
  const platforms = kv(s['五'], '支持系统') || text.match(/支持\s*([A-Za-z、]+?)\s*四大平台/)?.[1] || '';
  airportData.verification = buildVerification({
    slug: ed.slug, data: airportData, tests, today: VERIFIED_AT, sourceDate: SOURCE_DATE, linkCheckedDate: linkChecks.checkedDate,
    link: linkChecks.results.filter((r) => r.slug === ed.slug),
    md: { platforms, hasPayment: !!kv(s['八'], '付款方式'), hasChannel: !!kv(s['八'], '客服渠道'), hasSupportTime: !!kv(s['八'], '客服时间') },
    overrides: verificationOverrides[ed.slug] ?? {},
    approvedRedirects: approvedRedirects[ed.slug] ?? [],
    operatingConfirmed,
  });
  emit(`${OUT}/${ed.slug}.md`, airportData, ed.body);
  nAir++; nTier += plans.length;

  tests.forEach((t, i) => {
    if (/宽带节点实测图/.test(t.title) && imageMeta[ed.slug]) t.screenshots = [imageMeta[ed.slug]];
    emit(`${TESTS}/${ed.slug}-${i + 1}.md`, t);
    nTest++;
  });
}
console.log(`导入完成：${nAir} 家机场，${nTier} 个套餐档位，${nTest} 条测试记录`);
