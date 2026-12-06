/** 真实更新日志：只记录实际发生的变更。新增条目写在最前面。 */
export const updates: { date: string; type: string; items: { text: string; href?: string }[] }[] = [
  {
    date: '2026-12-05',
    type: '首次发布',
    items: [
      { text: '建立机场研究资料库：收录站长指定的 20 家机场（资料版本 2026-12-03）。', href: '/airports/' },
      { text: '协议整理：11 家资料列明 Shadowsocks，暂无任何一家资料列明 ShadowsocksR。', href: '/ssr-airports/' },
      { text: '建立网络测试档案，收录站长提供与品牌方提供的记录，分别标注来源。', href: '/lab/' },
      { text: '发布首批 20 篇研究文章与 40 条常见问题。', href: '/articles/' },
      { text: '核对 Shadowsocks、ShadowsocksR 及客户端的公开资料。', href: '/protocol-comparison/' },
      { text: '商业披露补充：站长声明没有拥有或运营本站收录的任何一家机场。', href: '/about/#disclosure' },
      { text: '记录原始资料中的待澄清项：部分节点数量不一致、个别订阅政策表述矛盾、Sogo云两档年付价高于两次半年付。', href: '/updates/#open-issues' },
    ],
  },
];

export const openIssues = [
  { airport: 'Sogo云', text: '品牌概述称只能使用官方客户端，设备栏称可联系客服获取订阅链接；基础版与顶配版年付价高于连续两次半年付。' },
  { airport: '飞猫云', text: '列出的地区多于给出节点数的地区；总节点 63 个，午间实测套餐列表为 19 个。' },
  { airport: '唯兔云', text: '品牌概述称统一使用官方客户端，设备栏称可联系客服开通第三方客户端；2026 年 5 月测速的节点构成与现行资料不同。' },
  { airport: '梯子云', text: '资料写日本节点 10 个，下午时段记录只识别出 1 个且超时。' },
  { airport: '灵动云', text: '设备栏写可联系客服获取订阅链接，品牌概述写订阅申请渠道面向符合条件的高流量套餐。' },
  { airport: '浪网', text: '是否限速资料未说明；22:00–23:00 节点实测尚未提供。' },
  { airport: '全部', text: '2026-11-06 的公告称暂停直接提供第三方订阅链接，12 月 3 日版资料称可联系客服获取。以购买前的客服书面答复为准。' },
];
