    (function () {
      'use strict';
      var input = document.getElementById('toolSearch');
      var meta = document.getElementById('searchMeta');
      var clear = document.getElementById('clearSearch');
      var empty = document.getElementById('emptyState');
      var groups = Array.prototype.slice.call(document.querySelectorAll('.group'));
      var total = document.querySelectorAll('.tool-card').length;

      function apply() {
        var q = input.value.trim().toLowerCase();
        var matched = 0;

        groups.forEach(function (group) {
          var visible = 0;
          Array.prototype.forEach.call(group.querySelectorAll('.tool-card'), function (card) {
            var text = (card.getAttribute('data-search') || '').toLowerCase();
            var hit = !q || text.indexOf(q) !== -1;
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

        meta.textContent = q
          ? '找到 ' + matched + ' 个匹配的工具'
          : '共 ' + total + ' 个工具，按分类整理';
        clear.hidden = !q;
        empty.hidden = !(q && matched === 0);
      }

      input.addEventListener('input', apply);
      input.addEventListener('search', apply);
      clear.addEventListener('click', function () {
        input.value = '';
        apply();
        input.focus();
      });
      apply();
    })();
