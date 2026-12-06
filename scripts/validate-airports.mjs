/** 构建前校验：生成的机场数据必须与 data/airport-md/ 原始资料一一对应，价格能在原文中找到。 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const OUT = 'src/content/airports';
const SRC = 'data/airport-md';
const errors = [];
const files = existsSync(OUT) ? readdirSync(OUT).filter((f) => f.endsWith('.md')) : [];
const sources = existsSync(SRC) ? readdirSync(SRC).filter((f) => /^(0[1-9]|1\d|20)_.*\.md$/.test(f)) : [];
const orders = new Set();
let prices = 0;
for (const f of files) {
  const d = JSON.parse(readFileSync(`${OUT}/${f}`, 'utf8').split(/^---\s*$/m)[1]);
  if (!existsSync(`${SRC}/${d.sourceFile}`)) { errors.push(`${f}: 找不到原始资料 ${d.sourceFile}`); continue; }
  const raw = readFileSync(`${SRC}/${d.sourceFile}`, 'utf8').replace(/,/g, '');
  if (!raw.includes(d.registerUrl)) errors.push(`${f}: 推广链接与原文不一致`);
  if (orders.has(d.order)) errors.push(`${f}: 顺序重复 ${d.order}`);
  orders.add(d.order);
  for (const t of d.plans) for (const v of Object.values(t.prices)) {
    prices++;
    if (!new RegExp(`¥\\s*${String(v).replace('.', '\\.')}(?![\\d.])`).test(raw)) errors.push(`${f}: 价格 ¥${v}（${t.name}）在原文中找不到`);
  }
  for (const c of d.coupons) if (!raw.includes(c.code)) errors.push(`${f}: 优惠码 ${c.code} 在原文中找不到`);
  for (const [k, label] of [['ss', 'Shadowsocks'], ['ssr', 'ShadowsocksR']]) {
    const line = raw.match(/^协议[：:](.*)$/m)?.[1] ?? '';
    const listed = line.replace(/（[^）]*）/g, '').split('、').map((x) => x.trim()).includes(label);
    if ((d[k].status === 'confirmed') !== listed) errors.push(`${f}: ${label} 标注与协议栏不一致`);
  }
}
if (files.length !== sources.length) errors.push(`数据条目 ${files.length} 与原始资料 ${sources.length} 数量不一致，请运行 node scripts/import-airports.mjs`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`机场资料校验通过：${files.length} 家，${prices} 个价格均可在原文中定位`);
