/**
 * 年度与站点信息的唯一来源。
 * 所有日期都由编辑在完成真实核实后手动修改，构建过程不会自动刷新。
 */
export const site = {
  name: 'SSR机场',
  nameEn: 'ShadowsocksR Airport Journal',
  url: 'https://ssrjichang.blog',
  lang: 'zh-CN',
  contentYear: 2026,
  datePublished: '2026-12-05',
  dateModified: '2026-12-08',
  /** 最近一次人工核对站内事实内容的日期 */
  lastVerifiedAt: '2026-12-07',
  /** 最近一次访问并核对外部技术来源的日期 */
  sourceVerifiedAt: '2026-12-05',
  /** 以下两项由站长填写；留空时页面会如实显示“尚未提供” */
  contactEmail: 'kelvin1wong@proton.me',
  commercialStatement: '站长声明：没有拥有或运营本站收录的任何一家机场。但机场注册链接仍是推广链接，上述佣金关系依然存在。',
};

export const homeSeo = {
  title: 'SSR机场推荐 2026｜ShadowsocksR 与 Shadowsocks 机场选购指南',
  description:
    '2026 年 SSR机场与 Shadowsocks 机场研究指南，从套餐价格、流量成本、协议兼容性及实际使用需求出发，帮助读者选择适合自己的机场服务。持续更新机场资料、年度推荐与网络研究档案。',
  h1: '2026 年 SSR机场推荐：如何找到真正适合自己的 Shadowsocks 机场？',
};

export const mainNav = [
  { href: '/', label: '首页' },
  { href: '/#annual-picks', label: '年度推荐' },
  { href: '/airports/', label: '机场研究' },
  { href: '/annual-guide/', label: '选购指南' },
  { href: '/shadowsocksr/', label: 'ShadowsocksR' },
  { href: '/shadowsocks/', label: 'Shadowsocks' },
  { href: '/lab/', label: '真实测试' },
  { href: '/updates/', label: '年度档案' },
  { href: '/about/', label: '关于本站' },
];

export const subNav = [
  { href: '/#annual-picks', label: '年度综合推荐' },
  { href: '/budget/', label: '预算机场选择' },
  { href: '/high-traffic/', label: '大流量机场选择' },
  { href: '/ssr-airports/', label: 'SSR 兼容机场' },
  { href: '/shadowsocks-airports/', label: 'Shadowsocks 机场' },
  { href: '/compare/', label: '套餐价格对比' },
  { href: '/protocol-comparison/', label: '协议区别' },
  { href: '/subscription/', label: '订阅兼容性' },
  { href: '/articles/2026-checklist-before-buying/', label: '购买前注意事项' },
  { href: '/research/', label: '网络研究档案' },
];

export const footerNav = [
  {
    title: '研究与选购',
    links: [
      { href: '/annual-guide/', label: '年度机场选购指南' },
      { href: '/airports/', label: '机场研究资料库' },
      { href: '/compare/', label: '套餐对比与成本计算' },
      { href: '/budget/', label: '低预算机场选择' },
      { href: '/high-traffic/', label: '大流量机场选择' },
    ],
  },
  {
    title: '协议专题',
    links: [
      { href: '/shadowsocksr/', label: 'ShadowsocksR 专题' },
      { href: '/shadowsocks/', label: 'Shadowsocks 专题' },
      { href: '/shadowsocks-airports/', label: 'Shadowsocks 机场推荐' },
      { href: '/ssr-airports/', label: 'SSR 兼容机场' },
      { href: '/protocol-comparison/', label: 'SS 与 SSR 区别' },
      { href: '/subscription/', label: '订阅条件与兼容查询' },
    ],
  },
  {
    title: '阅读与档案',
    links: [
      { href: '/articles/', label: '原创研究文章' },
      { href: '/research/', label: '年度网络研究' },
      { href: '/lab/', label: '真实网络测试' },
      { href: '/updates/', label: '年度资料更新' },
      { href: '/faq/', label: '常见问题' },
      { href: '/search/', label: '全站搜索' },
    ],
  },
  {
    title: '关于',
    links: [
      { href: '/about/', label: '关于本站' },
      { href: '/about/#method', label: '推荐顺序说明' },
      { href: '/about/#disclosure', label: '商业推广披露' },
      { href: '/about/#correction', label: '联系纠错' },
      { href: '/privacy/', label: '隐私政策' },
    ],
  },
];

export function formatDate(d: string): string {
  const [y, m, day] = d.split('-').map(Number);
  return `${y} 年 ${m} 月 ${day} 日`;
}
