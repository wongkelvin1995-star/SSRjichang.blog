# Shadowsocks / ShadowsocksR 技术事实核对记录

核对日期 2026-12-05。方式：读取公开页面（部分长页面为模型摘要）。网址集中维护在 `src/data/sources.ts`。

| 结论 | 来源 | 可信程度 |
|---|---|---|
| SS 是基于 SOCKS5 思路的安全分流代理 | shadowsocks.org what-is | 原文 |
| AEAD 主要方式 chacha20-ietf-poly1305、aes-256/128-gcm | shadowsocks.org aead | 原文 |
| 旧流加密“完全攻破、将移除” | shadowsocks.org stream | 原文 |
| SIP022（2022 版）方式、完整重放保护、无前向保密 | sip022 | 原文 |
| SIP002 链接结构；SIP008 JSON 经 HTTPS 下发 | sip002 / sip008 | 原文 |
| 2012-04-20 发布，作者 clowwindy；2015-08-22 移除代码 | 中英文维基百科 | 百科二手资料 |
| SSR 由 breakwa11 发起；2017 年 7 月表示停止 | 中文维基百科 | 百科二手资料；分支起始日期未给出 |
| mihomo 文档列有 ss（含 2022）与 ssr | wiki.metacubex.one | 原文 |
| sing-box 1.5.0 弃用、1.6.0 移除 SSR | sing-box deprecated | 原文 |
| Clash Verge Rev 内置 mihomo | GitHub README | 原文；SSR 能力为推断 |
| Shadowrocket 版本说明提及 SSR URL 解析修复 | App Store | 间接依据 |
| shadowsocksrr 各仓库页面更新日期（2019–2023） | GitHub 组织页 | 推送日期，非发布日期 |
| shadowsocks-libev 现名 shadowsocks-c，2026-09 现代化 | GitHub README | 页面摘要 |
| shadowsocks-windows 4.4.1.0（2022-02）、android 5.3.3（2023-02） | 英文维基信息框 | 未在 GitHub 复核 |

## 未能核实

各项目最新发布版本号与日期；sing-box SSR 出站页（404）；Surge、Quantumult X 的支持情况；v2rayN / v2rayNG 的协议清单；mihomo 的 GitHub 发布页；Clash 原版仓库现状。网站上对这些一律写“本站未能核实”或不提。

## 判定规则

支持 SS ≠ 支持 SSR；支持 Clash ≠ 支持 SSR；客户端支持、机场协议、订阅获取三项分别记录。
