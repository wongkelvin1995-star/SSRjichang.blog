import { readFileSync, readdirSync } from 'node:fs';
const dir = 'src/content/articles';
let min = Infinity, short = [];
for (const f of readdirSync(dir)) {
  const body = readFileSync(`${dir}/${f}`, 'utf8').split(/^---\s*$/m).slice(2).join('');
  const n = (body.match(/[一-鿿　-〿＀-￯]/g) || []).length;
  const han = (body.match(/[一-鿿]/g) || []).length;
  console.log(f.padEnd(48), '汉字', han, '含标点', n);
  min = Math.min(min, n);
  if (n < 1000) short.push(f);
}
console.log('篇数', readdirSync(dir).length, '最少', min, '不足 1000：', short.length);
