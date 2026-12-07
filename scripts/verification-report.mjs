/** 生成 docs/verification-report.md：已核实项目、待核实项目与资料更新清单（来自统一核实数据）。 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { ITEMS } from './verification-rules.mjs';

const fm = (f) => JSON.parse(readFileSync(f, 'utf8').split(/^---\s*$/m)[1]);
const airports = readdirSync('src/content/airports').filter((f) => f.endsWith('.md')).map((f) => ({ slug: f.replace(/\.md$/, ''), ...fm(`src/content/airports/${f}`) })).sort((a, b) => a.order - b.order);
const links = JSON.parse(readFileSync('data/link-checks.json', 'utf8'));
const sym = { verified: '✅ 已核实', stale: '🟠 待更新', unverified: '⚪ 待核实' };
const short = { verified: '✅', stale: '🟠', unverified: '⚪' };
const label = Object.fromEntries(ITEMS);
const date = airports[0].verification.verifiedAt;

let out = `# 品牌资料核实报告

核实日期：${date}（入口检查时间 ${links.checkedAt}）。由 \`npm run report:verification\` 从统一核实数据生成。

> 本站核实状态代表对应资料在记录时获得确认，不代表对未来价格、网络稳定性或服务质量作出永久保证；不是第三方机构认证。依据类型：站长资料（2026-12-03 版）、站长实测记录、品牌方记录、本站入口访问检查（只读取状态码与页面标题）。

## 总览

| # | 机场 | 汇总 | ${ITEMS.map(([, l]) => l).join(' | ')} |
|---|---|---|${ITEMS.map(() => '---').join('|')}|
`;
for (const a of airports) {
  const v = a.verification;
  out += `| ${a.order} | ${a.name} | ${v.verifiedCount}/${v.totalCount} | ${ITEMS.map(([k]) => short[v.items[k].status]).join(' | ')} |\n`;
}
const tally = Object.fromEntries(ITEMS.map(([k]) => [k, { verified: 0, stale: 0, unverified: 0 }]));
for (const a of airports) for (const [k] of ITEMS) tally[k][a.verification.items[k].status]++;
out += `\n图例：✅ 已核实　🟠 待更新　⚪ 待核实。\n\n## 各项统计（20 家）\n\n| 核实项目 | 已核实 | 待更新 | 待核实 |\n|---|---:|---:|---:|\n${ITEMS.map(([k, l]) => `| ${l} | ${tally[k].verified} | ${tally[k].stale} | ${tally[k].unverified} |`).join('\n')}\n`;

out += `\n## 展示标签的出处\n\n| 标签 | 触发条件 | 满足的机场 |\n|---|---|---|\n`;
const names = (f) => airports.filter(f).map((a) => a.name).join('、') || '无';
out += `| 官网已核实 | 站长确认官网域名或入口 + 检查可打开 + 无跨域名跳转 | ${names((a) => a.verification.officialWebsiteVerified)} |\n`;
out += `| 价格已核实 | 价格、流量与站长资料逐项一致且无价格异常 | ${names((a) => a.verification.pricingVerified)} |\n`;
out += `| 正常运营 | 30 天内有站长实测记录，或站长直接确认 | ${names((a) => a.verification.operationalStatus === 'normal')} |\n`;
out += `| 站长实测 · 已记录 | 有站长提供的实测记录 | ${names((a) => a.verification.speedTestVerified === 'owner')} |\n`;

out += `\n## 待更新与待核实明细\n`;
for (const a of airports) {
  const rows = ITEMS.filter(([k]) => a.verification.items[k].status !== 'verified');
  if (!rows.length) continue;
  out += `\n### ${a.order}. ${a.name}（${a.verification.verifiedCount}/14）\n\n${rows.map(([k]) => `- ${sym[a.verification.items[k].status]}｜${label[k]}：${a.verification.items[k].note}`).join('\n')}\n`;
}

out += `\n## 入口检查记录\n\n| 机场 | 请求 | 状态 | 实际域名 | 页面标题 |\n|---|---|---:|---|---|\n`;
for (const r of links.results) out += `| ${r.name} | ${new URL(r.url).host} | ${r.status || r.error} | ${r.finalHost ?? '—'}${r.finalHost && r.finalHost !== new URL(r.url).host ? ' ⚠' : ''} | ${(r.title || '').replace(/\|/g, '｜') || '—'} |\n`;
out += `\n检查方式：对入口站点根目录发起一次只读请求（不带推广参数、不登录、不提交数据），记录状态码、跳转后的域名与 <title>，页面内容未保存。⚠ 表示跳转到不同域名。\n`;

out += `\n## 未能核实的事项（原因）\n
- 价格：本站没有在各官网结算页下单核对，“价格已核实”仅表示与站长 12-03 版资料一致。
- 官方网站：只有飞V（flyv.site）与飞猫云（feimaoyun.top，站长 2026-12-07 确认）有独立官网域名；其余入口是推广链接所在站点，品牌归属依据站长确认与页面标题。
- 飞猫云推广注册链接跳转到 fei9sjf.xyz，与官网域名不同；该域名由站长 2026-12-07 确认。
- 节点线路：线路类型（IEPL / IPLC 等）是品牌标注，实测图自身也注明“不代表独立核验”。
- 协议：多数测试记录使用 VLESS 或未注明协议，Shadowsocks 节点缺少对应测试。
- 第三方订阅：11-06 公告与 12-03 资料表述不同，全部机场都未达到“已核实”。
- 优惠码：隐形人、梯子云、光速云只给了代码，未注明折扣比例。
- 浪网 22:00 时段、全球云 / Sogo云 / 星岛梦 / 光速云的测速资料缺失。
- 核实有效期：数据在 30 天后会在构建时产生“需要重新核实”的提醒。
`;
writeFileSync('docs/verification-report.md', out, 'utf8');
console.log('docs/verification-report.md', airports.length);
