    (function () {
      'use strict';
      var input = document.getElementById('toolSearch');
      var meta = document.getElementById('searchMeta');
      var clear = document.getElementById('clearSearch');
      var empty = document.getElementById('emptyState');
      var groups = Array.prototype.slice.call(document.querySelectorAll('.group'));
      var tabs = Array.prototype.slice.call(document.querySelectorAll('.cat-tab'));
      var total = document.querySelectorAll('.tool-card').length;
      var currentCat = 'all';

      function apply() {
        var q = input.value.trim().toLowerCase();
        var matched = 0;

        groups.forEach(function (group) {
          var visible = 0;
          var catMatch = currentCat === 'all' || group.getAttribute('data-group') === currentCat;
          // 搜索时临时展开被折叠的卡片，清空后恢复
          group.classList[q ? 'add' : 'remove']('searching');
          Array.prototype.forEach.call(group.querySelectorAll('.tool-card'), function (card) {
            var text = (card.getAttribute('data-search') || '').toLowerCase();
            var hit = catMatch && (!q || text.indexOf(q) !== -1);
            card.style.display = hit ? '' : 'none';
            if (hit) {
              visible++;
              matched++;
            }
          });
          group.style.display = visible ? '' : 'none';
          var count = group.querySelector('.group-title span');
          if (count) count.textContent = visible;
        });

        tabs.forEach(function (tab) {
          var on = tab.getAttribute('data-cat') === currentCat;
          tab.classList.toggle('is-active', on);
          tab.setAttribute('aria-pressed', on ? 'true' : 'false');
        });

        if (q) {
          meta.textContent = '找到 ' + matched + ' 个匹配的工具';
        } else if (currentCat === 'all') {
          meta.textContent = '共 ' + total + ' 个工具，按分类整理';
        } else {
          meta.textContent = currentCat + ' · 共 ' + matched + ' 个工具';
        }
        clear.hidden = !q;
        empty.hidden = !(q && matched === 0);
      }

      // 分类切换：只显示所选分类
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          currentCat = tab.getAttribute('data-cat');
          apply();
        });
      });

      // 分类内折叠：点「展开其余 N 个工具」切换
      Array.prototype.forEach.call(document.querySelectorAll('.group-more'), function (btn) {
        btn.addEventListener('click', function () {
          var group = btn.closest('.group');
          var expanded = group.classList.toggle('expanded');
          btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          btn.textContent = expanded ? '收起' : '展开其余 ' + btn.getAttribute('data-more') + ' 个工具';
        });
      });

      input.addEventListener('input', apply);
      input.addEventListener('search', apply);
      clear.addEventListener('click', function () {
        input.value = '';
        apply();
        input.focus();
      });
      apply();
    })();
