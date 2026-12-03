(function () {
  'use strict';

  /* ===================================================================
   * 全站公共配置 —— 以后改统计、页尾，只改这个文件
   * 所有页面只在 <head> 里引一次 site-shared.js，页首页尾由这里渲染
   * =================================================================== */
  var CONFIG = {
    /* 1. Google Tag Manager：统计用 */
    gtm: {
      enabled: true,
      containerId: 'GTM-K5JHB57W',
      excludePaths: []
    },

    /* 2. Google Analytics 4（gtag.js 直连）
     *    如果 GA4 已经通过上面的 GTM 部署，这里请保持 enabled: false，
     *    否则会重复统计。要用就把 measurementId 填成 G-XXXXXXXXXX 并开启。 */
    analytics: {
      enabled: false,
      measurementId: ''
    },

    /* 3. 页尾：所有页面共用，改这里就会同步到全站 */
    footer: {
      main: '工具由 <a href="https://xiaoxing365.com/">小兴365</a> 维护 · <a href="/">回首页</a>',
      links: '<a href="/about/">关于</a> · <a href="/privacy/">隐私政策</a> · <a href="/contact/">联系</a>'
    }
  };

  /* ---------------------- 以下为渲染逻辑，一般不用改 ---------------------- */

  function normalizePath(p) {
    p = p.replace(/\/+$/, '');
    return p || '/';
  }

  function isExcluded(cfg) {
    if (!cfg.excludePaths || !cfg.excludePaths.length) return false;
    var current = normalizePath(window.location.pathname);
    for (var i = 0; i < cfg.excludePaths.length; i++) {
      if (normalizePath(cfg.excludePaths[i]) === current) return true;
    }
    return false;
  }

  function appendScript(attrs, code) {
    var s = document.createElement('script');
    Object.keys(attrs).forEach(function (key) { s.setAttribute(key, attrs[key]); });
    if (code) s.textContent = code;
    document.head.appendChild(s);
    return s;
  }

  /* GTM：gtm.start 必须在 gtm.js 加载前写入 dataLayer */
  if (CONFIG.gtm.enabled && /^GTM-[A-Z0-9]+$/.test(CONFIG.gtm.containerId) && !isExcluded(CONFIG.gtm)) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    appendScript({
      async: '',
      src: 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CONFIG.gtm.containerId)
    });
  }

  /* GA4 gtag.js */
  if (CONFIG.analytics.enabled && /^G-[A-Z0-9]+$/.test(CONFIG.analytics.measurementId)) {
    var gaId = CONFIG.analytics.measurementId;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
    appendScript({
      async: '',
      src: 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId)
    });
  }

  /* 页尾 */
  function footerHtml(variant) {
    var f = CONFIG.footer;
    if (variant === 'home') {
      return '<div>博客在 <a href="https://xiaoxing365.com/">xiaoxing365.com</a>，写点建站和折腾的记录。</div>' +
        '<div>有问题发邮件：<a href="mailto:mcxiaoxing365@163.com">mcxiaoxing365@163.com</a></div>' +
        '<div class="footer-links">' + f.links + '</div>' +
        '<a class="btn" href="https://xiaoxing365.com/">去博客看看</a>';
    }
    return '<div>' + f.main + '</div>' +
      '<div class="footer-links">' + f.links + '</div>';
  }

  function renderFooter() {
    var holders = document.querySelectorAll('[data-site-footer]');
    for (var i = 0; i < holders.length; i++) {
      holders[i].innerHTML = footerHtml(holders[i].getAttribute('data-site-footer'));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderFooter);
  } else {
    renderFooter();
  }
})();
