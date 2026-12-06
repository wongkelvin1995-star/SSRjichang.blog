import { src } from './sources.ts';

/** documented：公开文档明确写明；inferred：依内核或版本说明推断；removed：文档写明已移除；unverified：本站未能核实 */
export type Level = 'documented' | 'inferred' | 'removed' | 'unverified';
export interface ClientInfo {
  id: string;
  name: string;
  platforms: string[];
  ss: { level: Level; note: string };
  ssr: { level: Level; note: string };
  maintenance: string;
  sources: { label: string; url: string }[];
}

export const levelLabel: Record<Level, string> = {
  documented: '公开文档写明支持',
  inferred: '有间接依据，需自行确认版本',
  removed: '公开文档写明已移除',
  unverified: '本站未能核实',
};

export const clients: ClientInfo[] = [
  {
    id: 'mihomo', name: 'mihomo（Clash.Meta 内核）', platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    ss: { level: 'documented', note: '文档列有 ss 类型，包含 2022-blake3 系列加密方式。' },
    ssr: { level: 'documented', note: '文档列有 ssr 类型。文档未完整枚举可用的协议与混淆取值，具体组合需实际核对。' },
    maintenance: '本站未能取得内核最新发布版本号，请以项目发布页为准。',
    sources: [src.mihomoSs, src.mihomoSsr],
  },
  {
    id: 'clash-verge-rev', name: 'Clash Verge Rev', platforms: ['Windows', 'macOS', 'Linux'],
    ss: { level: 'inferred', note: '项目说明内置 mihomo 内核，SS 能力来自内核。' },
    ssr: { level: 'inferred', note: 'SSR 能力来自内置 mihomo 内核；订阅能否正确导入仍需逐一验证。' },
    maintenance: '本站未能取得最新发布日期。',
    sources: [src.verge, src.mihomoSsr],
  },
  {
    id: 'sing-box', name: 'sing-box', platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'],
    ss: { level: 'documented', note: '出站文档列出 AEAD、2022 系列及部分旧式加密方式。' },
    ssr: { level: 'removed', note: '弃用页面写明 ShadowsocksR 于 1.5.0 标记弃用、1.6.0 移除。' },
    maintenance: '以官方文档与发布页为准。',
    sources: [src.singSs, src.singDep],
  },
  {
    id: 'shadowrocket', name: 'Shadowrocket（小火箭）', platforms: ['iOS'],
    ss: { level: 'inferred', note: 'App Store 版本说明提及 Shadowsocks UDP 转发修复；页面未列出完整协议清单。' },
    ssr: { level: 'inferred', note: 'App Store 版本说明提及修复 ShadowsocksR URL 解析问题；页面未列出完整协议清单。' },
    maintenance: '付费应用，上架状态因地区账户而异。',
    sources: [src.shadowrocket],
  },
  {
    id: 'shadowsocks-windows', name: 'shadowsocks-windows', platforms: ['Windows'],
    ss: { level: 'documented', note: 'Shadowsocks 项目的 Windows 客户端。对 2022 版加密方式的支持需按版本核对。' },
    ssr: { level: 'unverified', note: '项目面向 Shadowsocks，本站未见其声明支持 SSR 协议与混淆。' },
    maintenance: '仓库未见归档提示；维基百科信息框记录的版本为 4.4.1.0（2022 年 2 月），本站未在 GitHub 复核。',
    sources: [src.ssWin, src.wikiEn],
  },
  {
    id: 'shadowsocks-android', name: 'shadowsocks-android', platforms: ['Android'],
    ss: { level: 'documented', note: 'Shadowsocks 项目的 Android 客户端。' },
    ssr: { level: 'unverified', note: '项目面向 Shadowsocks，本站未见其声明支持 SSR。' },
    maintenance: '仓库未见归档提示；维基百科信息框记录的版本为 5.3.3（2023 年 2 月），本站未在 GitHub 复核。',
    sources: [src.ssAndroid, src.wikiEn],
  },
  {
    id: 'ssr-csharp', name: 'ShadowsocksR for Windows（shadowsocksr-csharp）', platforms: ['Windows'],
    ss: { level: 'unverified', note: '本站未单独核实其对现代 SS 加密方式的支持。' },
    ssr: { level: 'documented', note: '仓库自述为 ShadowsocksR 的 Windows 版本。' },
    maintenance: '组织页面显示的仓库更新日期停在 2022 年 9 月（推送日期，不等同于最后发布日期）。',
    sources: [src.ssrWin, src.ssrOrg],
  },
  {
    id: 'ssr-android', name: 'shadowsocksr-android', platforms: ['Android'],
    ss: { level: 'unverified', note: '本站未单独核实。' },
    ssr: { level: 'inferred', note: '仓库名称指向 SSR Android 客户端，但说明文件几乎为空。' },
    maintenance: '组织页面显示的仓库更新日期为 2019 年 4 月。',
    sources: [src.ssrAndroid, src.ssrOrg],
  },
  {
    id: 'v2rayn', name: 'v2rayN', platforms: ['Windows', 'macOS', 'Linux'],
    ss: { level: 'unverified', note: '项目说明未直接列出协议清单，请查看版本对应的内核文档。' },
    ssr: { level: 'unverified', note: '项目说明未列出 SSR。不要默认它能导入 SSR 订阅。' },
    maintenance: '本站未能取得最新发布日期。',
    sources: [src.v2rayN],
  },
  {
    id: 'v2rayng', name: 'v2rayNG', platforms: ['Android'],
    ss: { level: 'unverified', note: '项目说明未直接列出协议清单。' },
    ssr: { level: 'unverified', note: '项目说明未列出 SSR。' },
    maintenance: '本站未能取得最新发布日期。',
    sources: [src.v2rayNG],
  },
];
