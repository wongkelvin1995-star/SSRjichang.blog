/** 扫描机场数据、测试记录与构建页面，列出未核实和缺失的资料，写入 docs/data-gaps.md。需先构建。 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ITEMS } from './verification-rules.mjs';

const fm = (f) => JSON.parse(readFileSync(f, 'utf8').split(/^---\s*$/m)[1]);
const list = (d) => readdirSync(d).filter((f) => f.endsWith('.md')).map((f) => ({ slug: f.replace(/\.md$/, ''), ...fm(`${d}/${f}`) }));
const airports = list('src/content/airports').sort((a, b) => a.order - b.order);
const tests = list('src/content/tests');
const label = Object.fromEntries(ITEMS);
const mark = { stale: '待更新', unverified: '待核实' };

const rows = airports.map((a) => {
  const svc = a.service.join('\n');
  const missing = [
    !a.nameEn && !/^[\x00-\x7f]+$/.test(a.name) && '英文名',
    !a.founded && '成立时间',
    !a.logo && 'Logo',
    !a.platforms && '客户端系统清单',
    !a.nodes.detail && '分地区节点数',
    !/付款方式/.test(svc) && '付款方式',
    !/客服渠道/.test(svc) && '客服渠道',
    !/退款/.test(svc) && '退款政策',
    !/试用/.test(svc) && '试用政策',
    a.coupons.some((c) => !/折扣：/.test(c.note)) && '优惠码折扣',
    !tests.some((t) => t.airport === a.slug) && '任何测速记录',
  ].filter(Boolean);
  const pending = ITEMS.filter(([k]) => a.verification.items[k].status !== 'verified').map(([k]) => `${label[k]}（${mark[a.verification.items[k].status]}）`);
  const notes = a.limitations.filter((l) => /未(提供|列|注明|说明|公布|给出)|矛盾|异常/.test(l));
  return { a, missing, pending, notes };
});

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const phrases = ['资料未列出', '资料未提供', '资料未注明', '资料未说明'];
const hits = Object.fromEntries(phrases.map((p) => [p, { count: 0, pages: 0 }]));
for (const f of walk('dist')) {
  const text = readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
  for (const p of phrases) {
    const n = text.split(p).length - 1;
    if (n) { hits[p].count += n; hits[p].pages++; }
  }
}
const field = (k) => tests.filter((t) => t[k] === '资料未提供').length;

let out = `# 资料缺口清单

由 \`node scripts/data-gaps.mjs\` 扫描生成。

## 页面上的缺失措辞

| 措辞 | 出现次数 | 页面数 |
|---|---:|---:|
${phrases.map((p) => `| ${p} | ${hits[p].count} | ${hits[p].pages} |`).join('\n')}

“ShadowsocksR 资料未列出”占大部分：${airports.filter((a) => a.ssr.status !== 'confirmed').length} 家资料都没有列 SSR。只有拿到服务商支持 SSR 的依据才能改。

所有机场都缺：Shadowsocks 加密方式与插件、分节点协议、订阅格式。

## 逐家清单

| # | 机场 | 未核实项 | 缺失资料 |
|---|---|---|---|
${rows.map((r) => `| ${r.a.order} | ${r.a.name} | ${r.pending.join('、') || '无'} | ${r.missing.join('、') || '无'} |`).join('\n')}

## 限制说明里提到的缺口与矛盾

${rows.filter((r) => r.notes.length).map((r) => `- **${r.a.name}**：${r.notes.join('；')}`).join('\n')}

## 测试记录（共 ${tests.length} 条）缺失的条件

| 条件 | 缺失条数 |
|---|---:|
| 测试设备 | ${field('device')} |
| 运营商 | ${field('isp')} |
| 网络环境 | ${field('network')} |
| 客户端或工具 | ${field('client')} |

另缺：实测原始截图（现为整理图）、浪网 22:00–23:00 时段记录、客户端版本号。
`;
writeFileSync('docs/data-gaps.md', out, 'utf8');
console.log(out);
