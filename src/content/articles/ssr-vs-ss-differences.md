---
title: "ShadowsocksR 与 Shadowsocks 有什么区别？"
seoTitle: "换客户端或换机场时，SS 和 SSR 的差别意味着什么"
description: "不堆术语，从导入链接、填写参数、选客户端、排查故障和长期维护五个实际场景，说明 ShadowsocksR 与 Shadowsocks 的差别。"
category: "ShadowsocksR 研究"
order: 10
datePublished: 2026-12-05
dateModified: 2026-12-05
conclusion: "对使用者来说，两者的差别体现在链接格式、节点参数、客户端支持和维护走向上。换机场或换软件时按协议逐项核对，不要把名称相近当作可以通用。"
sources:
  - { label: "shadowsocks.org：What is Shadowsocks", url: "https://shadowsocks.org/doc/what-is-shadowsocks.html" }
  - { label: "SIP002：ss:// URI Scheme", url: "https://shadowsocks.org/doc/sip002.html" }
  - { label: "shadowsocks.org：AEAD Ciphers", url: "https://shadowsocks.org/doc/aead.html" }
  - { label: "mihomo 文档：ShadowsocksR", url: "https://wiki.metacubex.one/config/proxies/ssr/" }
related:
  - { label: "协议逐项对照表", href: "/protocol-comparison/" }
  - { label: "ShadowsocksR 专题", href: "/shadowsocksr/" }
  - { label: "协议兼容性查询器", href: "/subscription/#protocol-checker" }
---

如果只想要一张技术对照表，可以直接看协议对照页面。这篇文章换一个角度：在你真正会遇到的几个场景里，这两个相差一个字母的协议到底有什么不同。

## 场景一：拿到一个链接

以 ss:// 开头的是 Shadowsocks。按照 SIP002 的定义，它包含加密方式和密码、服务器地址和端口，还可以带插件参数与备注名。

以 ssr:// 开头的是 SSR。它编码的内容更多，包括协议、混淆及它们的参数。两者无法靠改前缀互相转换。网上的在线转换工具会读取你的节点和密码，不建议使用。

## 场景二：手动填写节点

Shadowsocks 需要地址、端口、密码、加密方式，有时加一个插件。SSR 在此基础上还要选协议和混淆。参数越多，出错的位置越多。手动配置时应逐项复制服务商给出的值，不要凭经验选默认项。

加密方式上，Shadowsocks 现行文档推荐 AEAD 系列，较新的 2022 版使用以 2022-blake3 开头的方式，密钥是 base64 编码的预共享密钥，不能随意用普通密码代替。

## 场景三：选择客户端

很多通用内核对两者分别支持。mihomo 两者都有对应类型；sing-box 支持 Shadowsocks，不再支持 SSR。官方 shadowsocks-windows、shadowsocks-android 是面向 Shadowsocks 的项目。选软件前，先确认手里是哪一种节点。

iOS 上常见的 Shadowrocket，在 App Store 的版本说明里能看到与 Shadowsocks 和 SSR 相关的修复记录，但页面没有列出完整协议清单，购买应用前请自行确认。

## 场景四：连接失败时排查

Shadowsocks 节点连不上，常见原因是加密方式不被旧客户端支持、插件缺失或配置过期。SSR 节点连不上，还要多检查协议和混淆是否一致、参数是否遗漏。两种情况都值得先检查系统时间和订阅是否更新。

## 场景五：长期维护

Shadowsocks 的规范和主要实现仍有公开页面可查，2022 版就是后来的发展。SSR 的原作者线已停止，现在依靠社区分支与部分内核支持。对打算用好几年的配置来说，这个差别比任何参数都重要。

## 选机场时的直接影响

机场资料写 Shadowsocks，只能推断提供 SS 节点。写 SSR 才能进一步核实 SSR。两个词都没写、只写支持某客户端的，要问清协议。

本站现有资料里，列明 Shadowsocks 的机场有十余家，列明 SSR 的没有。因此习惯说“找个 SSR机场”的读者，需要先决定：是确实要 SSR 协议，还是可以改用 SS 或其他协议。

## 一个简短的判断法

问自己：我的设备能否安装支持 Shadowsocks 现行加密的客户端？能，就优先考虑迁移，选择面更宽。不能，就把能否获得 SSR 书面确认作为购买前提，并控制付款金额。两条路都可以走，错的只是不加区分地混用。

## 场景六：向别人求助

在论坛或客服处描述问题时，说清协议能省很多来回。可以按这个格式：协议是 SS 还是 SSR；客户端名称和版本；系统版本；错误提示原文；已经尝试过什么。不要贴出链接、密码和服务器地址。协议说错，对方给的排查步骤就可能完全不适用。

## 场景七：续费

续费时顺便看一眼节点类型是否有变化。服务商可能调整协议，原来能用的旧客户端随之失效。如果你的设备依赖某一种协议，续费前问一句，比续费后发现节点列表换了要省事得多。对于只支持 SSR 的设备，这个步骤尤其不能省。

## 场景八：给家人配置

替别人配置时，优先选对方能自己更新的软件。需要手动填写协议和混淆参数的方案，一旦节点调整，往往又要由你重新处理。能通过订阅或账号登录自动更新的方式，维护成本低得多。
