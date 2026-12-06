---
title: "ShadowsocksR 的发展历史与现状"
seoTitle: "SSR 历史时间线与 2026 年现状：哪些还在维护"
description: "从 2012 年 Shadowsocks 发布到 SSR 分支停止与社区保留，梳理公开资料可查的时间节点，并区分仓库仍可访问与项目仍在维护这两件事。"
category: "ShadowsocksR 研究"
order: 7
datePublished: 2026-12-05
dateModified: 2026-12-05
conclusion: "公开资料显示 SSR 原作者线在 2017 年停止，之后以社区分支和第三方内核支持的形式延续。仓库能访问不等于仍在积极维护；判断现状要看具体软件的文档和更新记录。"
sources:
  - { label: "Wikipedia：Shadowsocks", url: "https://en.wikipedia.org/wiki/Shadowsocks" }
  - { label: "中文维基百科：Shadowsocks", url: "https://zh.wikipedia.org/wiki/Shadowsocks" }
  - { label: "GitHub：shadowsocksrr 组织", url: "https://github.com/shadowsocksrr" }
  - { label: "sing-box 文档：Deprecated Features", url: "https://sing-box.sagernet.org/deprecated/" }
  - { label: "GitHub：shadowsocks-libev（现名 shadowsocks-c）", url: "https://github.com/shadowsocks/shadowsocks-libev" }
related:
  - { label: "ShadowsocksR 完整专题", href: "/shadowsocksr/" }
  - { label: "传统 SSR 机场还适合谁", href: "/articles/who-still-needs-ssr/" }
  - { label: "2026 年度观察", href: "/articles/2026-ss-ssr-annual-observation/" }
---

关于 SSR 的网络文章很多，其中不少把猜测写成了定论。本文只整理能在公开页面查到的部分，查不到的会直接说明。

## 起点：Shadowsocks

英文维基百科记载，Shadowsocks 由中国程序员 clowwindy 在 2012 年创建，信息框中的发布日期是 2012 年 4 月 20 日。它以简单、轻量著称，很快出现了多种语言的实现和各平台客户端。

## 转折：2015 年 8 月

两种语言的维基条目都提到 2015 年 8 月 22 日。原作者停止维护并从 GitHub 移除了代码。此后项目由其他贡献者以不同仓库继续发展。

## 分支：ShadowsocksR

中文维基百科称 ShadowsocksR 是由网名 breakwa11 的用户发起的 Shadowsocks 分支。它加入了协议和混淆插件，在一段时间内受到不少用户欢迎。条目没有给出明确的分支起始日期，因此本文不写具体年月。

## 停止：2017 年 7 月

中文条目描述了 2017 年 7 月的一场事件：在针对开发者的攻击之后，breakwa11 表示将删除代码并停止项目。条目记载了事件发生的时间，但没有给出一个精确的停止日期。

## 之后：社区保留与分化

GitHub 上的 shadowsocksrr 组织保存了多个分支仓库，包括 Python 实现、Windows 客户端和 Android 客户端等。本站查看时，组织页面显示的更新日期大致是：Python 实现停在 2023 年 1 月，Windows 客户端停在 2022 年 9 月，libev 版本为 2021 年 7 月，Android 客户端为 2019 年 4 月。另有一个名为 shadowsocksr-backup 的组织，列出的日期更早。

需要说明两点。第一，这些是页面显示的推送或更新日期，不等同于最后一次正式版本发布。第二，我们查看的页面中没有一处正式声明“SSR 已终止”，所以本文也不这样表述，只陈述更新情况。

## 第三方内核的态度

现在很多人通过通用内核使用各种协议。mihomo 内核的文档仍列有 SSR 出站类型。sing-box 的弃用页面则写明，ShadowsocksR 在 1.5.0 标记弃用、1.6.0 移除，页面还提到它本来就没有默认启用。两种选择并存，意味着同一份 SSR 订阅在不同软件上的命运不同。

## 同期 Shadowsocks 的走向

Shadowsocks 这边出现了 AEAD 加密规范，随后又有 SIP022 定义的 2022 版协议；旧流加密在官方页面被标记为应当淘汰。实现方面，shadowsocks-libev 的仓库现在以 shadowsocks-c 名称呈现，说明文件称它一度进入仅修复缺陷的阶段、新开发转向 shadowsocks-rust，并称 2026 年 9 月对 C 实现进行了现代化改造。

## 现状小结

截至本文核对日期，可以确认的是：SSR 仍能在部分软件中使用；至少一个主流通用内核已经移除它；专用客户端仓库多年少有更新；本站收录的机场资料中没有一家写明提供 SSR。

不能确认的是：各项目的最新正式版本号、某个旧客户端在你的系统上是否正常，以及市场上提供 SSR 节点的服务商总体数量。对这些问题，任何给出确切结论却不提供依据的说法都应保持怀疑。

## 对读者的意义

历史本身不会告诉你该买什么，但它解释了为什么“SSR机场”这个词和实际协议常常脱节。看到这个称呼时，去查节点类型；打算长期依赖 SSR 时，为将来的迁移留一条路。

## 读历史材料时的注意点

百科条目依赖引用来源，也会被修订。涉及个人遭遇的段落尤其应当克制转述，本文只保留与项目状态直接相关的时间点。网上还流传一些关于“官方复活版”“最终版”的下载页面，它们并不能从上述公开来源得到证实。看到自称官方的 SSR 客户端时，应先核对发布者与仓库历史，无法追溯的安装包不要运行。

对写作和研究者来说，区分“有记载”“可推断”“无法确认”三种状态，比给出一个完整但含混的故事更有价值。
