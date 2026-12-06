# 年度更新政策

字段位于 `src/data/site.ts`：`contentYear`、`datePublished`、`dateModified`、`lastVerifiedAt`、`sourceVerifiedAt`；更新历史在 `src/data/updates.ts`。文章与机场条目各有自己的 `datePublished` / `dateModified`。

- 日期只在完成对应工作后手动修改；构建不会自动刷新（sitemap lastmod 仅取文章 frontmatter）。
- 首页 URL 永久不变。完成新年度研究后才改首页 Title、H1、年度标识。
- 历史研究保留并注明年份。

## 2027 年切换清单

- [ ] 新版机场资料导入并通过校验
- [ ] 协议与客户端来源重新核对，更新 `sourceVerifiedAt`
- [ ] 复查编辑分析、专题页和文章中的手写数字与结论
- [ ] 更新 `homeSeo`、`contentYear`、`index.astro` 与专题页 Title 中的年份
- [ ] 把写死在 `import-airports.mjs` 的 `SOURCE_DATE` / `TODAY` 与页面中提到的资料版本日期改掉（`PlanTable.astro`、`index.astro`、`about`、`prepare` 说明）
- [ ] 撰写新年度观察文章，旧文保留
- [ ] 写更新日志
