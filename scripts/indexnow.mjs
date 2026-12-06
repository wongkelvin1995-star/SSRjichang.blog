/**
 * 向 IndexNow 提交 sitemap 中的 URL。仅在真实域名部署并确认 key 文件可访问后使用：
 *   npm run indexnow            预览将提交的内容
 *   npm run indexnow -- --submit 实际提交
 */
import { readFileSync, readdirSync } from 'node:fs';

const host = 'ssrjichang.blog';
const key = readdirSync('public').find((f) => /^[a-f0-9]{32}\.txt$/.test(f))?.replace('.txt', '');
if (!key) throw new Error('public/ 下缺少 IndexNow key 文件');
const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const payload = { host, key, keyLocation: `https://${host}/${key}.txt`, urlList };

if (!process.argv.includes('--submit')) {
  console.log(`预览：将提交 ${urlList.length} 个 URL，keyLocation=${payload.keyLocation}\n确认网站已上线后加 --submit 实际提交。`);
  process.exit(0);
}
const check = await fetch(payload.keyLocation);
if (!check.ok || (await check.text()).trim() !== key) throw new Error('线上 key 文件无法验证，已中止提交');
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(payload) });
console.log(`IndexNow 响应：${res.status} ${res.statusText}（接受提交不代表已收录）`);
if (!res.ok) process.exit(1);
