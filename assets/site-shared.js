(function () {
  'use strict';

  /* ===================================================================
   * 全站公共配置 —— 以后改统计、页尾，只改这个文件
   * 所有页面只在 <head> 里引一次 site-shared.js，页首页尾由这里渲染
   * =================================================================== */
  var CONFIG = {
    /* 1. Microsoft Clarity：访问统计与行为分析 */
    clarity: {
      enabled: true,
      projectId: 'zncb6x9nzd',
      excludePaths: []          // 不想统计的页面写这里，例如 ['/privacy/']
    },

    /* 2. 页尾：所有页面共用，改这里就会同步到全站 */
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

  /* Clarity：先建队列，再异步加载官方脚本 */
  if (CONFIG.clarity.enabled && /^[a-z0-9]+$/i.test(CONFIG.clarity.projectId) && !isExcluded(CONFIG.clarity)) {
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    appendScript({
      async: '',
      src: 'https://www.clarity.ms/tag/' + encodeURIComponent(CONFIG.clarity.projectId) + '?ref=bwt'
    });

    /* 工具站的输入框、结果区里全是用户粘贴的 JSON/JWT/密码，
       整块标记为脱敏，避免内容进入会话回放 */
    var maskSelector = 'input, textarea, select, pre, code, output, .output, .result';
    function maskSensitive() {
      var nodes = document.querySelectorAll(maskSelector);
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].setAttribute('data-clarity-mask', 'true');
      }
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', maskSensitive);
    } else {
      maskSensitive();
    }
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
