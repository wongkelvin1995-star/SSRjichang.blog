/**
 * 核实状态的人工判断。只记录“规则无法自动得出”的结论，并必须写明理由与依据。
 * 其余状态由 scripts/verification-rules.mjs 根据原始资料、测试记录与入口检查结果推导。
 *
 * 站长确认只用于资料里“有内容可确认”的项目。资料本身没有内容的项目（未列付款方式、
 * 优惠码未写折扣、未写客服渠道等）仍保持待核实/待更新，等站长给出具体内容。
 */
const OWNER_1207 = '站长确认（2026-12-07）';

/** 站长于该日期确认：本站收录的全部品牌正常运营。重新核实时需重新确认。 */
export const operatingConfirmed = OWNER_1207;

/** 站长确认过的推广入口跳转目标域名。若以后跳到别的域名，仍会自动标为待更新。 */
export const approvedRedirects = {
  flycat: ['fei9sjf.xyz'],
};

const confirmed = (note, ...more) => ({ status: 'verified', sources: [OWNER_1207, ...more], note });

/** 节点资料：站长确认现行资料；与较早测试记录的差异照实写明。 */
const NODES = {
  breezenet: ['53 个节点。2026-07-19 品牌方测速为 50 个节点，属较早记录。'],
  dalaoyun: ['60 个节点，与 2026-09-23 品牌方测速节点数一致。'],
  laddercloud: ['50 个节点。2026-12-02 下午实测图可识别 49 个，各地区分布与资料不完全相同。'],
  wavenet: ['60+ 个节点，资料未给分地区数量。'],
  worryfree: ['50 个节点，与 2026-07-18 品牌方测速节点数一致。'],
  firefly: ['49 个节点，与 2026-07-16 品牌方测速节点数一致。'],
  quanqiuyun: ['60 个节点。暂无测速记录可对照。'],
  kuajie: ['50 个节点，与 2026-07-19 品牌方测速节点数一致。'],
  flashleap: ['50 个节点，与 2026-07-18 品牌方测速节点数一致。'],
  sogocloud: ['55 个节点。暂无测速记录可对照。'],
  stardream: ['50+ 个节点。暂无测速记录可对照。'],
  lightspeed: ['50+ 个节点。暂无测速记录可对照。'],
  u1s1: ['50+ 个节点。2026-04-04 品牌方测速含马来西亚、俄罗斯节点，与现行地区不同。'],
};

/** 第三方订阅：购买后联系客服开通。Sogo云资料称只能用官方客户端，矛盾未解，不在此列。 */
const THIRD_PARTY = ['twilight', 'breezenet', 'dalaoyun', 'invisible', 'laddercloud', 'flyv', 'wavenet', 'worryfree', 'firefly', 'quanqiuyun', 'kuajie', 'flashleap', 'stardream', 'lightspeed', 'u1s1'];

/** 有品牌方测速记录、经站长确认的机场及记录日期。页面标为“品牌方测速”，不是站长实测。 */
const VENDOR_SPEED = {
  breezenet: '2026-07-19',
  dalaoyun: '2026-09-23',
  worryfree: '2026-07-18',
  firefly: '2026-07-16',
  onlyrabbit: '2026-05-02',
  civet: '2026-07-19',
  kuajie: '2026-07-19',
  flashleap: '2026-07-18',
  u1s1: '2026-04-04',
};

const overrides = {
  lingdongyun: {
    thirdParty: confirmed('联系客服申请订阅链接（品牌概述另称申请渠道面向符合条件的高流量套餐，低档套餐请先问清）。'),
  },
  onlyrabbit: {
    nodes: confirmed('站长确认节点资料（65 个）。2026-05-02 的品牌方测速为 63 个节点，属较早记录。线路类型为品牌标注。'),
    thirdParty: confirmed('站长确认：购买套餐后联系客服开通第三方客户端订阅。'),
  },
  civet: {
    nodes: confirmed('站长确认节点资料（50 个），与 2026-07-19 品牌方测速节点数一致。线路类型为品牌标注。', '品牌方记录（2026-07-19）'),
    thirdParty: confirmed('站长确认：购买套餐后联系客服开通第三方客户端订阅。'),
  },
  flycat: {
    nodes: confirmed('站长确认总节点 63 个。午间实测的套餐列表为 19 个节点，只代表该次测试范围。线路类型为品牌标注。', '站长实测记录（2026-12-02）'),
    client: confirmed('站长确认提供客户端支持；具体系统清单未提供。'),
    thirdParty: confirmed('站长确认：购买套餐后联系客服开通第三方客户端订阅。'),
    payment: confirmed('支付宝、微信、USDT。'),
    support: confirmed('24 小时在线客服专线。'),
  },
};

const add = (slug, key, value) => ((overrides[slug] ??= {})[key] = value);
for (const [slug, [text]] of Object.entries(NODES)) add(slug, 'nodes', confirmed(`站长确认节点资料：${text}线路类型为品牌标注。`));
for (const slug of THIRD_PARTY) add(slug, 'thirdParty', confirmed('站长确认：购买套餐后联系客服开通第三方客户端订阅。'));
for (const [slug, date] of Object.entries(VENDOR_SPEED)) {
  add(slug, 'speedTest', confirmed(`站长确认该测速资料。数据由品牌方提供、测于 ${date}，不是站长实测，也不代表当前速度。`, `品牌方记录（${date}）`));
}

export default overrides;
