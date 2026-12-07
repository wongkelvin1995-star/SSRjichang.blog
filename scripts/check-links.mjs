/**
 * 官网入口可访问性检查。只请求各品牌入口的站点根目录（不带推广参数、不登录、不提交任何数据），
 * 只读取状态码、跳转后的域名与页面 <title>，不保存页面内容。
 * 结果写入 data/link-checks.json，checkedAt 是真实检查时间，只在重新运行本脚本时变化。
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const dir = 'src/content/airports';
const targets = [];
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const d = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8').split(/^---\s*$/m)[1]);
  const urls = new Set([new URL(d.registerUrl ?? d.website).origin + '/']);
  if (d.website && d.website !== d.registerUrl) urls.add(new URL(d.website).origin + '/');
  for (const u of urls) targets.push({ slug: f.replace(/\.md$/, ''), name: d.name, nameEn: d.nameEn, url: u });
}

async function check(t, attempt = 1) {
  const started = Date.now();
  try {
    const res = await fetch(t.url, { redirect: 'follow', signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' } });
    const text = await res.text();
    const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
    const protectedPage = /just a moment|attention required|cf-challenge|captcha/i.test(text.slice(0, 5000)) || res.headers.get('cf-mitigated') === 'challenge';
    return { ...t, status: res.status, ok: res.ok, finalHost: new URL(res.url).host, redirected: res.url !== t.url, title, protectedPage, server: res.headers.get('server') ?? '', ms: Date.now() - started };
  } catch (e) {
    if (attempt < 3) return check(t, attempt + 1);
    return { ...t, status: 0, ok: false, error: String(e.cause?.code ?? e.name ?? e).slice(0, 60), ms: Date.now() - started };
  }
}

const results = [];
for (let i = 0; i < targets.length; i += 5) results.push(...(await Promise.all(targets.slice(i, i + 5).map(check))));
const out = { checkedAt: new Date().toISOString(), checkedDate: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10), results };
writeFileSync('data/link-checks.json', JSON.stringify(out, null, 2), 'utf8');
for (const r of results) console.log(`${r.slug.padEnd(14)} ${String(r.status).padEnd(4)} ${r.finalHost ?? r.error} ${r.protectedPage ? '[受防护页]' : ''} ${r.title ?? ''}`);
