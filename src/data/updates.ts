/** 真实更新日志：只记录实际发生的变更。新增条目写在最前面。 */
export const updates: { date: string; type: string; items: { text: string; href?: string }[] }[] = [
  {
    date: '2026-12-08',
    type: '推荐顺序调整',
    items: [
      { text: '按站长指定调整编辑推荐顺序（非测速排名）。', href: '/#dossiers' },
      { text: '机场卡片协议与客户端字段改为直接标注支持，补全灵动云客户端系统清单。', href: '/airports/lingdongyun/' },
    ],
  },
  {
    date: '2026-12-07',
    type: '资料核实升级',
    items: [
      { text: '为每家机场建立 14 项资料核实状态（已核实 / 待更新 / 待核实），写明依据与核实日期。', href: '/airports/' },
      { text: '对 20 家机场入口做只读可访问性检查：全部可打开；飞猫云推广入口跳转到不同域名，标为待更新。', href: '/airports/flycat/#verification' },
      { text: '站长确认飞猫云官网为 feimaoyun.top，官网标为已核实；推广注册入口的跳转域名随后也经站长确认。', href: '/airports/flycat/#verification' },
      { text: '站长确认飞猫云全部资料：推广入口跳转域名、总节点 63 个、客户端支持、付款方式与客服渠道等均更新为已核实。', href: '/airports/flycat/#verification' },
      { text: '站长确认唯兔云全部资料（运营状态、节点、第三方订阅、测速资料）；测速数据仍为品牌方 5 月记录。', href: '/airports/onlyrabbit/#verification' },
      { text: '站长确认灵猫网络全部资料；测速数据仍为品牌方 7 月记录。', href: '/airports/civet/#verification' },
      { text: '站长确认全部 20 个品牌正常运营；没有测速记录的品牌，测速资料标为待更新。', href: '/airports/' },
      { text: '站长确认其余品牌的节点与订阅资料；有品牌方测速记录的机场标为品牌方测速已核实。', href: '/airports/' },
      { text: '价格核实：Sogo云年付价高于两次半年付，列为待核实。', href: '/airports/sogocloud/#verification' },
      { text: '第三方订阅：经站长确认，除 Sogo云（资料表述矛盾）外均标为已核实，条件为购买后联系客服开通。', href: '/subscription/#conditions' },
    ],
  },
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
  { airport: '飞猫云', text: '分地区节点数只给出六个地区（合计 63 个），资料另列的其他地区未给出节点数。' },
  { airport: '梯子云', text: '资料写日本节点 10 个，下午时段记录只识别出 1 个且超时。' },
  { airport: '浪网', text: '是否限速资料未说明；22:00–23:00 节点实测尚未提供。' },
  { airport: '灵动云、微风网络、飞V', text: '资料未列出付款方式。' },
  { airport: '微风网络、大佬云', text: '资料只写客服时间，未写客服渠道。' },
  { airport: '隐形人、梯子云、光速云', text: '优惠码未注明折扣比例与适用范围。' },
];
