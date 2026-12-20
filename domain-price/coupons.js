/**
 * 域名优惠码数据源（国内 + 国外注册商）
 * 由 /domain-price/ 页面的优惠码行列表使用
 *
 * 收录原则：
 *   1. 能在结账页直接输入/粘贴的口令 → 收，code 写口令原文
 *   2. 官网明确标价、结算时自动降价的「免码活动」→ 也收，code 留空并标 noCode: true，
 *      页面在「优惠码」列显示「无需码」
 *   3. 领取式新客券（登录后点领取、既没口令也不直接降价）→ 不收
 *   4. 付费购买的券 → 不收
 *   5. 溢价词专享、需要额外条件的活动 → 不收
 * 判断方式：code 为空即「无需码」；code 里出现括号视为占位说明，页面渲染时会再过滤一次。
 *
 * 字段说明：
 *   platform    平台名
 *   country     平台所属国家/地区
 *   tlds        适用后缀数组，便于按后缀筛选
 *   type        注册 / 续费 / 转入
 *   code        优惠码（纯中文的会自动标成「中文口令」；留空表示无需码直降）
 *   noCode      无码直降活动标记（可选；true 时优惠码列显示「无需码」）
 *   price       活动价 / 到手价（美元或人民币，以结账页为准）
 *   original    原价（标价，用来对比活动价）
 *   discount    近似折扣百分比，用于按优惠大小筛选
 *   validity    长期 / 月度 / 限时
 *   limit       使用限制
 *   note        注意事项
 *   link        官方页面
 *
 * 数据核对日期：2026-12-20。优惠码随时可能失效，请以结账页为准。
 */
window.DOMAIN_COUPONS = [
  {
    platform: 'Spaceship', country: '美国', tlds: ['.com'], type: '注册', code: 'COM67',
    price: '$3.60 首年', original: '$10.38', discount: 65, validity: '长期',
    limit: '每客户 1 个，限量',
    note: '官网促销页 2026-12 在列：$10.38 降到 $3.60；续费约 $10.68–10.88/年，另加 $0.20 ICANN 费，售完即止。',
    link: 'https://www.spaceship.com/promos/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.net'], type: '注册', code: 'NET19',
    price: '$4.78 首年', original: '$11.20', discount: 57, validity: '长期',
    limit: '每客户 1 个',
    note: '.net 首年价，续费约 $11.20/年；以结账页为准。',
    link: 'https://www.spaceship.com/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.xyz'], type: '注册', code: 'XYZ52',
    price: '$0.66 首年', original: '$13.77', discount: 95, validity: '长期',
    limit: '每客户 1 个',
    note: '官网促销页现价 $0.66 首年（原 $0.75），续费约 $13.77/年，适合短期项目或测试。',
    link: 'https://www.spaceship.com/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.io'], type: '注册', code: 'IO85',
    price: '$14.98 首年', original: '$51.75', discount: 71, validity: '长期',
    limit: '每客户 1 个',
    note: '.io 续费较贵（约 $51.75/年），长期持有请先看续费价。',
    link: 'https://www.spaceship.com/promos/'
  },
  {
    platform: 'Namecheap', country: '美国', tlds: ['.com'], type: '注册', code: 'NEWCOM648',
    price: '$6.48 首年', original: '$15.98', discount: 57, validity: '长期',
    limit: '仅新客户，每客户 1 个',
    note: '官方 2026 常驻活动页标注“无结束日期”，另加 $0.20 ICANN 费。',
    link: 'https://www.namecheap.com/promos/make-more-online-for-less/'
  },
  {
    platform: 'Namecheap', country: '美国', tlds: ['.biz', '.xyz', '.site', '.space'], type: '注册', code: '99SPECIAL',
    price: '$0.99 首年', original: '$10.00', discount: 90, validity: '长期',
    limit: '限首年，替代后缀',
    note: '官方常驻 $0.99 域名活动，适合试验项目；续费按常规价。',
    link: 'https://www.namecheap.com/promos/'
  },
  {
    platform: 'Porkbun', country: '美国', tlds: ['.com', '.net', '.org', '.io'], type: '注册', code: 'AWESOMENESS',
    price: '$10.81', original: '$11.81', discount: 8, validity: '长期',
    limit: '每单 1 次，可与首年促销叠加',
    note: '按 $1 off 算，.com 约 $10.81；Porkbun 主打注册/续费/转入同价，优惠码力度小，ACH Only 账户通常还能再省 3% 以上。',
    link: 'https://porkbun.com/'
  },
  {
    platform: 'Porkbun', country: '美国', tlds: ['.com'], type: '注册', code: 'MRKEHEL',
    price: '$10.81', original: '$11.81', discount: 8, validity: '长期',
    limit: '每客户最多 3 个',
    note: '.com 注册约 $10.81；同类 $1 off 码很多（NAMEPROS24、NPSAVINGS26 等）。',
    link: 'https://porkbun.com/'
  },
  {
    platform: 'Porkbun', country: '美国', tlds: ['.com'], type: '转入', code: 'EXODUS',
    price: '$10.81', original: '$11.81', discount: 8, validity: '长期',
    limit: '转入减 $1，每客户最多 100 个',
    note: 'EXODUS 是转入码（不是注册码）：.com 转入含一年续期约 $10.81，以结账页为准。',
    link: 'https://porkbun.com/'
  },
  {
    platform: 'Dynadot', country: '美国', tlds: ['.com'], type: '注册', code: '899COM',
    price: '$8.99 首年', original: '$11.62', discount: 23, validity: '长期',
    limit: '不限每账户次数，但总量有限',
    note: '官方帮助中心明确“无固定结束日期，售完即止”。首年域名挂在合作注册商名下，60 天内不能续费，首年不支持 DNSSEC。',
    link: 'https://www.dynadot.com/help/question/1093'
  },
  {
    platform: 'Dynadot', country: '美国', tlds: ['.com'], type: '转入', code: 'COMDEC26',
    price: '¥74', original: '¥78.80', discount: 6, validity: '限时', expires: '2026-12-31',
    limit: '转入含 1 年续期，截止 2026-12-31 23:59 UTC',
    note: 'Dynadot 12 月转入优惠：.com 转入 ¥74（原 ¥78.80），按官网人民币标价，以结账页为准。',
    link: 'https://www.dynadot.com/domain/sales'
  },
  {
    platform: 'Name.com', country: '美国', tlds: ['.com', '.net', '.org', '.xyz', '.co', '.io', '.shop', '.online', '.info'], type: '注册', code: 'SAVE15',
    price: '$6.14 首年', original: '$7.19', discount: 15, validity: '长期',
    limit: '仅新客户首单，全场 15% off',
    note: '15% off 全场：.com $6.14、.net/.org $8.69、.xyz $1.47、.co $2.54、.io $16.99，另加 $0.20 ICANN 费；该站 .com 续费 $19.99 起，长期成本偏高。',
    link: 'https://www.name.com/'
  },
  {
    platform: 'Name.com', country: '美国', tlds: ['.com'], type: '续费', code: '1006ETE6',
    price: '$18.69/年', original: '$21.99', discount: 15, validity: '长期',
    limit: '续费订单',
    note: '15% off 后 .com 续费约 $18.69/年；续费前建议对比其他平台转入价。',
    link: 'https://www.name.com/'
  },
  {
    platform: 'NameSilo', country: '美国', tlds: ['.com', '.net', '.org'], type: '注册', code: 'TLDES',
    price: '$15.56', original: '$17.29', discount: 10, validity: '长期',
    limit: '每客户 1 个，未用过同类码',
    note: '约 10% off，.com 约 $15.56；真正的长期低价来自免费 Discount Program（大账户可到 $7.75–8.99），优惠码只是补充。',
    link: 'https://www.namesilo.com/'
  },
  {
    platform: 'NameSilo', country: '美国', tlds: ['.com', '.net', '.org'], type: '续费', code: 'TLDES',
    price: '$15.56', original: '$17.29', discount: 10, validity: '长期',
    limit: '每客户 1 个，未用过同类码',
    note: '注册/续费/转入均可尝试；结账页显示为准。',
    link: 'https://www.namesilo.com/'
  },
  {
    platform: 'GoDaddy', country: '美国', tlds: ['.com'], type: '注册', code: 'GDWELCOME',
    price: '$4.99 首年', original: '$15.98', discount: 69, validity: '长期',
    limit: '仅新客户，可能需要电话验证',
    note: '首年便宜但 .com 续费约 $22.99/年；不建议长期持有，以结账页为准。',
    link: 'https://www.godaddy.com/'
  },
  {
    platform: 'Wix', country: '以色列', tlds: ['.com'], type: '注册', code: 'DOM50',
    price: '$3.95 首年', original: '$11.17', discount: 65, validity: '长期',
    limit: '注册/转入同价',
    note: 'Wix 域名服务，适合顺手在 Wix 建站的用户；续费价请在结账页确认。',
    link: 'https://www.wix.com/'
  },
  {
    platform: 'Network Solutions', country: '美国', tlds: ['.com'], type: '注册', code: 'DOMAIN20',
    price: '$9.79 首年', original: '$15.98', discount: 39, validity: '长期',
    limit: '限新客户，最多 5 个',
    note: '续费约 $22.99/年，WHOIS 隐私另收 $11.99/年，长期使用成本较高。',
    link: 'https://www.networksolutions.com/'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.com'], type: '注册', code: 'TLDLIST15',
    price: '$5.29 首年', original: '$10.19', discount: 48, validity: '限时', expires: '2026-12-31',
    limit: '首单限 10 个（另有每客户 1 个的 $8.69 档）',
    note: '2026-12 核对仍在用，活动到 2026-12-31：.com 首年 $5.29，续费 $20.19/年；买主机套餐常可首年免费送域名。',
    link: 'https://www.hostinger.com/'
  },

  /* ===== 2026-12 官网复核：仍挂在 Spaceship 促销页上的活动 ===== */
  {
    platform: 'Spaceship', country: '美国', tlds: ['.top'], type: '注册', code: 'SPSR86',
    price: '$0.98 首年', original: '$3.85', discount: 75, validity: '长期',
    limit: '每客户 1 个',
    note: '官网促销页仍在列：.top $3.85 降到 $0.98，续费 $3.85/年；溢价词不适用。',
    link: 'https://www.spaceship.com/promos/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.si'], type: '注册', code: 'SIREGSPS26',
    price: '$6.48 首年', original: '$11.88', discount: 45, validity: '长期',
    limit: '每客户 1 个',
    note: '.si（斯洛文尼亚）首年 $6.48，续费不打折；官网未标结束日期。',
    link: 'https://www.spaceship.com/promos/'
  },
  {
    platform: 'Namecheap', country: '美国', tlds: ['.net'], type: '注册', code: 'NETDEAL1168',
    price: '$11.68/年', original: '$14.98', discount: 22, validity: '限时',
    limit: '官网月度促销页在列，每单可用',
    note: 'Namecheap 官网 2026-12 促销页在列：.net 首年 $11.68，续费按常规价（约 $15.98/年）。',
    link: 'https://www.namecheap.com/promos/'
  },
  {
    platform: 'Namecheap', country: '美国', tlds: ['.org'], type: '注册', code: 'WRAPDOM',
    price: '$8.48 首年', original: '$12.98', discount: 35, validity: '限时', expires: '2026-12-31',
    limit: '注册/转入同码，每单限用 1 次',
    note: 'Namecheap 2026 年 12 月月度码（12-01 至 12-31）：.org $8.28 + $0.20 ICANN；同码 .com $11.88、.net $12.38、.co.uk $6.78、.io $29.78，以结账页为准。',
    link: 'https://www.namecheap.com/promos/coupons/'
  },

  /* ===== 国内注册商（人民币计价，口令可直接在结算页输入） ===== */
  {
    platform: '阿里云万网', country: '中国', tlds: ['.com'], type: '续费', code: 'com批量注册更享优惠',
    price: '¥90/年', original: '¥95', discount: 5, validity: '长期',
    limit: 'PC / App 结算页可用；限时限量，不与代金券叠加',
    note: '官方中文口令，原样粘贴生效。2026-12 年终大促：单个续费 90 元/年（原价 95 元）。',
    link: 'https://wanwang.aliyun.com/'
  },
  {
    platform: '阿里云万网', country: '中国', tlds: ['.cn'], type: '续费', code: 'cn注册多个价格更优',
    price: '¥35/年', original: '¥42', discount: 17, validity: '长期',
    limit: 'PC / App 结算页可用；不与代金券叠加',
    note: '官方中文口令，.cn 英文域名续费适用。',
    link: 'https://wanwang.aliyun.com/'
  },
  {
    platform: '阿里云万网', country: '中国', tlds: ['.cn'], type: '注册', code: '互联网上的中国标识',
    price: '¥32 首年', original: '¥38', discount: 16, validity: '长期',
    limit: '中文口令，限普通词，不与代金券叠加',
    note: '官方中文口令，.cn 英文域名注册适用。',
    link: 'https://wanwang.aliyun.com/'
  },
  {
    platform: '阿里云万网', country: '中国', tlds: ['.com'], type: '注册', code: '梦想从域名开始',
    price: '¥67 首年', original: '¥69', discount: 3, validity: '长期',
    limit: '中文口令，限时限量，不与代金券叠加',
    note: '官方中文口令；实际是否生效以结算页为准。',
    link: 'https://wanwang.aliyun.com/'
  },
  {
    platform: '阿里云万网', country: '中国', tlds: ['.xin'], type: '注册', code: '只争朝夕',
    price: '¥32 首年', original: '¥88', discount: 64, validity: '长期',
    limit: '中文口令，仅 .xin 普通词注册，PC / App 可用',
    note: '官方中文口令，.xin 普通词注册从 88 元降到 32 元；.xin 续费 89 元/年，只适合首年短期项目。',
    link: 'https://wanwang.aliyun.com/'
  },
  {
    platform: '阿里云万网', country: '中国', tlds: ['.xin'], type: '续费', code: '不负韶华',
    price: '约 ¥39/年', original: '¥89', discount: 56, validity: '长期',
    limit: '中文口令，仅 .xin 普通词续费；溢价词请用「抱诚守信」',
    note: '官方只标「以结算页为准」；第三方比价快照显示口令后约 39 元/年，实际价格请先输口令看订单页。',
    link: 'https://wanwang.aliyun.com/'
  },

  /* ===== 聚名网：注册 JM26 / JM88 同价（页面自动合并成一行「A 或 B」），转入用 JM88 ===== */
  {
    platform: '聚名网', country: '中国', tlds: ['.com'], type: '注册', code: 'JM26',
    price: '¥56 首年', original: '¥81', discount: 31, validity: '长期',
    limit: '在「我有优惠码」或订单优惠码处填写；可用次数以订单页为准',
    note: '.com 首年 81 → 56 元，续费按标价 89 元/年；若订单页不认码，请用页脚邮箱告诉站长。',
    link: 'https://www.juming.com/reg.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.cn'], type: '注册', code: 'JM26',
    price: '¥19 首年', original: '¥39', discount: 51, validity: '长期',
    limit: '在「我有优惠码」或订单优惠码处填写；中文域名与溢价词可能不适用',
    note: '.cn 首年 39 → 19 元，续费按标价 42 元/年。',
    link: 'https://www.juming.com/reg.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.top'], type: '注册', code: 'JM26',
    price: '¥10 首年', original: '¥20', discount: 50, validity: '长期',
    limit: '在「我有优惠码」或订单优惠码处填写；.top 普通词',
    note: '.top 首年 20 → 10 元，续费按标价 39 元/年，只适合首年。',
    link: 'https://www.juming.com/reg.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.com'], type: '注册', code: 'JM88',
    price: '¥56 首年', original: '¥81', discount: 31, validity: '长期',
    limit: '在「我有优惠码」或订单优惠码处填写；可用次数以订单页为准',
    note: '.com 首年 81 → 56 元，续费按标价 89 元/年；若订单页不认码，请用页脚邮箱告诉站长。',
    link: 'https://www.juming.com/reg.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.cn'], type: '注册', code: 'JM88',
    price: '¥19 首年', original: '¥39', discount: 51, validity: '长期',
    limit: '在「我有优惠码」或订单优惠码处填写；中文域名与溢价词可能不适用',
    note: '.cn 首年 39 → 19 元，续费按标价 42 元/年。',
    link: 'https://www.juming.com/reg.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.top'], type: '注册', code: 'JM88',
    price: '¥10 首年', original: '¥20', discount: 50, validity: '长期',
    limit: '在「我有优惠码」或订单优惠码处填写；.top 普通词',
    note: '.top 首年 20 → 10 元，续费按标价 39 元/年，只适合首年。',
    link: 'https://www.juming.com/reg.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.com'], type: '转入', code: 'JM88',
    price: '¥59', original: '¥89', discount: 34, validity: '长期',
    limit: '转入订单填写优惠码 JM88；转入成功后按聚名标价续费',
    note: '转入价含一年续期，89 → 59 元；转入前确认域名已解锁并拿到转移码。',
    link: 'https://www.juming.com/reg.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.cn'], type: '转入', code: 'JM88',
    price: '¥22', original: '¥42', discount: 48, validity: '长期',
    limit: '转入订单填写优惠码 JM88',
    note: '.cn 转入 42 → 22 元，约 5.2 折；.cn 转入需双方实名信息一致。',
    link: 'https://www.juming.com/reg.htm'
  },

  /* ===== 免码直降活动（2026-12-04 核对官网，结算自动降价，不用输口令） ===== */
  {
    platform: 'Spaceship', country: '美国', tlds: ['.shop'], type: '注册', code: '', noCode: true,
    price: '$0.70 首年', original: '$31.05', discount: 98, validity: '长期',
    limit: '每客户 1 个；首年注册，溢价词不适用',
    note: '官网促销页直接标价，结算自动生效，无需优惠码。续费约 $31.05/年，只适合首年占位。',
    link: 'https://www.spaceship.com/promos/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.site'], type: '注册', code: '', noCode: true,
    price: '$0.98 首年', original: '$15.08', discount: 94, validity: '长期',
    limit: '每客户 1 个；首年注册，溢价词不适用',
    note: '官网促销页直接标价，无需优惠码。续费约 $15.08/年。',
    link: 'https://www.spaceship.com/promos/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.org'], type: '注册', code: '', noCode: true,
    price: '$6.65 首年', original: '$11.39', discount: 42, validity: '长期',
    limit: '每客户 1 个；首年注册',
    note: '官网促销页直接标价，无需优惠码；续费约 $11.39/年。',
    link: 'https://www.spaceship.com/promos/'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.com'], type: '注册', code: '', noCode: true,
    price: '$0.01 首年', original: '$19.99', discount: 99, validity: '限时',
    limit: '仅新客户；必须一次选 3 年期结账，首年才 $0.01',
    note: '官网 Cyber Week 直降，无需优惠码。前提是锁定 3 年：后两年按 $19.99/年计，实际总支出以购物车合计为准。',
    link: 'https://www.hostinger.com/domain-name-search'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.shop'], type: '注册', code: '', noCode: true,
    price: '$0.99 首年', original: '$39.99', discount: 98, validity: '限时',
    limit: '仅新客户；首年价',
    note: '官网直降，无需优惠码。续费 $39.99/年，首年优惠只适合短期项目。',
    link: 'https://www.hostinger.com/domain-name-search'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.site'], type: '注册', code: '', noCode: true,
    price: '$0.99 首年', original: '$38.99', discount: 97, validity: '限时',
    limit: '仅新客户；首年价',
    note: '官网直降，无需优惠码。续费 $38.99/年。',
    link: 'https://www.hostinger.com/domain-name-search'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.online'], type: '注册', code: '', noCode: true,
    price: '$0.99 首年', original: '$35.99', discount: 97, validity: '限时',
    limit: '仅新客户；首年价',
    note: '官网直降，无需优惠码。续费 $35.99/年。',
    link: 'https://www.hostinger.com/domain-name-search'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.io'], type: '注册', code: '', noCode: true,
    price: '$26.99 首年', original: '$74.99', discount: 64, validity: '限时',
    limit: '仅新客户；首年价',
    note: '官网直降，无需优惠码。续费 $74.99/年，长期持有成本高。',
    link: 'https://www.hostinger.com/domain-name-search'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.org'], type: '注册', code: '', noCode: true,
    price: '$7.99 首年', original: '$17.99', discount: 56, validity: '限时',
    limit: '仅新客户；首年价',
    note: '官网直降，无需优惠码。续费 $17.99/年。',
    link: 'https://www.hostinger.com/domain-name-search'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.store'], type: '注册', code: '', noCode: true,
    price: '$0.99 首年', original: '$54.99', discount: 98, validity: '限时',
    limit: '仅新客户；首年价',
    note: '官网直降，无需优惠码。续费 $54.99/年，首年优惠只适合短期项目。',
    link: 'https://www.hostinger.com/domain-name-search'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.pro'], type: '注册', code: '', noCode: true,
    price: '$2.49 首年', original: '$31.99', discount: 92, validity: '限时',
    limit: '仅新客户；首年价',
    note: '官网直降，无需优惠码。续费 $31.99/年。',
    link: 'https://www.hostinger.com/domain-name-search'
  },
  {
    platform: 'Hostinger', country: '立陶宛', tlds: ['.tech'], type: '注册', code: '', noCode: true,
    price: '$4.99 首年', original: '$63.99', discount: 92, validity: '限时',
    limit: '仅新客户；首年价',
    note: '官网直降，无需优惠码。续费 $63.99/年。',
    link: 'https://www.hostinger.com/domain-name-search'
  }
];
