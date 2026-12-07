# SSR机场 · ShadowsocksR Airport Journal

https://ssrjichang.blog/ 的静态站点源码。读者优先的年度机场消费研究博客（简体中文，内容年度 2026）。

技术栈：Astro 7、TypeScript、Markdown Content Collections、Zod 校验、Pagefind、纯 CSS 设计变量。输出纯静态文件，兼容 Cloudflare Pages。

## 常用命令

```powershell
npm install
```

```powershell
npm run dev
```

```powershell
npm run build
```

| 命令 | 作用 |
|---|---|
| `npm run build` | 校验机场数据 → 构建 → 生成搜索索引 |
| `npm run preview` | 预览 dist（搜索功能需先构建） |
| `npm test` | 成本、匹配与筛选逻辑的单元测试 |
| `npm run check` | 类型检查 |
| `node scripts/import-airports.mjs` | 从原始 MD 重新生成机场与测试数据（含 14 项核实状态） |
| `npm run check:links` | 重新做官网入口只读检查，更新 `data/link-checks.json` |
| `npm run audit:verification` | 构建后检查各页面核实状态是否与数据一致 |
| `npm run report:verification` | 生成 `docs/verification-report.md` |
| `npm run audit:seo` | 审计构建产物并写出 SEO 报告 |
| `npm run keywords` | 生成 200 词映射表 |
| `npm run og` | 重新生成分享图 |
| `npm run indexnow` | 预览 IndexNow 提交；加 `-- --submit` 才实际提交 |

## 目录

| 路径 | 内容 |
|---|---|
| `data/airport-md/` | 站长原始资料副本（脚本只读） |
| `src/data/editorial/airports.mjs` | 每家机场的独立编辑分析 |
| `src/content/airports/`、`src/content/tests/` | **自动生成，不要手改** |
| `src/content/articles/` | 20 篇研究文章 |
| `src/data/site.ts` | 年度、日期、联系方式、商业说明 |
| `src/data/updates.ts` | 更新日志与待澄清事项 |
| `src/data/faq.ts`、`clients.ts`、`sources.ts`、`keywords.mjs` | 问答、客户端依据、来源、关键词 |

## 更新机场资料

1. 用新版 MD 替换 `data/airport-md/` 中的同名文件（保持“序号_名称.md”和原有章节结构）。
2. 修改 `scripts/import-airports.mjs` 顶部的 `SOURCE_DATE`、`TODAY`。
3. 运行 `node scripts/import-airports.mjs`，解析不了的价格行会直接报错。
4. 复查 `src/data/editorial/airports.mjs`、专题页与文章里引用的具体数字（它们是人工撰写的，不会自动更新）。
5. 在 `src/data/updates.ts` 记录变更，更新 `site.ts` 日期，再 `npm run build`。

页面里价格表格、名单、数量会随数据自动变化；页面文案中手写的结论和 `index.astro`“SSR 兼容”段落需要在出现首个 SSR 条目时一并复查。

新增节点实测图：`node scripts/prepare-images.mjs "图片目录"` 后重新导入。

## 文档

见 `docs/`：关键词映射、资料校验、协议核实、编辑政策、推荐方法、年度更新、内容清单、SEO / UI / 构建验收与部署指南。

## 品牌资料核实流程

每家机场有 14 项核实状态（已核实 / 待更新 / 待核实），由 `scripts/verification-rules.mjs` 根据原始资料、测试记录与入口检查结果推导，人工判断只写在 `src/data/editorial/verification.mjs` 并必须写明理由。核实日期是 `import-airports.mjs` 里的 `VERIFIED_AT`，只有完成新一轮核实后才改，构建与页面刷新都不会改变它。

1. `npm run check:links`（真实重查入口）
2. 修改 `VERIFIED_AT` 与 `SOURCE_DATE`（如有新版 MD）
3. `node scripts/import-airports.mjs`，`npm run build`，`npm run audit:verification`
4. `npm run report:verification`，并在 `src/data/updates.ts` 记录

构建时若核实日期超过 30 天会提示重新核实。核实标识由本站自行标注，不得描述为第三方认证。
