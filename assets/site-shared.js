(function () {
  'use strict';

  /* ===================================================================
   * 全站公共配置 —— 以后改广告、统计、页尾，只改这个文件
   * 所有页面只在 <head> 里引一次 site-shared.js，页首页尾由这里渲染
   * =================================================================== */
  var CONFIG = {
    /* 1. Google AdSense：目前已在用 */
    adsense: {
      enabled: true,
      client: 'ca-pub-8492689719510253',
      excludePaths: []          // 不想投放的页面写这里，例如 ['/404.html']
    },

    /* 2. Google Tag Manager：目前已在用，GA4 一般也是从这里部署 */
    gtm: {
      enabled: true,
      containerId: 'GTM-K5JHB57W',
      excludePaths: []
    },

    /* 3. Google Analytics 4（gtag.js 直连）
     *    如果 GA4 已经通过上面的 GTM 部署，这里请保持 enabled: false，
     *    否则会重复统计。要用就把 measurementId 填成 G-XXXXXXXXXX 并开启。 */
    analytics: {
      enabled: false,
      measurementId: ''
    },

    /* 4. Adsterra：目前没加。把后台给的整段代码粘到 snippet 里，
     *    再把 enabled 改成 true 即可。
     *    Social Bar 必须直接注入顶层页面，塞进 iframe 会加载不出来，
     *    所以 social 模式只负责注入代码 + 在下方显示一条 Ads 提示。 */
    adsterra: {
      enabled: false,
      format: 'social',         // 'social' 或 'raw'
      snippet: '',
      social: {
        label: 'Ads · 广告',    // 广告下方的提示文字
        top: 176,               // 提示条距顶部像素，按 Social Bar 卡片数调整
        right: 16,
        width: 360,
        showNotice: true        // 不想显示提示就改成 false
      },
      target: 'body'            // 仅 raw 模式使用：'body' 或 'head'
    },

    /* 5. 页尾：所有页面共用，改这里就会同步到全站 */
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

  /* AdSense */
  if (CONFIG.adsense.enabled && CONFIG.adsense.client && !isExcluded(CONFIG.adsense)) {
    appendScript({
      async: '',
      crossorigin: 'anonymous',
      src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' +
           encodeURIComponent(CONFIG.adsense.client)
    });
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

  /* Adsterra：把 snippet 里的节点和脚本原样注入，脚本会重建以保证执行。
     Social Bar 必须运行在顶层文档，所以这里不再用 iframe 包裹。 */
  function injectAdsterraSnippet(snippet, parent) {
    var box = document.createElement('div');
    box.innerHTML = snippet;
    while (box.firstChild) {
      var node = box.firstChild;
      box.removeChild(node);
      if (node.nodeType === 1 && node.nodeName === 'SCRIPT') {
        var fresh = document.createElement('script');
        for (var i = 0; i < node.attributes.length; i++) {
          fresh.setAttribute(node.attributes[i].name, node.attributes[i].value);
        }
        fresh.textContent = node.textContent;
        parent.appendChild(fresh);
      } else {
        parent.appendChild(node);
      }
    }
  }

  /* 仿照参考站，在 Social Bar 下方放一条固定的 Ads 提示 */
  function showSocialNotice(cfg) {
    if (cfg.showNotice === false) return;
    var notice = document.createElement('div');
    notice.className = 'site-ad-social-notice';
    notice.textContent = cfg.label || 'Ads · 广告';
    notice.style.top = (typeof cfg.top === 'number' ? cfg.top : 176) + 'px';
    notice.style.right = (typeof cfg.right === 'number' ? cfg.right : 16) + 'px';
    notice.style.width = (typeof cfg.width === 'number' ? cfg.width : 360) + 'px';
    (document.body || document.documentElement).appendChild(notice);
  }

  if (CONFIG.adsterra.enabled && CONFIG.adsterra.snippet) {
    var adParent = CONFIG.adsterra.format === 'raw' && CONFIG.adsterra.target === 'head'
      ? document.head
      : (document.body || document.head);
    injectAdsterraSnippet(CONFIG.adsterra.snippet, adParent);
    if (CONFIG.adsterra.format !== 'raw') showSocialNotice(CONFIG.adsterra.social || {});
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
