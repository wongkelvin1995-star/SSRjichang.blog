/** 把站长提供的节点实测整理图转为 WebP。原图只读。用法：node scripts/prepare-images.mjs "<图片目录>" */
import sharp from 'sharp';
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) throw new Error('请传入图片目录');
const map = { 暮光加速: 'twilight', 隐形人: 'invisible', 飞猫云: 'flycat', 梯子云: 'laddercloud', FLYV: 'flyv', 灵动云: 'lingdongyun' };
mkdirSync('public/lab', { recursive: true });
const meta = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith('宽带节点实测图.png'))) {
  const key = Object.keys(map).find((k) => f.includes(k));
  if (!key) continue;
  const slug = map[key];
  const info = await sharp(join(dir, f)).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`public/lab/${slug}.webp`);
  const label = key === 'FLYV' ? '飞V' : key;
  meta[slug] = { src: `/lab/${slug}.webp`, alt: `${label}节点延迟实测整理图（站长提供）`, width: info.width, height: info.height };
}
writeFileSync('public/lab/images.json', JSON.stringify(meta, null, 2), 'utf8');
console.log(`已处理 ${Object.keys(meta).length} 张图片`);
