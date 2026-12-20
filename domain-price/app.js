/**
 * 域名注册价格比价页逻辑
 * 依赖：coupons.js 提供优惠码数据（window.DOMAIN_COUPONS）
 *       registrars.js 提供注册商全量列表（window.DOMAIN_REGISTRARS）
 *       ../assets/nazhumi-backup.js 在接口失败时懒加载
 */
(function () {
  'use strict';

  // ==================== 常量与状态 ====================
  const API_BASE = 'https://www.nazhumi.com/api/v1';
  const HOT_TLDS = ['com', 'net', 'org', 'io', 'cc', 'me'];
  const CACHE_TTL = 5 * 60 * 1000; // 5 分钟
  const COUPON_PAGE_SIZE = 15; // 优惠码列表每页条数
  let couponPage = 1;

  // 本地优惠码平台名 -> 哪煮米注册商 slug；本地码在券弹窗里一起展示
  const COUPON_PLATFORM_SLUGS = {
    'Spaceship': 'spaceship', 'Namecheap': 'namecheap', 'Porkbun': 'porkbun',
    'Dynadot': 'dynadot', 'Name.com': 'namecom', 'NameSilo': 'namesilo',
    'GoDaddy': 'godaddy', 'Wix': 'wix', 'Network Solutions': 'networksolutions',
    'Hostinger': 'hostinger',
    '阿里云万网': 'aliyun', '聚名网': 'juming'
  };
  // 哪煮米收录的全部注册商（slug 与接口对齐）。平台筛选用全量，不受优惠码收录范围限制。
  // 注册商全量列表在 registrars.js 里维护（window.DOMAIN_REGISTRARS）
  const REGISTRARS_DATA = window.DOMAIN_REGISTRARS || { cn: [], other: [] };
  const REGISTRARS_CN = REGISTRARS_DATA.cn || [];
  const REGISTRARS_OTHER = REGISTRARS_DATA.other || [];

  const LOCAL_COUPONS = Array.isArray(window.DOMAIN_COUPONS) ? window.DOMAIN_COUPONS : [];
  const ORDER_TO_TYPE = { register: '注册', renew: '续费', transfer: '转入' };

  // 国家 → 注册商 slug：中国用全量国内列表，其他国家用优惠码里标注过的国家反推
  // 这样「筛国家」是按注册商归属收窄，而不是按「有没有收录优惠码」收窄
  // 下拉目前只开放「全球 / 中国」，其他国家映射保留备用
  const COUNTRY_SLUGS = { '中国': REGISTRARS_CN.map((item) => item[0]) };
  LOCAL_COUPONS.forEach((c) => {
    const slug = COUPON_PLATFORM_SLUGS[c.platform];
    if (!slug || !c.country) return;
    if (!COUNTRY_SLUGS[c.country]) COUNTRY_SLUGS[c.country] = [];
    if (COUNTRY_SLUGS[c.country].indexOf(slug) === -1) COUNTRY_SLUGS[c.country].push(slug);
  });

  const cache = new Map();        // URL -> { data, timestamp }
  const promoCache = new Map();   // registrar|domain|order -> Promise<data>

  let queryToken = 0;             // 防止旧请求覆盖新结果
  let loadingDomain = null;       // 当前正在查询的后缀
  let currentDomain = '';         // 当前展示结果的后缀
  let currentData = null;         // 当前结果的 data 对象

  // 比价表的排序由「优惠类型」筛选控制：选哪个类型就按哪个价格从低到高排
  const ORDER_BY_TYPE = { '注册': 'register', '续费': 'renew', '转入': 'transfer' };
  const ORDER_LABELS = { register: '注册价格', renew: '续费价格', transfer: '转入价格' };
  function currentOrderField() {
    return ORDER_BY_TYPE[$('couponType').value] || 'register';
  }

  // ==================== DOM 引用 ====================
  const $ = (id) => document.getElementById(id);
  const searchInput = $('searchInput');
  const searchBtn = $('searchBtn');
  const inputHint = $('inputHint');
  const hotSection = $('hotSection');
  const hotBody = $('hotBody');
  const hotError = $('hotError');
  const resultSection = $('resultSection');
  const resultTitle = $('resultTitle');
  const backToHotBtn = $('backToHotBtn');
  const resultLoading = $('resultLoading');
  const tableWrapper = $('tableWrapper');
  const resultBody = $('resultBody');
  const resultEmpty = $('resultEmpty');
  const couponSection = $('couponSection');
  const promoModal = $('promoModal');
  const modalOverlay = $('modalOverlay');
  const modalTitle = $('modalTitle');
  const modalClose = $('modalClose');
  const modalBody = $('modalBody');
  const copyToast = $('copyToast');

  // ==================== 工具函数 ====================
  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNum(val) {
    if (val === 'n/a' || val == null) return '';
    const num = Number(val);
    if (isNaN(num)) return String(val);
    return num.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  function isNA(val) {
    return val === 'n/a' || val == null;
  }

  function toNumber(val) {
    if (isNA(val)) return Infinity;
    const n = Number(val);
    return isNaN(n) ? Infinity : n;
  }

  function orderLabel(order) {
    return { register: '注册', renew: '续费', transfer: '转入' }[order] || order;
  }

  function showToast(msg) {
    copyToast.textContent = msg;
    copyToast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => copyToast.classList.remove('show'), 1800);
  }

  // ==================== 网络与缓存（含离线备份回退） ====================
  let backupPromise = null;
  let usingBackup = false;

  // 按需加载本地备份，只在接口失败时才引入，避免拖慢正常访问
  function loadBackup() {
    if (backupPromise) return backupPromise;
    backupPromise = new Promise((resolve) => {
      if (window.NAZHUMI_BACKUP) { resolve(window.NAZHUMI_BACKUP); return; }
      const s = document.createElement('script');
      s.src = '../assets/nazhumi-backup.js';
      s.onload = () => resolve(window.NAZHUMI_BACKUP || null);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
    return backupPromise;
  }

  function showOfflineBanner() {
    usingBackup = true;
    const banner = $('offlineBanner');
    if (banner) banner.style.display = 'block';
  }

  // 从备份里找与请求 URL 对应的数据，包装成接口原样结构
  async function fromBackup(url) {
    const backup = await loadBackup();
    if (!backup || !backup.tlds) return null;
    let tld = '';
    let re = /[?&]domain=([^&]+)/.exec(url);
    if (re) {
      try { tld = decodeURIComponent(re[1]); } catch (e) { tld = re[1]; }
    }
    if (!tld || !backup.tlds[tld]) return null;
    showOfflineBanner();
    return {
      code: 100,
      data: Object.assign({}, backup.tlds[tld], { domain: tld, order: 'register' })
    };
  }

  async function fetchJson(url) {
    const hit = cache.get(url);
    if (hit && Date.now() - hit.timestamp < CACHE_TTL) {
      return hit.data;
    }
    if (hit) cache.delete(url);

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('网络请求失败（HTTP ' + res.status + '）');
      const json = await res.json();
      if (json.code !== 100) throw new Error(json.msg || '接口返回错误（code=' + json.code + '）');

      cache.set(url, { data: json, timestamp: Date.now() });
      return json;
    } catch (err) {
      // 接口不可用时回退到本地备份
      const backup = await fromBackup(url);
      if (backup) {
        cache.set(url, { data: backup, timestamp: Date.now() });
        return backup;
      }
      throw err;
    }
  }

  // ==================== 热门榜单 ====================
  async function loadHotTlds() {
    hotBody.innerHTML = '';
    hotError.style.display = 'none';

    let successCount = 0;
    const tasks = HOT_TLDS.map((tld) => loadOneHotTld(tld).then(
      () => { successCount++; },
      () => {}
    ));
    await Promise.allSettled(tasks);

    if (successCount === 0) {
      hotError.textContent = '热门后缀暂时无法加载，请稍后刷新重试。';
      hotError.style.display = 'block';
    }
  }

  async function loadOneHotTld(tld) {
    const tr = document.createElement('tr');
    tr.dataset.tld = tld;
    tr.title = '点击查询 .' + tld + ' 的报价';
    tr.innerHTML = '<td class="hot-tld">.' + escapeHtml(tld) + '</td>' +
      '<td class="na" colspan="3">加载中…</td>';
    hotBody.appendChild(tr);

    try {
      const url = API_BASE + '?domain=' + encodeURIComponent(tld) + '&order=register';
      const json = await fetchJson(url);
      const list = (json.data && json.data.price) ? json.data.price : [];

      if (!list.length) {
        tr.innerHTML = '<td class="hot-tld">.' + escapeHtml(tld) + '</td>' +
          '<td class="na" colspan="3">暂无数据</td>';
        return;
      }

      tr.innerHTML = '<td class="hot-tld">.' + escapeHtml(tld) + '</td>' +
        renderHotCell(findMinRow(list, 'register_eff_cny')) +
        renderHotCell(findMinRow(list, 'renew_eff_cny')) +
        renderHotCell(findMinRow(list, 'transfer_eff_cny'));
    } catch (e) {
      tr.innerHTML = '<td class="hot-tld">.' + escapeHtml(tld) + '</td>' +
        '<td class="na" colspan="3">暂无数据</td>';
    }
  }

  function findMinRow(list, field) {
    let min = Infinity;
    let row = null;
    for (const item of list) {
      const val = item[field];
      if (isNA(val)) continue;
      const num = Number(val);
      if (!isNaN(num) && num < min) {
        min = num;
        row = item;
      }
    }
    return row ? { value: min, registrar: row.registrarname || row.registrar || '' } : null;
  }

  function renderHotCell(minInfo) {
    if (!minInfo) return '<td class="na">暂无</td>';
    return '<td class="price-cell"><span class="eff-price">¥' + formatNum(minInfo.value) +
      '</span><span class="hot-registrar">' + escapeHtml(minInfo.registrar) + '</span></td>';
  }

  // ==================== 查询结果 ====================
  function setInputHint(msg) {
    inputHint.textContent = msg || '';
  }

  function sanitizeDomain(raw) {
    let s = String(raw || '').trim();
    s = s.replace(/^\.+/, ''); // 去掉开头的点
    return s;
  }

  function isUrlLike(s) {
    return /:\/\//.test(s) || s.indexOf('/') !== -1;
  }

  function isMeaningless(s) {
    // 去掉点和空白后为空，视为无意义输入
    return s.replace(/[.\s]/g, '') === '';
  }

  async function performSearch(rawDomain) {
    const domain = sanitizeDomain(rawDomain);

    if (!domain || isMeaningless(domain)) {
      setInputHint('请输入域名后缀，如 com / co.uk / 中国。');
      return;
    }
    if (isUrlLike(domain)) {
      setInputHint('请输入后缀（如 com / co.uk / 中国），不要输入完整网址。');
      return;
    }

    // 明显是完整域名时给出提示（但不确定时仍按原样请求，空结果再友好提示）
    if (domain.indexOf('.') !== -1 && domain.split('.').length >= 2) {
      const parts = domain.split('.');
      const last = parts[parts.length - 1];
      // 粗略判断：如果包含点且最后一段看起来像常见后缀，提示用户可能输入了完整域名
      if (/^[a-z]{2,}$/i.test(last) && parts.length >= 2 && parts[0].length > 0) {
        // 不强制拦截，仅在无结果时提示；这里不提前返回，避免误伤 co.uk 等多级后缀
      }
    }

    if (loadingDomain === domain) return; // 同一后缀查询进行中，不重复发起

    const token = ++queryToken;
    loadingDomain = domain;
    setInputHint('');

    // 切换界面：查价模式下只留比价，优惠码列表先收起来
    hotSection.style.display = 'none';
    couponSection.style.display = 'none';
    resultSection.style.display = 'block';
    resultTitle.textContent = '.' + domain + ' 的报价';
    resultBody.innerHTML = '';
    resultEmpty.style.display = 'none';
    tableWrapper.style.display = 'none';
    resultLoading.style.display = 'block';
    searchBtn.disabled = true;

    try {
      const url = API_BASE + '?domain=' + encodeURIComponent(domain) + '&order=register';
      const json = await fetchJson(url);

      if (token !== queryToken) return; // 旧请求，忽略

      const data = json.data || {};
      const list = data.price || [];

      if (!list.length) {
        resultLoading.style.display = 'none';
        resultEmpty.textContent = '没有找到 .' + domain + ' 的报价，请检查后缀是否输入正确。';
        if (domain.indexOf('.') !== -1) {
          resultEmpty.textContent += ' 如果您输入的是完整域名，请只输入后缀部分（如 com / co.uk）。';
        }
        resultEmpty.style.display = 'block';
        return;
      }

      currentDomain = domain;
      currentData = data;
      renderResultTable();
    } catch (e) {
      if (token !== queryToken) return;
      resultLoading.style.display = 'none';
      resultEmpty.textContent = '查询失败：' + (e.message || '网络异常，请稍后重试。');
      resultEmpty.style.display = 'block';
    } finally {
      if (token === queryToken) {
        loadingDomain = null;
        resultLoading.style.display = 'none';
        searchBtn.disabled = false;
      }
    }
  }

  function renderResultTable() {
    if (!currentData || !currentData.price) return;

    let list = currentData.price.slice();
    // 与优惠码筛选联动：只显示命中码所在的注册商
    const slugs = getActiveSlugs();
    if (slugs) {
      list = list.filter((r) => !!slugs[r.registrar]);
    }
    // 关键词同时过滤比价表：按注册商名称或官网域名匹配
    const keyword = ($('couponQ').value || '').trim().toLowerCase();
    if (keyword) {
      list = list.filter((r) => {
        const name = String(r.registrarname || r.registrar || '').toLowerCase();
        const web = String(r.registrarweb || '').toLowerCase();
        return name.indexOf(keyword) !== -1 || web.indexOf(keyword) !== -1;
      });
    }
    const order = currentOrderField();
    const field = order + '_eff_cny';

    list.sort((a, b) => {
      const aVal = toNumber(a[field]);
      const bVal = toNumber(b[field]);
      if (aVal !== bVal) return aVal - bVal;
      return String(a.registrar || '').localeCompare(String(b.registrar || ''));
    });

    // 表头标出当前排序的那一列，避免用户不知道表按什么排的
    const ths = resultSection.querySelectorAll('#resultTable thead th[data-col]');
    Array.prototype.forEach.call(ths, (th) => {
      th.classList.toggle('is-sorted', th.getAttribute('data-col') === order);
    });
    const hintEl = $('orderHint');
    if (hintEl) {
      hintEl.textContent = '按「' + ORDER_LABELS[order] + '」从低到高排序 · 在筛选区「优惠类型」里切换'
        + ' · 「券价」是本站收录优惠码的价格，点「券」可复制';
    }

    const rows = list.map((row) => {
      const registrarName = row.registrarname || row.registrar || '未知';
      const web = row.registrarweb || '';
      const nameHtml = web
        ? '<a href="' + escapeHtml(web) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(registrarName) + '</a>'
        : escapeHtml(registrarName);

      const regCell = renderPriceCell(row, 'register', order === 'register');
      const renewCell = renderPriceCell(row, 'renew', order === 'renew');
      const transCell = renderPriceCell(row, 'transfer', order === 'transfer');
      const updated = row.updatedtime ? escapeHtml(row.updatedtime) : '—';

      return '<tr>' +
        '<td class="registrar-cell">' + nameHtml + '</td>' +
        regCell +
        renewCell +
        transCell +
        '<td class="updated-cell">' + updated + '</td>' +
        '</tr>';
    });

    resultBody.innerHTML = rows.join('');
    if (list.length) {
      tableWrapper.style.display = '';
      resultEmpty.style.display = 'none';
    } else {
      tableWrapper.style.display = 'none';
      resultEmpty.textContent = couponDiscountValue() > 0
        ? '没有对应优惠幅度的注册商。把「优惠幅度」改回「不限幅度」，就能看到全部注册商报价。'
        : (keyword
          ? '没有注册商匹配「' + $('couponQ').value.trim() + '」。关键词同时作用于下面的优惠码列表，换成平台名（如阿里云）或后缀再试。'
          : '当前筛选条件下，这些注册商在 .' + currentDomain + ' 没有报价；平台改回「全部平台」、国家改回「全球」即可看全部。');
      resultEmpty.style.display = 'block';
    }
    resultLoading.style.display = 'none';
    updateLinkHint(slugs, list.length);

    // 绑定券按钮（事件委托）
    resultBody.querySelectorAll('.promo-btn').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const registrar = btn.dataset.registrar;
        const domain = btn.dataset.domain;
        const order = btn.dataset.order;
        openPromoModal(registrar, domain, order);
      });
    });
  }

  function renderPriceCell(row, type, active) {
    const effField = type + '_eff_cny';
    const cnyField = type + '_cny';
    const origField = type;
    const effVal = row[effField];
    const cnyVal = row[cnyField];
    const origVal = row[origField];
    const sign = row.currencysign || '';
    const cellClass = 'price-cell' + (active ? ' is-sorted' : '');

    if (isNA(effVal)) {
      return '<td class="' + cellClass + '"><span class="na">不适用</span></td>';
    }

    const effNum = toNumber(effVal);
    const isCny = /^[¥￥]|cny|rmb|人民币/i.test(sign + ' ' + String(row.currency || ''));

    // 本站收录的码：比接口到手价还便宜时，单独标一行「券价」，别让它只藏在弹窗里
    const localCoupons = findLocalCoupons(row.registrar, currentDomain, type);
    let bestCoupon = null;
    let bestVal = Number.MAX_SAFE_INTEGER;
    localCoupons.forEach((c) => {
      const v = couponPriceValue(c);
      if (v < bestVal) { bestVal = v; bestCoupon = c; }
    });
    const hasCheaperCoupon = !!bestCoupon && bestVal !== Number.MAX_SAFE_INTEGER
      && (!isFinite(effNum) || bestVal < effNum - 0.01);

    let html = '<span class="eff-price">¥ ' + formatNum(effVal) + '</span>';

    if (hasCheaperCoupon) {
      html += '<span class="coupon-price" title="本站收录优惠码的价格，以后缀页活动为准">券价 '
        + escapeHtml(String(bestCoupon.price || '').trim()) + '</span>';
    } else if (!isNA(cnyVal) && formatNum(cnyVal) !== formatNum(effVal)) {
      // 标准价对照：四舍五入后和到手价一样就不显示（避免「¥86 原价 ¥86」）
      html += '<span class="orig-price">原价 ¥ ' + formatNum(cnyVal) + '</span>';
    }

    // 原币种对照：人民币的金额上面已经印过了，只有外币才需要再列一行
    if (!isNA(origVal) && !isCny) {
      html += '<span class="orig-currency">' + escapeHtml(sign) + formatNum(origVal) + '</span>';
    }

    // 券按钮：接口有券 或 本地有长期码时都显示
    const pc = row.promocode;
    let hasPromo = false;
    if (pc && typeof pc === 'object') {
      hasPromo = !!pc[type];
    }
    if (!hasPromo && localCoupons.length) {
      hasPromo = true;
    }
    if (hasPromo) {
      html += '<button class="promo-btn" data-registrar="' + escapeHtml(row.registrar) +
        '" data-domain="' + escapeHtml(currentDomain) +
        '" data-order="' + escapeHtml(type) + '">券</button>';
    }

    return '<td class="' + cellClass + '">' + html + '</td>';
  }

  // ==================== 优惠弹窗 ====================
  function fetchPromoData(registrar, domain, order) {
    const key = registrar + '|' + domain + '|' + order;
    if (promoCache.has(key)) return promoCache.get(key);

    const url = API_BASE + '?registrar=' + encodeURIComponent(registrar) +
      '&domain=' + encodeURIComponent(domain) + '&order=' + order;

    const promise = fetchJson(url)
      .then((json) => json.data)
      .catch((err) => {
        promoCache.delete(key); // 失败时移除，便于重试
        throw err;
      });

    promoCache.set(key, promise);
    return promise;
  }

  function openPromoModal(registrar, domain, order) {
    // 标题
    const row = findRowByRegistrar(registrar);
    const registrarName = row ? (row.registrarname || registrar) : registrar;
    modalTitle.textContent = registrarName + ' .' + domain + ' ' + orderLabel(order) + '优惠';

    modalBody.innerHTML = '<div class="promo-empty">查询中…</div>';
    promoModal.style.display = 'flex';

    const localCoupons = findLocalCoupons(registrar, domain, order);

    fetchPromoData(registrar, domain, order)
      .then((data) => {
        renderPromoModal(data, localCoupons);
      })
      .catch((err) => {
        // 接口失败但本地有码时，仍展示本地码
        if (localCoupons.length) {
          renderPromoModal(null, localCoupons);
        } else {
          modalBody.innerHTML = '<div class="promo-empty">查询失败：' + escapeHtml(err.message || '网络异常') + '</div>';
        }
      });
  }

  function findRowByRegistrar(registrar) {
    if (!currentData || !currentData.price) return null;
    return currentData.price.find((r) => r.registrar === registrar) || null;
  }

  // 找出本地优惠码里匹配「平台 + 后缀 + 注册/续费」的长期码
  // 过期和占位说明的码在这里就要挡掉：券价、券弹窗、优惠码列表都走这一条路径
  function findLocalCoupons(registrar, domain, order) {
    const type = ORDER_TO_TYPE[order] || '注册';
    const tld = '.' + String(domain || '').toLowerCase().replace(/^\./, '');
    return LOCAL_COUPONS.filter((c) => {
      if (!isListableCoupon(c) || isExpiredCoupon(c)) return false;
      if (COUPON_PLATFORM_SLUGS[c.platform] !== registrar) return false;
      if (c.type !== type) return false;
      const tlds = Array.isArray(c.tlds) ? c.tlds.map((x) => '.' + String(x).toLowerCase().replace(/^\./, '')) : [];
      return tlds.indexOf(tld) !== -1;
    });
  }

  function renderPromoModal(data, localCoupons) {
    const local = mergeSameDeal(Array.isArray(localCoupons) ? localCoupons : []);
    const promos = (data && data.promos) || [];
    const apiDead = data && data.promocode === false;

    if (!promos.length && !local.length) {
      modalBody.innerHTML = '<div class="promo-empty">' +
        (apiDead ? '优惠已失效或暂无数据' : '暂无可用优惠') + '</div>';
      return;
    }

    // 把接口券和本地码归一成同一结构，再按券码合并去重
    const merged = [];
    const byCode = new Map();

    function addEntry(entry) {
      const key = entry.codes.length ? entry.codes[0].toUpperCase() : ('auto:' + merged.length);
      if (byCode.has(key)) {
        const old = byCode.get(key);
        old.api = old.api || entry.api;
        old.local = old.local || entry.local;
      } else {
        byCode.set(key, entry);
        merged.push(entry);
      }
    }

    promos.forEach((promo) => {
      const rawCode = String(promo.code || '').trim();
      const codes = rawCode ? rawCode.split(',').map((c) => c.trim()).filter(Boolean) : [];
      const entry = {
        codes: codes,
        api: {
          price: promo.price, priceCny: promo.price_cny, sign: promo.currencysign || '',
          instruction: promo.instruction || '',
          limitCount: Number(promo.limit_count) || 0,
          newUserOnly: !!promo.new_user_only
        },
        local: null
      };
      codes.forEach((c) => addEntry(Object.assign({}, entry, { codes: [c] })));
      if (!codes.length) addEntry(entry); // 自动优惠
    });

    local.forEach((c) => {
      // mergeSameDeal 已把同价多码收进 codes，弹窗里一条展示即可
      const codes = Array.isArray(c.codes) ? c.codes.slice() : [];
      addEntry({ codes: codes, api: null, local: c });
    });

    let html = '';
    if (merged.length) {
      html += '<div class="promo-group-label">可用优惠（已合并重复券码）</div>';
    }
    merged.forEach((entry) => {
      const a = entry.api;
      const l = entry.local;
      const sources = [];
      if (a) sources.push('哪煮米实时');
      if (l) sources.push('本站收录·' + (l.validity || '长期'));

      html += '<div class="promo-item">';

      // 价格行：接口价优先，本地价补充
      html += '<div class="promo-price-row">';
      if (a && !isNA(a.price)) {
        html += '券后价 ' + escapeHtml(a.sign) + formatNum(a.price);
      }
      if (a && !isNA(a.priceCny)) {
        html += '<span class="promo-price-cny">≈ ' + formatNum(a.priceCny) + ' 元</span>';
      }
      if (l && l.price) {
        html += (a ? '<span class="promo-price-sep"> / </span>' : '') + escapeHtml(l.price);
        if (l.original) {
          html += '<span class="promo-price-cny">原价 ' + escapeHtml(l.original) + '</span>';
        }
      }
      html += '</div>';

      // 券码行
      html += '<div class="promo-code-row">';
      if (entry.codes.length) {
        entry.codes.forEach((c, i) => {
          if (i > 0) html += '<span class="promo-code-or">或</span>';
          html += '<span class="promo-code-tag" data-code="' + escapeHtml(c) + '">' + escapeHtml(c) + '</span>';
        });
      } else if (entry.local && isNoCodeDeal(entry.local)) {
        html += '<span class="promo-code-tag none">无需码 · 直接降价</span>';
      } else {
        html += '<span class="promo-code-tag auto">自动优惠</span>';
      }
      html += '<span class="promo-source">' + escapeHtml(sources.join(' · ')) + '</span>';
      html += '</div>';

      // 限制说明
      let limitText = '';
      if (a) {
        if (a.newUserOnly && a.limitCount > 0) limitText = '限新用户 ' + a.limitCount + ' 次';
        else if (a.newUserOnly) limitText = '限新用户';
        else if (a.limitCount > 0) limitText = '限 ' + a.limitCount + ' 次';
      }
      if (!limitText && l && l.limit) limitText = l.limit;
      if (limitText) {
        html += '<div class="promo-limit">' + escapeHtml(limitText) + '</div>';
      }

      // 说明（去重）
      const notes = [];
      if (a && a.instruction) notes.push(a.instruction);
      if (l && l.note && notes.indexOf(l.note) === -1) notes.push(l.note);
      notes.forEach((n) => {
        html += '<div class="promo-instr">' + escapeHtml(n) + '</div>';
      });
      if (l && l.link) {
        html += '<div class="promo-instr"><a href="' + escapeHtml(l.link) +
          '" target="_blank" rel="noopener noreferrer">前往注册 ↗</a></div>';
      }

      html += '</div>';
    });

    // 原价对照（接口返回时）
    const origPrice = data && data.origprice;
    const origPriceCny = data && data.origprice_cny;
    const origSign = (data && (data.origcurrencysign || data.origcurrency)) || '';
    if (!isNA(origPrice) || !isNA(origPriceCny)) {
      html += '<div class="promo-orig">原价：';
      if (!isNA(origPrice)) {
        html += escapeHtml(origSign) + formatNum(origPrice);
      }
      if (!isNA(origPriceCny)) {
        html += '（≈ ' + formatNum(origPriceCny) + ' 元）';
      }
      html += '</div>';
    }

    modalBody.innerHTML = html;

    // 绑定复制事件
    modalBody.querySelectorAll('.promo-code-tag[data-code]').forEach((tag) => {
      tag.addEventListener('click', () => {
        copyCode(tag);
      });
    });
  }

  async function copyCode(el) {
    const text = el.dataset.code || el.textContent;
    try {
      await navigator.clipboard.writeText(text);
      showToast('已复制：' + text);
    } catch (e) {
      // 剪贴板不可用，选中文本并提示
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      showToast('请按 Ctrl+C / Cmd+C 手动复制');
    }
  }

  function closePromoModal() {
    promoModal.style.display = 'none';
  }

  // ==================== 事件绑定 ====================
  function bindEvents() {
    searchBtn.addEventListener('click', () => {
      performSearch(searchInput.value);
    });

    searchInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        performSearch(searchInput.value);
      }
    });

    // 热门后缀表：点行直接查这个后缀
    hotBody.addEventListener('click', (ev) => {
      const tr = ev.target.closest('tr[data-tld]');
      if (!tr) return;
      searchInput.value = tr.dataset.tld;
      performSearch(tr.dataset.tld);
    });

    // 返回热门
    backToHotBtn.addEventListener('click', () => {
      resultSection.style.display = 'none';
      hotSection.style.display = '';
      couponSection.style.display = ''; // 回到浏览模式，优惠码列表重新出现
      searchInput.value = '';
      setInputHint('');
      currentData = null;
      currentDomain = '';
      queryToken++; // 使进行中的请求失效
      loadingDomain = null;
      searchBtn.disabled = false;
      renderCoupons(); // 回到浏览模式：优惠码列表不再限定某个后缀，计数文案要跟着刷新
    });

    // 弹窗关闭
    modalClose.addEventListener('click', closePromoModal);
    modalOverlay.addEventListener('click', closePromoModal);
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && promoModal.style.display !== 'none') {
        closePromoModal();
      }
    });
  }

  // ==================== 优惠码筛选板块 ====================
  // 列表默认按活动价从低到高（便宜的在上），点表头「活动价」翻转方向
  let couponSortDir = 'asc';

  // 跨币种排序：$ 按 1:7.1 折算成人民币再比较，只影响顺序，不改变展示的价格
  const USD_TO_CNY = 7.1;
  function couponPriceValue(c) {
    const m = String(c.price || '').match(/([¥$])\s*([\d.]+)/);
    if (!m) return Number.MAX_SAFE_INTEGER;
    const n = parseFloat(m[2]);
    if (!isFinite(n)) return Number.MAX_SAFE_INTEGER;
    return m[1] === '$' ? n * USD_TO_CNY : n;
  }

  const couponIds = ['couponQ', 'couponTld', 'couponCountry', 'couponPlatform', 'couponType', 'couponDiscount'];

  // 中文口令判断：纯中文词组是阿里云这类厂商的口令，不能当英文码处理
  const CN_CODE_RE = /[\u3400-\u9fff]/;
  // 带括号的 code 是「新客券（登录后领取）」这类占位说明，不是能输入的码
  const PLACEHOLDER_CODE_RE = /[（(]/;

  function hasInputCode(c) {
    const code = String(c.code || '').trim();
    if (!code) return false;
    return !PLACEHOLDER_CODE_RE.test(code);
  }

  // 免码直降：官网把活动价直接标好、结算自动降价，没有可输入的口令
  function isNoCodeDeal(c) {
    return !String(c.code || '').trim();
  }

  // 能不能进列表：有可输入口令，或官网直降的免码活动
  function isListableCoupon(c) {
    return isNoCodeDeal(c) || hasInputCode(c);
  }

  // 到期自动下线：数据里写了 expires（YYYY-MM-DD），过了当天就不再展示，不用手动删
  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-'
      + String(d.getMonth() + 1).padStart(2, '0') + '-'
      + String(d.getDate()).padStart(2, '0');
  }

  function isExpiredCoupon(c) {
    return !!(c.expires && String(c.expires) < todayISO());
  }

  // 是否处于「查了某个后缀」的模式（此时热门区和完整优惠码列表收起）
  function inSearchMode() {
    return resultSection.style.display !== 'none' && !!currentDomain;
  }

  // 两板块共用的筛选结果：优惠码区与比价区都基于这份结果联动
  function getFilteredCoupons() {
    const q = $('couponQ').value.trim().toLowerCase();
    // 查价模式下没手动选后缀时，优惠码只留当前查的这个后缀，否则筛幅度会冒出别的后缀的码
    const tld = $('couponTld').value || (inSearchMode() ? '.' + currentDomain : '');
    const country = $('couponCountry').value;
    const platform = $('couponPlatform').value;
    const type = $('couponType').value;
    const min = couponDiscountValue();

    // 先合并同价多码，再筛选：这样搜任意一个码都能带出整行「A 或 B」
    return mergeSameDeal(LOCAL_COUPONS).filter((c) => {
      if (!isListableCoupon(c)) return false; // 只有占位说明、既没口令也不直降的一律不进列表
      if (isExpiredCoupon(c)) return false; // 已过截止日期的自动下线
      if (tld && (c.tlds || []).indexOf(tld) === -1) return false;
      if (country && c.country !== country) return false;
      if (platform && COUPON_PLATFORM_SLUGS[c.platform] !== platform) return false;
      if (type && c.type !== type) return false;
      if (Number(c.discount || 0) < min) return false;
      if (!q) return true;
      const haystack = [c.platform, c.country, c.type, c.code, c.price, c.original, c.limit, c.note,
        (c.codes || []).join(' '), isNoCodeDeal(c) ? '无需码' : '']
        .concat(c.tlds || []).join(' ').toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  // 同平台、同后缀、同类型、同活动价的码合并成一行：优惠码列显示「A 或 B」，各自可复制
  function mergeSameDeal(list) {
    const out = [];
    const seen = new Map();
    list.forEach((c) => {
      const code = String(c.code || '').trim();
      // 无码直降没有码可合并，原样保留
      if (!code) {
        out.push(Object.assign({}, c, { codes: [] }));
        return;
      }
      const key = [c.platform, c.type, c.price, (c.tlds || []).join(',')].join('|');
      const hit = seen.get(key);
      if (hit) {
        if (hit.codes.indexOf(code) === -1) hit.codes.push(code);
      } else {
        const item = Object.assign({}, c, { codes: [code] });
        seen.set(key, item);
        out.push(item);
      }
    });
    return out;
  }

  // 当前筛选命中的注册商 slug 集合，用于过滤比价表；无筛选时返回 null 表示不过滤
  // 规则：
  //   平台 → 直接按这家收窄（哪怕本站没收录它的码）
  //   国家 → 按注册商归属收窄（中国 = 全量国内厂商，不是只有有码的那家）
  //   类型 → 不筛表，改比价表的排序（选续费就按续费价排）
  //   幅度 → 比价表只留有「≥该幅度的码」的注册商（和后缀一起看，查了 com 就只看 .com 的码）
  // 幅度筛选是否真的收窄了比价表：命中集合为空（或被平台条件交掉）时记 false，提示文案要说实话
  let discountNarrowHit = false;

  function getActiveSlugs() {
    const country = $('couponCountry').value;
    const platform = $('couponPlatform').value;
    const min = couponDiscountValue();
    discountNarrowHit = false;

    let slugSet = null;
    if (platform) {
      slugSet = {};
      slugSet[platform] = true;
    } else if (country) {
      const set = {};
      (COUNTRY_SLUGS[country] || []).forEach((slug) => { set[slug] = true; });
      slugSet = Object.keys(set).length ? set : null;
    }

    if (min > 0) {
      const tld = inSearchMode() ? '.' + currentDomain : '';
      const type = $('couponType').value;
      const hits = {};
      LOCAL_COUPONS.forEach((c) => {
        if (!isListableCoupon(c) || isExpiredCoupon(c)) return;
        if (Number(c.discount || 0) < min) return;
        if (type && c.type !== type) return;
        if (tld && (c.tlds || []).indexOf(tld) === -1) return;
        const slug = COUPON_PLATFORM_SLUGS[c.platform];
        if (slug) hits[slug] = true;
      });
      const hitList = Object.keys(hits);
      if (slugSet) {
        // 与平台 / 国家取交集：交集为空就返回空集合，让比价表显示「没有对应优惠幅度的注册商」
        const both = {};
        Object.keys(slugSet).forEach((slug) => { if (hits[slug]) both[slug] = true; });
        slugSet = both;
      } else {
        slugSet = hits;
      }
      discountNarrowHit = hitList.length > 0 && Object.keys(slugSet).length > 0;
    }
    return slugSet;
  }

  // 优惠幅度下拉的当前阈值（百分数），只认 0 / 10 / 30 / 50
  function couponDiscountValue() {
    const el = $('couponDiscount');
    const n = Number(el && el.value ? el.value : 0);
    return isFinite(n) && n > 0 ? n : 0;
  }

  function fillCouponSelect(id, values) {
    const sel = $(id);
    values.slice().sort().forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      sel.appendChild(opt);
    });
  }

  // 平台下拉：哪煮米收录的全部注册商，按「国内 / 国外及其他」分组
  function fillPlatformSelect() {
    const sel = $('couponPlatform');
    [['国内注册商', REGISTRARS_CN], ['国外及其他', REGISTRARS_OTHER]].forEach(([label, list]) => {
      const group = document.createElement('optgroup');
      group.label = label;
      list.forEach(([slug, name]) => {
        const opt = document.createElement('option');
        opt.value = slug;
        opt.textContent = name;
        group.appendChild(opt);
      });
      sel.appendChild(group);
    });
  }

  function initCoupons() {
    if (!LOCAL_COUPONS.length) return;
    let tlds = [];
    LOCAL_COUPONS.forEach((c) => {
      if (!isListableCoupon(c) || isExpiredCoupon(c)) return; // 过期码的后缀不进下拉，免得选了是空的
      tlds = tlds.concat(c.tlds || []);
    });
    const unique = (arr) => arr.filter((v, i) => v && arr.indexOf(v) === i);
    fillCouponSelect('couponTld', unique(tlds));
    fillPlatformSelect();

    couponIds.forEach((id) => {
      const handler = () => {
        couponPage = 1; // 筛选变了，回到第一页
        renderCoupons();
        onFilterChanged(id);
      };
      $(id).addEventListener('input', handler);
      $(id).addEventListener('change', handler);
    });
    const sortBtn = $('couponSortBtn');
    if (sortBtn) {
      syncSortBtn(sortBtn);
      sortBtn.addEventListener('click', () => {
        couponSortDir = couponSortDir === 'asc' ? 'desc' : 'asc';
        couponPage = 1;
        syncSortBtn(sortBtn);
        renderCoupons();
      });
    }
    $('couponRows').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.coupon-copy');
      if (!btn) return;
      copyText(btn.dataset.code);
      btn.textContent = '已复制';
      setTimeout(() => { btn.textContent = '复制'; }, 1500);
    });
    $('couponPager').addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-page]');
      if (!btn || btn.disabled) return;
      const page = Number(btn.dataset.page);
      if (!page || page === couponPage) return;
      couponPage = page;
      renderCoupons();
      const section = $('couponSection');
      if (section && section.scrollIntoView) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    renderCoupons();
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  // 一行一条码：平台 / 后缀 / 码 / 原价 / 活动价 / 优惠 / 说明
  function createCouponRow(c) {
    const tr = document.createElement('tr');

    // 平台 + 国家 + 类型标签
    const tdPlat = document.createElement('td');
    const plat = document.createElement('div');
    plat.className = 'coupon-plat';
    plat.appendChild(document.createTextNode(c.platform));
    const cty = document.createElement('span');
    cty.className = 'cty';
    cty.textContent = c.country || '';
    plat.appendChild(cty);
    tdPlat.appendChild(plat);

    const tags = document.createElement('div');
    tags.className = 'coupon-tags';
    const typeTag = document.createElement('span');
    typeTag.className = 'coupon-type'
      + (c.type === '续费' ? ' renew' : (c.type === '转入' ? ' transfer' : ''));
    typeTag.textContent = c.type;
    tags.appendChild(typeTag);
    tdPlat.appendChild(tags);

    if (c.link) {
      const link = document.createElement('a');
      link.className = 'coupon-link';
      link.href = c.link;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '官网 ↗';
      link.style.alignSelf = 'center';
      tags.appendChild(link);
    }
    tdPlat.appendChild(tags);
    tr.appendChild(tdPlat);

    // 适用后缀（多了就收成 +N，避免把一行撑高）
    const tdTld = document.createElement('td');
    tdTld.className = 'coupon-tlds';
    const tlds = c.tlds || [];
    tdTld.textContent = tlds.length > 3
      ? tlds.slice(0, 3).join(' ') + ' +' + (tlds.length - 3)
      : tlds.join(' ');
    tdTld.title = tlds.join(' ');
    tr.appendChild(tdTld);

    // 优惠码（中文口令单独标出来；免码直降标「无需码」；同价多码用「或」串起来）
    const tdCode = document.createElement('td');
    tdCode.className = 'coupon-code-cell';
    const codes = Array.isArray(c.codes) && c.codes.length
      ? c.codes
      : (isNoCodeDeal(c) ? [] : [String(c.code || '')]);
    if (!codes.length) {
      const noneChip = document.createElement('span');
      noneChip.className = 'code-chip none';
      noneChip.textContent = '无需码';
      noneChip.title = '官网已把活动价标好，结算时自动生效，不用输入口令';
      tdCode.appendChild(noneChip);
      const autoTag = document.createElement('span');
      autoTag.className = 'code-none-tag';
      autoTag.textContent = '官网直降';
      tdCode.appendChild(autoTag);
    } else {
      const group = document.createElement('span');
      group.className = 'code-chip-group';
      codes.forEach((code, i) => {
        if (i > 0) {
          const or = document.createElement('span');
          or.className = 'code-or';
          or.textContent = '或';
          group.appendChild(or);
        }
        // 每个码单独占一行：码 + 复制按钮，避免第二个码的按钮掉到上一行码下面
        const line = document.createElement('span');
        line.className = 'code-line';
        const isCN = CN_CODE_RE.test(code);
        if (isCN) {
          const cnTag = document.createElement('span');
          cnTag.className = 'code-cn-tag';
          cnTag.textContent = '中文口令';
          cnTag.title = '原样粘贴到结算页，别翻译、别加空格';
          line.appendChild(cnTag);
        }
        const chip = document.createElement('span');
        chip.className = 'code-chip' + (isCN ? ' cn' : '');
        chip.textContent = code;
        line.appendChild(chip);
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'coupon-copy';
        copy.dataset.code = code;
        copy.textContent = '复制';
        line.appendChild(copy);
        group.appendChild(line);
      });
      tdCode.appendChild(group);
    }
    tr.appendChild(tdCode);

    // 有效期（长期 / 限时 / 月度，限时带截止日期）
    const tdValid = document.createElement('td');
    tdValid.className = 'coupon-valid';
    const validityText = c.validity || '长期';
    const vBadge = document.createElement('span');
    vBadge.className = 'valid-badge'
      + (validityText === '限时' ? ' limited' : (validityText === '月度' ? ' monthly' : ''));
    vBadge.textContent = validityText;
    tdValid.appendChild(vBadge);
    if (c.expires) {
      const until = document.createElement('span');
      until.className = 'valid-until';
      until.textContent = '至 ' + String(c.expires).slice(5).replace('-', '/');
      tdValid.appendChild(until);
    }
    tr.appendChild(tdValid);

    // 原价
    const tdOrig = document.createElement('td');
    tdOrig.className = 'coupon-orig';
    tdOrig.textContent = c.original || '—';
    tr.appendChild(tdOrig);

    // 活动价（优惠幅度并进来，省一列）
    const tdDeal = document.createElement('td');
    tdDeal.className = 'coupon-deal-cell';
    const dealPrice = document.createElement('span');
    dealPrice.className = 'coupon-deal';
    dealPrice.textContent = c.price || '—';
    tdDeal.appendChild(dealPrice);
    if (c.discount) {
      const off = document.createElement('span');
      off.className = 'coupon-off';
      off.textContent = '省 ' + c.discount + '%';
      tdDeal.appendChild(off);
    }
    tr.appendChild(tdDeal);

    // 限制 + 说明
    const tdNote = document.createElement('td');
    tdNote.className = 'coupon-note-cell';
    if (c.limit) {
      const limit = document.createElement('span');
      limit.className = 'coupon-limit';
      limit.textContent = c.limit;
      tdNote.appendChild(limit);
    }
    if (c.note) {
      const noteText = document.createElement('span');
      noteText.className = 'coupon-note-text';
      noteText.textContent = c.note;
      tdNote.appendChild(noteText);
    }
    tdNote.title = [c.limit, c.note].filter(Boolean).join(' ');
    tr.appendChild(tdNote);

    return tr;
  }

  // 表头排序按钮的箭头与提示
  function syncSortBtn(btn) {
    const asc = couponSortDir !== 'desc';
    const arrow = btn.querySelector('.sort-arrow');
    if (arrow) arrow.textContent = asc ? '↑' : '↓';
    btn.classList.toggle('desc', !asc);
    btn.title = asc ? '当前按活动价从低到高，点一下改成从高到低' : '当前按活动价从高到低，点一下改回从低到高';
  }

  function renderCoupons() {
    const dir = couponSortDir === 'desc' ? -1 : 1;
    const NO_PRICE = Number.MAX_SAFE_INTEGER;
    const list = getFilteredCoupons().slice().sort((a, b) => {
      const pa = couponPriceValue(a);
      const pb = couponPriceValue(b);
      // 解析不出价格的（比如「—」）不管升序降序都垫底
      if (pa === NO_PRICE || pb === NO_PRICE) {
        if (pa === pb) return a.platform.localeCompare(b.platform);
        return pa === NO_PRICE ? 1 : -1;
      }
      if (pa !== pb) return (pa - pb) * dir;
      // 价格一样时按平台名、类型排，保证顺序稳定
      if (a.platform !== b.platform) return a.platform.localeCompare(b.platform);
      return String(a.type).localeCompare(String(b.type));
    });

    // 分页：每页 COUPON_PAGE_SIZE 条，筛选后自动回到第一页
    const totalPages = Math.max(1, Math.ceil(list.length / COUPON_PAGE_SIZE));
    if (couponPage > totalPages) couponPage = totalPages;
    if (couponPage < 1) couponPage = 1;
    const start = (couponPage - 1) * COUPON_PAGE_SIZE;
    const pageList = list.slice(start, start + COUPON_PAGE_SIZE);

    const tbody = $('couponRows');
    tbody.textContent = '';
    pageList.forEach((c) => tbody.appendChild(createCouponRow(c)));

    const reg = list.filter((c) => c.type === '注册').length;
    const renew = list.filter((c) => c.type === '续费').length;
    const transfer = list.filter((c) => c.type === '转入').length;
    const cn = list.filter((c) => CN_CODE_RE.test(String(c.code || ''))).length;
    const noCodeCount = list.filter(isNoCodeDeal).length;
    $('couponCount').textContent = '共 ' + list.length + ' 条：注册 ' + reg + ' · 续费 ' + renew
      + (transfer ? ' · 转入 ' + transfer : '')
      + (noCodeCount ? ' · 无需码 ' + noCodeCount : '')
      + (cn ? ' · 中文口令 ' + cn : '')
      + ($('couponTld').value ? '' : (inSearchMode() ? '（仅 .' + currentDomain + '）' : ''));

    // 空态文案：单独选了某个平台时说清「没收录码，但能比价」
    const emptyEl = $('couponEmpty');
    if (list.length) {
      emptyEl.style.display = 'none';
    } else {
      const platformName = $('couponPlatform').selectedOptions[0];
      emptyEl.textContent = ($('couponPlatform').value && platformName)
        ? '本站暂未收录「' + platformName.textContent + '」的优惠码；在上方输入后缀查询，可以直接对比它的价格。'
        : '没有符合条件的优惠码，换个筛选试试。';
      emptyEl.style.display = '';
    }
    $('couponTable').style.display = list.length ? '' : 'none';
    renderCouponPager(list.length, totalPages);
  }

  // 翻页控件：上一页 / 页码 / 下一页 + 「第 x / y 页」
  function renderCouponPager(total, totalPages) {
    const pager = $('couponPager');
    if (!pager) return;
    pager.textContent = '';
    if (total <= COUPON_PAGE_SIZE) {
      pager.style.display = 'none';
      return;
    }
    pager.style.display = '';

    const info = document.createElement('span');
    info.className = 'pager-info';
    info.textContent = '第 ' + couponPage + ' / ' + totalPages + ' 页';
    pager.appendChild(info);

    const mkBtn = (label, page, opts) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.dataset.page = String(page);
      if (opts && opts.active) btn.className = 'active';
      if (opts && opts.disabled) { btn.disabled = true; btn.className = 'pager-nav'; }
      else if (!opts || !opts.active) btn.className = 'pager-nav';
      return btn;
    };

    pager.appendChild(mkBtn('上一页', couponPage - 1, { disabled: couponPage === 1 }));

    // 页码：页数不多，直接全列；超过 7 页用首尾 + 省略
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (couponPage > 3) pages.push('…');
      for (let i = Math.max(2, couponPage - 1); i <= Math.min(totalPages - 1, couponPage + 1); i++) pages.push(i);
      if (couponPage < totalPages - 2) pages.push('…');
      pages.push(totalPages);
    }
    pages.forEach((p) => {
      if (p === '…') {
        const gap = document.createElement('span');
        gap.className = 'pager-gap';
        gap.textContent = '…';
        pager.appendChild(gap);
        return;
      }
      pager.appendChild(mkBtn(String(p), p, { active: p === couponPage }));
    });

    pager.appendChild(mkBtn('下一页', couponPage + 1, { disabled: couponPage === totalPages }));
  }

  // 筛选变化后同步比价区：后缀变了就重新查价，其余情况重新过滤比价表
  // 查价模式下优惠码大表一直是收起的，具体码点价格旁的「券」看弹窗
  function onFilterChanged(id) {
    if (id === 'couponTld') {
      const tld = $('couponTld').value.replace(/^\./, '').trim();
      if (tld) {
        searchInput.value = tld;
        performSearch(tld);
      } else {
        // 清空后缀：回到热门
        currentData = null;
        currentDomain = '';
        queryToken++;
        loadingDomain = null;
        resultSection.style.display = 'none';
        hotSection.style.display = '';
        couponSection.style.display = '';
        searchInput.value = '';
        searchBtn.disabled = false;
        renderCoupons();
      }
      return;
    }
    // 其余筛选：比价表有数据时按平台集合实时过滤
    if (currentData) {
      renderResultTable();
    }
  }

  // 联动提示：告诉用户比价表已被筛选条件收窄（shown = 实际留下的行数）
  function updateLinkHint(slugs, shown) {
    let hint = $('linkHint');
    if (!hint) {
      hint = document.createElement('div');
      hint.id = 'linkHint';
      hint.className = 'link-hint';
      const anchor = $('resultTitle');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(hint, anchor.nextSibling);
    }
    if (!hint) return;
    const min = couponDiscountValue();
    const typeLabel = $('couponType').value;
    if (min > 0) {
      // 没有对应幅度的注册商时，表格本身会显示空态文案，这里不再多嘴
      if (!slugs || !discountNarrowHit) {
        hint.style.display = 'none';
        return;
      }
      hint.textContent = '优惠幅度 ≥' + min + '%' + (typeLabel ? '（' + typeLabel + '）' : '')
        + '：比价表只保留有对应优惠码的 ' + shown + ' 家注册商，点价格旁的「券」看具体码（幅度改回「不限幅度」看全部）。';
      hint.style.display = 'block';
      return;
    }
    if (slugs) {
      hint.textContent = '已按筛选条件收窄，仅显示 ' + shown + ' 个注册商（筛选改回默认可看全部）。';
      hint.style.display = 'block';
    } else {
      hint.style.display = 'none';
    }
  }

  // ==================== 初始化 ====================
  bindEvents();
  initCoupons();
  loadHotTlds();
})();
