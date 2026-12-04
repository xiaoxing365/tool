/**
 * 域名优惠码数据源（国内 + 国外注册商）
 * 由 /domain-price/ 页面的优惠码行列表使用
 *
 * 收录原则：只收「能在结账页直接输入/粘贴」的码。
 *   - 领取式新客券、需认证领取的券（没有可输入的码）不收
 *   - 付费购买的券不收
 *   - 只有活动价、没有口令的不收
 * 判断方式：code 里出现括号就视为占位说明，页面渲染时会再过滤一次。
 *
 * 字段说明：
 *   platform    平台名
 *   country     平台所属国家/地区
 *   tlds        适用后缀数组，便于按后缀筛选
 *   type        注册 / 续费
 *   code        优惠码（纯中文的会自动标成「中文口令」）
 *   price       活动价 / 到手价（美元或人民币，以结账页为准）
 *   original    原价（标价，用来对比活动价）
 *   discount    近似折扣百分比，用于按优惠大小筛选
 *   validity    长期 / 月度 / 限时
 *   limit       使用限制
 *   note        注意事项
 *   link        官方页面
 *   exclusive   本站独家标记（可选；true 时显示「本站独家」徽章并可按此筛选）
 *
 * 数据核对日期：2026-12-04。优惠码随时可能失效，请以结账页为准。
 */
window.DOMAIN_COUPONS = [
  {
    platform: 'Spaceship', country: '美国', tlds: ['.com'], type: '注册', code: 'COM67',
    price: '$3.80 首年', original: '$9.68', discount: 67, validity: '长期',
    limit: '每客户 1 个，限量',
    note: '续费约 $10.68–10.88/年，另加 $0.20 ICANN 费；官方促销页未标注结束日期，售完即止。',
    link: 'https://www.spaceship.com/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.com'], type: '注册', code: 'COMPROS',
    price: '$3.18 首年', original: '$9.68', discount: 67, validity: '长期',
    limit: '每客户 1 个',
    note: '第三方价格跟踪仍在更新，但未出现在 Spaceship 官方促销页，稳定性低于 COM67。',
    link: 'https://www.spaceship.com/'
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
    price: '$0.75 首年', original: '$13.77', discount: 95, validity: '长期',
    limit: '每客户 1 个',
    note: '首年超低价，续费约 $13.77/年，适合短期项目或测试。',
    link: 'https://www.spaceship.com/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.io'], type: '注册', code: 'IO85',
    price: '$14.98 首年', original: '$31.98', discount: 53, validity: '长期',
    limit: '每客户 1 个',
    note: '.io 续费较贵（约 $51.75/年），长期持有请先看续费价。',
    link: 'https://www.spaceship.com/'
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
    platform: 'Dynadot', country: '美国', tlds: ['.com'], type: '注册', code: '899COM',
    price: '$8.99 首年', original: '$11.62', discount: 23, validity: '长期',
    limit: '不限每账户次数，但总量有限',
    note: '官方帮助中心明确“无固定结束日期，售完即止”。首年域名挂在合作注册商名下，60 天内不能续费，首年不支持 DNSSEC。',
    link: 'https://www.dynadot.com/help/question/1093'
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
    price: '$5.29 首年', original: '$10.19', discount: 48, validity: '限时',
    limit: '首单限 10 个（另有每客户 1 个的 $8.69 档）',
    note: '2026-12 核对仍在用：.com 首年 $5.29，续费 $20.19/年；买主机套餐常可首年免费送域名。',
    link: 'https://www.hostinger.com/'
  },

  /* ===== 2026-12 补充核对：Spaceship / Namecheap 黑五活动（至 12-04） ===== */
  {
    platform: 'Spaceship', country: '美国', tlds: ['.com'], type: '转入', code: 'SPSCOMTR',
    price: '$3.94', original: '$10.38', discount: 62, validity: '限时', expires: '2026-12-04',
    limit: '每客户 1 个；黑五活动，官方页标注至 12-04',
    note: '转入含一年续期，结算另加 $0.20 ICANN 费；转入后按 $10.88/年 续费，是目前最便宜的 .com 转入价之一。',
    link: 'https://www.spaceship.com/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.top'], type: '注册', code: 'SPSR86',
    price: '$0.98 首年', original: '$3.85', discount: 75, validity: '限时', expires: '2026-12-04',
    limit: '每客户 1 个；黑五活动至 12-04',
    note: '.top 首年 $0.98，续费约 $3.85/年；溢价词不适用。',
    link: 'https://www.spaceship.com/'
  },
  {
    platform: 'Spaceship', country: '美国', tlds: ['.si'], type: '注册', code: 'SIREGSPS26',
    price: '$6.48 首年', original: '$11.88', discount: 45, validity: '限时', expires: '2026-12-04',
    limit: '每客户 1 个；黑五活动至 12-04',
    note: '.si（斯洛文尼亚）首年 $6.48，续费不打折；部分第三方页面标 $6.65，以结账页为准。',
    link: 'https://www.spaceship.com/'
  },
  {
    platform: 'Namecheap', country: '美国', tlds: ['.shop'], type: '注册', code: 'THEGAMESTLD26',
    price: '$0.68 首年', original: '$38.98', discount: 98, validity: '限时', expires: '2026-12-04',
    limit: '每客户 5 个；黑五活动至 12-04 23:59 ET',
    note: '同一个码覆盖多个后缀：.online $0.88、.xyz $1.48、.co $3.48、.org $6.48、.com $8.98。续费 $49.18/年，只适合首年。',
    link: 'https://www.namecheap.com/promos/'
  },
  {
    platform: 'Namecheap', country: '美国', tlds: ['.online'], type: '注册', code: 'THEGAMESTLD26',
    price: '$0.88 首年', original: '$37.98', discount: 98, validity: '限时', expires: '2026-12-04',
    limit: '每客户 5 个；黑五活动至 12-04 23:59 ET',
    note: '.online 首年 $0.88，续费 $35.88/年；同码可下多单，适合一次性囤测试域名。',
    link: 'https://www.namecheap.com/promos/'
  },
  {
    platform: 'Namecheap', country: '美国', tlds: ['.com'], type: '注册', code: 'THEGAMESTLD26',
    price: '$8.98 首年', original: '$12.08', discount: 26, validity: '限时', expires: '2026-12-04',
    limit: '每客户 5 个；黑五活动至 12-04 23:59 ET',
    note: '.com 比 NEWCOM648 贵，但可一次注册 5 个，适合批量建站；另加 $0.20 ICANN 费。',
    link: 'https://www.namecheap.com/promos/'
  },
  {
    platform: 'Porkbun', country: '美国', tlds: ['.xyz'], type: '注册', code: 'EXODUS',
    price: '$0.29 首年', original: '$14.21', discount: 98, validity: '长期',
    limit: '每客户最多 3 个',
    note: 'Porkbun 长期码，.xyz 首年 $0.29；同码也用于转入（.com 转入 $10.81）。续费 $14.21/年。',
    link: 'https://porkbun.com/'
  },

  /* ===== 国内注册商（人民币计价，口令可直接在结算页输入） ===== */
  {
    platform: '阿里云万网', country: '中国', tlds: ['.com'], type: '续费', code: 'com批量注册更享优惠',
    price: '¥94/年', original: '¥99', discount: 5, validity: '长期',
    limit: 'PC / App 结算页可用；限时限量，不与代金券叠加',
    note: '官方中文口令，原样粘贴生效。11 月 1 日 .com 调价后标准续费 99 元。',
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

  /* ===== 聚名网（juming.com，人民币计价，活动码） ===== */
  {
    platform: '聚名网', country: '中国', tlds: ['.com'], type: '注册', code: 'JM88',
    price: '¥51 首年', original: '¥81', discount: 37, validity: '限时',
    limit: '注册后在「我有优惠码」或订单优惠码处填写；活动码，通常每账号一次',
    note: '聚名 818 大促页（2026-08-12 发布）标价：.com 首年 81 → 51 元。官方未写结束日期，结账页不再减价即活动已结束；续费 89 元/年。',
    link: 'https://www.juming.com/regym.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.cn'], type: '注册', code: 'JM88',
    price: '¥19 首年', original: '¥39', discount: 51, validity: '限时',
    limit: '同上，中文域名与溢价词可能不适用',
    note: '.cn 首年 39 → 19 元，约 4.9 折；续费 42 元/年。',
    link: 'https://www.juming.com/regym.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.top'], type: '注册', code: 'JM88',
    price: '¥10 首年', original: '¥20', discount: 50, validity: '限时',
    limit: '同上，.top 普通词',
    note: '.top 首年 20 → 10 元，5 折；续费涨到 39 元/年，只适合首年。',
    link: 'https://www.juming.com/regym.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.com'], type: '转入', code: 'JM88',
    price: '¥59', original: '¥89', discount: 34, validity: '限时',
    limit: '转入订单填写优惠码；转入成功后需在聚名续费',
    note: '转入价含一年续期，89 → 59 元；转入前确认域名已解锁并拿到转移码。',
    link: 'https://www.juming.com/regym.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.cn'], type: '转入', code: 'JM88',
    price: '¥22', original: '¥42', discount: 48, validity: '限时',
    limit: '转入订单填写优惠码',
    note: '.cn 转入 42 → 22 元，约 5.2 折；.cn 转入需双方实名信息一致。',
    link: 'https://www.juming.com/regym.htm'
  },

  /* ===== 本站专属码（站长与聚名约定，非公开活动） ===== */
  {
    platform: '聚名网', country: '中国', tlds: ['.com'], type: '注册', code: 'JM26',
    price: '¥56 首年', original: '¥81', discount: 31, validity: '限时',
    exclusive: true,
    limit: '本站专属码，注册时在「我有优惠码」处填写 JM26；可用次数以订单页为准',
    note: '专属价：.com 首年 56 元。续费按标价 89 元/年；若订单页不认此码，请用页脚邮箱告诉站长。',
    link: 'https://www.juming.com/regym.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.cn'], type: '注册', code: 'JM26',
    price: '¥19 首年', original: '¥39', discount: 51, validity: '限时',
    exclusive: true,
    limit: '本站专属码，注册时填写 JM26；中文域名与溢价词可能不适用',
    note: '专属价：.cn 首年 19 元。续费按标价 42 元/年。',
    link: 'https://www.juming.com/regym.htm'
  },
  {
    platform: '聚名网', country: '中国', tlds: ['.top'], type: '注册', code: 'JM26',
    price: '¥10 首年', original: '¥20', discount: 50, validity: '限时',
    exclusive: true,
    limit: '本站专属码，注册时填写 JM26；.top 普通词',
    note: '专属价：.top 首年 10 元。续费按标价 39 元/年，长期持有不划算。',
    link: 'https://www.juming.com/regym.htm'
  }
];
