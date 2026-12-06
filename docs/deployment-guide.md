# 部署指南（Cloudflare Pages）

## 1. 部署

方式一，连接 Git 仓库：构建命令 `npm run build`，输出目录 `dist`，环境变量 `NODE_VERSION=22`（或更高）。

方式二，直接上传：本地构建后执行（需要你自己的 Cloudflare 登录）。

```powershell
npm run build
```

```powershell
npx wrangler pages deploy dist
```

## 2. 域名与跳转（需在 Cloudflare 后台设置，代码无法替代）

1. Pages 项目 → Custom domains 添加 `ssrjichang.blog`。
2. 添加 `www` 的 DNS 记录（代理开启）。
3. Rules → Redirect Rules：当 Hostname 等于 `www.ssrjichang.blog`，301 到 `concat("https://ssrjichang.blog", http.request.uri.path)`，保留查询参数。
4. SSL/TLS → Edge Certificates → 开启 Always Use HTTPS。
5. 建议把 `*.pages.dev` 默认域名也 301 到主域名（Bulk Redirects），避免重复内容。

## 3. 上线验证

```powershell
curl.exe -I http://ssrjichang.blog/
```

```powershell
curl.exe -I https://www.ssrjichang.blog/about/
```

```powershell
curl.exe -I https://ssrjichang.blog/no-such-page/
```

应分别得到跳转到 HTTPS、301 到主域名、404。再检查 `/robots.txt`、`/sitemap-index.xml`、搜索页。

## 4. Bing

1. Bing Webmaster Tools 添加并验证站点。
2. 提交 `https://ssrjichang.blog/sitemap-index.xml`。
3. 确认 `public/` 里的 32 位 key 文件线上可访问后：

```powershell
npm run indexnow
```

```powershell
npm run indexnow -- --submit
```

第一条只预览，第二条实际提交。提交不代表收录或排名。

## 5. 备注

- `_headers` 已含安全头与静态资源缓存。HSTS 一旦生效浏览器会记住一年，启用前确认 HTTPS 正常。
- 若在后台开启访问统计，请同步修改隐私政策。
- 请遵守目标读者与站点所在地区的法律法规。
