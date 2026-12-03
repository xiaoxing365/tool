(function () {
  'use strict';

  /* ===================================================================
   * 全站公共配置 —— 以后改页尾，只改这个文件
   * 所有页面只在 <head> 里引一次 site-shared.js，页首页尾由这里渲染
   * =================================================================== */
  var CONFIG = {
    footer: {
      main: '工具由 <a href="https://xiaoxing365.com/">小兴365</a> 维护 · <a href="/">回首页</a>',
      links: '<a href="/about/">关于</a> · <a href="/privacy/">隐私政策</a> · <a href="/contact/">联系</a>'
    }
  };

  /* ---------------------- 以下为渲染逻辑，一般不用改 ---------------------- */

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
