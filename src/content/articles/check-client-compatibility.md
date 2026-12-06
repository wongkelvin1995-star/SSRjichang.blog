---
title: "怎样判断机场是否支持自己的客户端？"
seoTitle: "机场支持你的客户端吗？系统、内核、协议三步核对"
description: "按系统版本、客户端内核、节点协议和订阅格式四层核对兼容性，附 Windows、macOS、Android、iOS 与路由器的注意点和排查顺序。"
category: "消费决策"
order: 14
datePublished: 2026-12-05
dateModified: 2026-12-05
conclusion: "兼容性要从下往上确认：系统版本装得上、客户端内核认得协议和加密方式、机场给得出对应格式的订阅。任一层不确定，就先问清或小额试用。"
sources:
  - { label: "mihomo 文档：Shadowsocks", url: "https://wiki.metacubex.one/config/proxies/ss/" }
  - { label: "sing-box 文档：Shadowsocks 出站", url: "https://sing-box.sagernet.org/configuration/outbound/shadowsocks/" }
  - { label: "GitHub：clash-verge-rev", url: "https://github.com/clash-verge-rev/clash-verge-rev" }
  - { label: "App Store：Shadowrocket", url: "https://apps.apple.com/us/app/shadowrocket/id932747118" }
related:
  - { label: "协议兼容性查询器", href: "/subscription/#protocol-checker" }
  - { label: "第三方订阅限制的影响", href: "/articles/third-party-subscription-limits/" }
  - { label: "Shadowsocks 专题", href: "/shadowsocks/" }
---

“支持全平台”不能回答你的问题，因为你用的是某一台设备上的某一个版本的某一个软件。兼容性需要分层核对。

## 第一层：系统版本

先看服务商官方客户端的最低系统要求。本站资料中，部分服务写明 Windows 10、macOS 10.15、Android 5.0、iOS 12 或 15 以上；有的支持 Linux 或主流软路由，有的需要先咨询。旧电脑和旧手机的用户这一步最容易卡住。

## 第二层：客户端与内核

很多图形客户端只是外壳，真正处理协议的是内核。例如 Clash Verge Rev 的项目说明称内置 mihomo 内核。判断某协议是否支持，要看内核文档和你实际安装的版本。

名字里带“Clash”的软件很多，内核各不相同。早期的 Clash 类软件未必支持较新的协议。

## 第三层：协议与加密方式

支持 Shadowsocks 的客户端，不一定支持全部加密方式。mihomo 和 sing-box 的文档都列有 2022-blake3 系列，老软件则可能没有。插件也要看：sing-box 文档写明 Shadowsocks 插件只支持 obfs-local 和 v2ray-plugin。

SSR 更需要单独核对。mihomo 列有该类型，sing-box 已移除。

VLESS、Trojan、Hysteria2 同理，逐个确认，不能互相替代。

## 第四层：订阅格式

即使协议支持，订阅格式不对也无法导入。问清机场提供的是通用链接列表、SIP008 JSON，还是面向特定客户端的配置。同时确认能否拿到订阅，本站收录资料大多需要联系客服。

## 各平台注意点

Windows：优先从官网下载官方客户端。使用第三方客户端时注意系统代理和 TUN 模式的权限设置，避免同时运行两个代理软件。

macOS：区分 Intel 与苹果芯片安装包，首次运行可能需要在系统设置中授权。

Android：只安装可追溯来源的安装包，留意电池优化导致的后台中断。

iOS：应用能否下载与账户地区有关。Shadowrocket 为付费应用，App Store 页面未列完整协议清单。有资料提到 iOS 需通过 Nextin 登录，购买前请确认具体方式。

路由器：先确认固件插件支持的协议和订阅格式，配置前备份。

## 导入失败的排查顺序

确认订阅是否更新成功；查看节点类型是否是客户端支持的；更新客户端和内核；检查系统时间；关闭其他代理软件；换节点；最后带上系统版本、客户端版本和错误提示联系客服。发送截图时遮住链接与密码。

## 购买前的一句话问法

“我使用某系统某版本上的某客户端某版本，打算买某套餐，能否导入订阅并连接？节点是什么协议？”问得越具体，得到的答复越能作为依据。

## 查询器怎么用

本站的协议兼容性查询器列出了常见软件对 SS 和 SSR 的依据强度：公开文档写明、间接依据、已移除或未能核实。“未能核实”不是不支持，而是需要你自己确认。

## 一个核对实例

假设你用一台旧安卓手机和一台新笔记本，想买列明 Shadowsocks 的套餐。先查手机系统版本是否达到官方客户端要求；再看你打算使用的第三方客户端内核是否列有 Shadowsocks；然后问客服节点用哪种加密方式。如果回答是 2022 版，而手机上的旧软件没有这一项，就需要升级软件或换节点。最后确认订阅能否申请、格式是否被两台设备同时读取。

整个过程十几分钟，换来的是不会出现“笔记本能用、手机连不上”的情况。

## 什么时候重新核对

客户端大版本更新、更换设备、服务商调整订阅政策、续费换套餐时，都值得重新走一遍。兼容性不是一次确认永久有效的属性。把当前可用的软件版本记下来，出问题时可以回退对照，也方便向客服描述。
