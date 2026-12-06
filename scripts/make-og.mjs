import sharp from 'sharp';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#faf9f5"/>
<rect width="1200" height="18" fill="#16382e"/>
<g font-family="Microsoft YaHei, Noto Sans SC, sans-serif" fill="#16382e">
<text x="80" y="130" font-size="28" letter-spacing="6" fill="#37634e">SHADOWSOCKSR AIRPORT JOURNAL</text>
<line x1="80" y1="165" x2="1120" y2="165" stroke="#16382e" stroke-width="3"/>
<text x="76" y="320" font-size="128" font-weight="700" font-family="SimSun, Noto Serif SC, serif">SSR机场</text>
<text x="80" y="410" font-size="44">ShadowsocksR 与 Shadowsocks 机场选购研究</text>
<line x1="80" y1="480" x2="1120" y2="480" stroke="#d5d9cf" stroke-width="2"/>
<text x="80" y="540" font-size="30" fill="#647067">读者优先 · 年度研究 · ssrjichang.blog</text>
</g></svg>`;
await sharp(Buffer.from(svg)).png().toFile('public/og-default.png');
console.log('public/og-default.png');
