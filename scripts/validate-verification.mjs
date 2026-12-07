/**
 * 核实数据校验（构建前）：每个“已核实”都必须能回溯到真实证据，防止靠改字虚构核实结果。
 *   node scripts/validate-verification.mjs          校验数据与证据
 *   node scripts/validate-verification.mjs --dist   另检查构建产物里各页面的核实状态是否一致
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { ITEMS, priceAnomalies } from './verification-rules.mjs';
import { approvedRedirects } from '../src/data/editorial/verification.mjs';

const fm = (f) => JSON.parse(readFileSync(f, 'utf8').split(/^---\s*$/m)[1]);
const airports = readdirSync('src/content/airports').filter((f) => f.endsWith('.md')).map((f) => ({ slug: f.replace(/\.md$/, ''), ...fm(`src/content/airports/${f}`) }));
const tests = readdirSync('src/content/tests').filter((f) => f.endsWith('.md')).map((f) => fm(`src/content/tests/${f}`));
const links = JSON.parse(readFileSync('data/link-checks.json', 'utf8'));
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const family = (host) => host.split('.').slice(-2).join('.');
const errors = [], warnings = [];
const state = (a, k) => a.verification.items[k].status;

for (const a of airports) {
  const v = a.verification;
  const E = (m) => errors.push(`${a.slug}: ${m}`);
  for (const [k] of ITEMS) {
    const it = v.items[k];
    if (!it) { E(`缺少核实项 ${k}`); continue; }
    if (it.status === 'verified' && it.sources.length === 0) E(`${k} 标为已核实但没有依据`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.verifiedAt)) E('verifiedAt 格式不正确');
  if (days(v.verifiedAt, new Date().toISOString().slice(0, 10)) > 30) warnings.push(`${a.slug}: 核实日期 ${v.verifiedAt} 已超过 30 天，需要重新核实`);

  const lc = links.results.filter((r) => r.slug === a.slug);
  if (!lc.length) E('没有入口检查结果');
  if (links.checkedDate > v.verifiedAt || days(links.checkedDate, v.verifiedAt) > 3) E(`入口检查日期 ${links.checkedDate} 与核实日期 ${v.verifiedAt} 不匹配`);
  const entryHost = new URL(a.registerUrl).host;
  const siteHost = new URL(a.website).host;
  for (const [k, host] of [['officialWebsite', siteHost], ['entryLink', entryHost]]) if (state(a, k) === 'verified') {
    const own = lc.filter((r) => new URL(r.url).host === host);
    if (!own.length || !own.every((r) => r.ok)) E(`${k} 已核实，但 ${host} 没有成功的检查结果`);
    for (const r of own) if (r.ok && family(r.finalHost) !== family(new URL(r.url).host) && !(approvedRedirects[a.slug] ?? []).includes(family(r.finalHost))) E(`${k} 已核实，但入口跳转到不同域名 ${r.finalHost}`);
  }

  const owner = tests.filter((t) => t.airport === a.slug && t.origin === 'owner');
  const vendor = tests.filter((t) => t.airport === a.slug && t.origin === 'vendor');
  // 站长直接确认也可作为依据，但必须在 sources 中写明
  const byOwner = (k) => v.items[k].sources.some((s) => s.startsWith('站长确认'));
  if (state(a, 'operation') === 'verified' && !byOwner('operation') && !owner.some((t) => days(t.sortDate, v.verifiedAt) <= 30)) E('运营状态已核实，但没有 30 天内的站长实测记录');
  if (state(a, 'speedTest') === 'verified' && !byOwner('speedTest') && !owner.length) E('测速资料已核实，但没有站长实测记录');
  if (v.speedTestVerified === 'owner' && !owner.length) E('speedTestVerified=owner 缺少站长记录');
  if (v.speedTestVerified === 'vendor' && (owner.length || !vendor.length)) E('speedTestVerified=vendor 与记录不符');
  if (state(a, 'pricing') === 'verified' && priceAnomalies(a.plans).length) E(`价格已核实，但存在价格异常：${priceAnomalies(a.plans)[0]}`);
  if (state(a, 'protocol') === 'verified' && !(a.ss.status === 'confirmed' || a.ssr.status === 'confirmed' || a.otherProtocols.length)) E('协议已核实，但资料没有任何协议');
  if (state(a, 'coupon') === 'verified' && !a.coupons.length) E('优惠码已核实，但没有优惠码');

  const verifiedCount = Object.values(v.items).filter((i) => i.status === 'verified').length;
  if (verifiedCount !== v.verifiedCount) E(`verifiedCount ${v.verifiedCount} 与明细 ${verifiedCount} 不一致`);
  const ok = (k) => state(a, k) === 'verified';
  if (v.officialWebsiteVerified !== ok('officialWebsite')) E('officialWebsiteVerified 与明细不一致');
  if (v.pricingVerified !== (ok('pricing') && ok('traffic'))) E('pricingVerified 与明细不一致');
  if ((v.operationalStatus === 'normal') !== ok('operation')) E('operationalStatus 与明细不一致');
}

if (process.argv.includes('--dist')) {
  const read = (u) => readFileSync(`dist${u}index.html`, 'utf8');
  const home = read('/'), index = read('/airports/'), compare = read('/compare/');
  for (const a of airports) {
    const v = a.verification;
    const page = read(`/airports/${a.slug}/`);
    const panel = page.match(/<table class="vtable"[\s\S]*?<\/table>/)?.[0] ?? '';
    const shown = (panel.match(/class="vbadge v-verified"/g) || []).length;
    if (shown !== v.verifiedCount) errors.push(`${a.slug}: 详情页核实明细显示 ${shown} 项已核实，数据为 ${v.verifiedCount}`);
    const label = v.verificationStatus === 'verified' ? '核实' : v.verificationStatus === 'partial' ? '部分核实' : '待核实';
    const chip = `${label} ${v.verifiedCount}/${v.totalCount}`;
    for (const [name, html] of [['详情页', page], ['首页', home], ['资料库', index]]) if (!html.includes(chip)) errors.push(`${a.slug}: ${name}缺少核实摘要“${chip}”`);
    const site = v.officialWebsiteVerified ? '官网已核实' : null;
    if (site && !page.includes(site)) errors.push(`${a.slug}: 详情页缺少“官网已核实”`);
    if (!v.officialWebsiteVerified && page.split('</h2>')[1]?.slice(0, 3000).includes('官网已核实')) errors.push(`${a.slug}: 未核实官网却显示“官网已核实”`);
  }
  if (!compare.includes('本站依据品牌公开资料')) errors.push('/compare/ 缺少核实说明');
  if (!home.includes('本站依据品牌公开资料')) errors.push('首页缺少核实说明');
  for (const u of ['/airports/', '/about/', '/shadowsocks-airports/']) if (!read(u).includes('不代表对未来价格、网络稳定性或服务质量作出永久保证')) errors.push(`${u} 缺少核实说明`);
}

const sums = airports.reduce((m, a) => { m[a.verification.verificationStatus] = (m[a.verification.verificationStatus] ?? 0) + 1; return m; }, {});
if (warnings.length) console.warn(warnings.join('\n'));
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`核实数据校验通过：${airports.length} 家 × ${ITEMS.length} 项；核实 ${sums.verified ?? 0}、部分核实 ${sums.partial ?? 0}、待核实 ${sums.pending ?? 0}`);
