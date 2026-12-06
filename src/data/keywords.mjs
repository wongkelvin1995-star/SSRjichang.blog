/**
 * 200 个 SEO 候选关键词。格式：搜索词|意图|目标 URL
 * 意图：C 商业调研，I 信息了解，T 工具/操作，N 导航/信任
 * 没有搜索量与排名数据，本表不虚构。
 */
const home = '/', ssr = '/shadowsocksr/', ss = '/shadowsocks/', ssa = '/shadowsocks-airports/', ssra = '/ssr-airports/';
const guide = '/annual-guide/', lib = '/airports/', cmp = '/compare/', bud = '/budget/', high = '/high-traffic/';
const proto = '/protocol-comparison/', sub = '/subscription/', res = '/research/', lab = '/lab/', upd = '/updates/', faq = '/faq/', about = '/about/';
const a = (s) => `/articles/${s}/`;
const g = (list) => list.trim().split('\n').map((l) => l.trim().split('|'));

export const groups = [
  {
    cluster: 'SSR机场核心词', from: 1, to: 40,
    rows: [
      ['SSR机场', 'C', home], ['SSR机场推荐', 'C', home], ['SSR机场2026', 'C', home], ['2026 SSR机场', 'C', home], ['2026 SSR机场推荐', 'C', home],
      ['SSR机场大全', 'C', lib], ['SSR机场排行榜', 'C', home], ['SSR机场性价比', 'C', home], ['SSR机场价格', 'C', cmp], ['SSR节点', 'I', ssra],
      ['SSR订阅', 'I', sub], ['SSR机场套餐', 'C', cmp], ['SSR兼容机场', 'C', ssra], ['支持SSR的机场', 'C', ssra], ['现在还支持SSR的机场', 'C', ssra],
      ['SSR机场哪个好', 'C', home], ['SSR机场怎么选', 'C', a('2026-ssr-airport-how-to-choose')], ['SSR机场选择方法', 'C', a('2026-ssr-airport-how-to-choose')], ['SSR机场新手', 'C', a('2026-ssr-airport-how-to-choose')], ['SSR机场购买', 'C', a('2026-checklist-before-buying')],
      ['SSR机场注意事项', 'C', a('2026-checklist-before-buying')], ['便宜SSR机场', 'C', bud], ['低价SSR机场', 'C', bud], ['SSR机场月付', 'C', a('monthly-vs-yearly')], ['SSR机场年付', 'C', a('monthly-vs-yearly')],
      ['大流量SSR机场', 'C', high], ['SSR机场流量', 'C', high], ['SSR机场节点', 'I', a('are-more-nodes-better')], ['SSR机场测速', 'I', lab], ['SSR机场评测', 'C', lab],
      ['SSR机场订阅链接', 'T', sub], ['SSR机场协议', 'I', ssra], ['传统SSR机场', 'I', a('who-still-needs-ssr')], ['老牌SSR机场', 'I', a('who-still-needs-ssr')], ['SSR机场还能用吗', 'I', a('who-still-needs-ssr')],
      ['SSR机场导读', 'I', home], ['SSR机场研究', 'I', home], ['SSR机场收录标准', 'N', about], ['SSR机场指南', 'C', guide], ['SSR机场常见问题', 'I', faq],
    ],
  },
  {
    cluster: 'ShadowsocksR 专题', from: 41, to: 80,
    rows: g(`
      ShadowsocksR|I|${ssr}
      ShadowsocksR机场|C|${ssra}
      ShadowsocksR协议|I|${ssr}
      ShadowsocksR是什么|I|${ssr}
      ShadowsocksR节点|I|${ssra}
      ShadowsocksR订阅|I|${sub}
      SSR协议|I|${ssr}
      SSR是什么|I|${a('what-is-shadowsocksr')}
      SSR节点参数|I|${a('what-is-shadowsocksr')}
      SSR混淆是什么|I|${a('what-is-shadowsocksr')}
      SSR协议插件|I|${a('what-is-shadowsocksr')}
      ssr://链接是什么|I|${a('what-is-shadowsocksr')}
      SSR导入失败|T|${a('what-is-shadowsocksr')}
      ShadowsocksR历史|I|${a('ssr-history-and-status')}
      ShadowsocksR作者|I|${a('ssr-history-and-status')}
      breakwa11|I|${a('ssr-history-and-status')}
      SSR停止更新了吗|I|${a('ssr-history-and-status')}
      ShadowsocksR现状|I|${a('ssr-history-and-status')}
      SSR发展历程|I|${a('ssr-history-and-status')}
      ShadowsocksR客户端|T|${ssr}
      SSR客户端支持|T|${sub}
      SSR Windows客户端|T|${sub}
      SSR安卓客户端|T|${sub}
      SSR苹果客户端|T|${sub}
      mihomo支持SSR吗|T|${sub}
      sing-box支持SSR吗|T|${sub}
      Clash Verge支持SSR吗|T|${sub}
      小火箭支持SSR吗|T|${sub}
      SSR安全吗|I|${ssr}
      旧版SSR客户端风险|I|${ssr}
      SSR替代方案|I|${ssr}
      SSR迁移|T|${a('who-still-needs-ssr')}
      还在用SSR怎么办|I|${a('who-still-needs-ssr')}
      SSR路由器|T|${a('who-still-needs-ssr')}
      SSR订阅兼容性|I|${sub}
      如何判断机场支持SSR|I|${a('why-ss-airport-may-not-support-ssr')}
      支持SS等于支持SSR吗|I|${a('why-ss-airport-may-not-support-ssr')}
      支持Clash等于支持SSR吗|I|${a('why-ss-airport-may-not-support-ssr')}
      ShadowsocksR GitHub|N|${ssr}
      ShadowsocksR官网|N|${faq}
    `),
  },
  {
    cluster: 'Shadowsocks 与 SS 机场', from: 81, to: 120,
    rows: g(`
      Shadowsocks|I|${ss}
      Shadowsocks是什么|I|${ss}
      Shadowsocks协议|I|${ss}
      Shadowsocks原理|I|${ss}
      Shadowsocks加密方式|I|${ss}
      Shadowsocks AEAD|I|${ss}
      Shadowsocks 2022|I|${ss}
      SIP022|I|${ss}
      ss://链接格式|I|${ss}
      SIP008订阅|I|${ss}
      shadowsocks-rust|N|${ss}
      shadowsocks-libev|N|${ss}
      Shadowsocks客户端|T|${ss}
      Shadowsocks机场|C|${ssa}
      Shadowsocks机场推荐|C|${ssa}
      Shadowsocks 机场推荐 2026|C|${ssa}
      SS机场|C|${ssa}
      SS机场推荐|C|${ssa}
      SS机场2026|C|${ssa}
      好用的SS机场|C|${ssa}
      SS机场套餐|C|${ssa}
      支持Shadowsocks的机场|C|${ssa}
      SS节点机场|C|${ssa}
      SS机场选购指南|C|${a('shadowsocks-airport-buying-guide-2026')}
      SS机场怎么选|C|${a('shadowsocks-airport-buying-guide-2026')}
      SS机场购买注意事项|C|${a('shadowsocks-airport-buying-guide-2026')}
      便宜SS机场|C|${a('choose-ss-airport-on-budget')}
      预算有限选SS机场|C|${a('choose-ss-airport-on-budget')}
      学生SS机场|C|${a('choose-ss-airport-on-budget')}
      SS与SSR的区别|I|${proto}
      SSR和SS哪个好|I|${proto}
      SSR机场与SS机场区别|I|${proto}
      ShadowsocksR与Shadowsocks区别|I|${proto}
      SS换SSR有什么不同|I|${a('ssr-vs-ss-differences')}
      从SSR换到SS|T|${a('ssr-vs-ss-differences')}
      SS机场和多协议机场|C|${a('ss-or-multi-protocol')}
      VLESS和SS怎么选|C|${a('ss-or-multi-protocol')}
      多协议机场推荐|C|${a('ss-or-multi-protocol')}
      Shadowsocks订阅|T|${sub}
      SS订阅链接|T|${sub}
    `),
  },
  {
    cluster: '年度机场推荐及选购', from: 121, to: 150,
    rows: g(`
      机场推荐2026|C|${home}
      2026年机场推荐|C|${home}
      年度机场推荐|C|${home}
      值得关注的机场|C|${home}
      机场选购指南|C|${guide}
      机场怎么选|C|${guide}
      机场新手指南|C|${guide}
      机场选购步骤|C|${guide}
      机场试用方法|T|${guide}
      机场续费要注意什么|I|${guide}
      机场研究档案|I|${lib}
      机场资料库|N|${lib}
      灵动云机场|N|/airports/lingdongyun/
      暮光加速机场|N|/airports/twilight/
      微风网络机场|N|/airports/breezenet/
      飞猫云机场|N|/airports/flycat/
      大佬云机场|N|/airports/dalaoyun/
      隐形人机场|N|/airports/invisible/
      梯子云机场|N|/airports/laddercloud/
      飞V机场|N|/airports/flyv/
      浪网机场|N|/airports/wavenet/
      无忧连接机场|N|/airports/worryfree/
      Firefly机场|N|/airports/firefly/
      唯兔云机场|N|/airports/onlyrabbit/
      灵猫网络机场|N|/airports/civet/
      全球云机场|N|/airports/quanqiuyun/
      跨界云机场|N|/airports/kuajie/
      闪跃机场|N|/airports/flashleap/
      Sogo云机场|N|/airports/sogocloud/
      星岛梦机场|N|/airports/stardream/
    `),
  },
  {
    cluster: '机场价格及套餐比较', from: 151, to: 170,
    rows: g(`
      光速云套餐价格|N|/airports/lightspeed/
      U1S1机场套餐|N|/airports/u1s1/
      机场套餐对比|T|${cmp}
      机场价格对比|T|${cmp}
      机场流量成本计算|T|${cmp}
      机场套餐怎么比较|I|${a('how-to-compare-price-and-traffic')}
      每GB流量价格|I|${a('how-to-compare-price-and-traffic')}
      年付折算月均价|I|${a('how-to-compare-price-and-traffic')}
      机场月付还是年付|I|${a('monthly-vs-yearly')}
      机场年付划算吗|I|${a('monthly-vs-yearly')}
      低价机场推荐|C|${bud}
      20元以内机场|C|${bud}
      机场年付小包|C|${bud}
      低价机场值得买吗|I|${a('why-cheap-is-not-value')}
      性价比机场怎么判断|I|${a('why-cheap-is-not-value')}
      大流量机场推荐|C|${high}
      不限时流量包机场|C|${high}
      每月1000G机场|C|${high}
      节点多的机场|I|${a('are-more-nodes-better')}
      机场节点数量重要吗|I|${a('are-more-nodes-better')}
    `),
  },
  {
    cluster: '协议、订阅及兼容性', from: 171, to: 190,
    rows: g(`
      机场订阅是什么|I|${sub}
      机场订阅链接获取|T|${sub}
      协议兼容性查询|T|${sub}
      机场第三方订阅|I|${a('third-party-subscription-limits')}
      机场暂停订阅链接|I|${a('third-party-subscription-limits')}
      官方客户端和订阅区别|I|${a('third-party-subscription-limits')}
      订阅链接泄露怎么办|T|${a('third-party-subscription-limits')}
      机场支持哪些客户端|T|${a('check-client-compatibility')}
      怎么判断机场支持客户端|T|${a('check-client-compatibility')}
      小火箭机场订阅|T|${a('check-client-compatibility')}
      路由器机场订阅|T|${a('check-client-compatibility')}
      iOS机场客户端|T|${a('check-client-compatibility')}
      macOS机场客户端|T|${a('check-client-compatibility')}
      安卓机场客户端|T|${a('check-client-compatibility')}
      Windows机场客户端|T|${a('check-client-compatibility')}
      机场购买前确认|C|${a('2026-checklist-before-buying')}
      机场退款条件|C|${a('2026-checklist-before-buying')}
      机场优惠码使用限制|C|${a('2026-checklist-before-buying')}
      SS SSR协议对照表|I|${proto}
      机场推荐标准|N|${about}
    `),
  },
  {
    cluster: '测试研究及年度更新', from: 191, to: 200,
    rows: g(`
      机场节点测试|I|${lab}
      机场节点延迟怎么看|I|${a('understanding-node-latency')}
      机场测速准不准|I|${a('why-single-speedtest-misleads')}
      机场长期稳定性怎么判断|I|${a('why-single-speedtest-misleads')}
      机场服务指标|I|${a('airport-service-metrics')}
      机场网络研究2026|I|${res}
      2026机场年度观察|I|${a('2026-ss-ssr-annual-observation')}
      Shadowsocks 2026现状|I|${a('2026-ss-ssr-annual-observation')}
      机场资料更新记录|N|${upd}
      机场价格变化|N|${upd}
    `),
  },
];
