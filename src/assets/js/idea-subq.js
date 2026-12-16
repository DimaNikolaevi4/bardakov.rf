/* ============================================================
 * idea-subq.js — счётчики стажа блока «Один провод»
 * Элементы с data-subq-since="1998" / "2017-02-03" получают
 * актуальное число лет с русским склонением. Если элементов
 * нет — молча выходит.
 * ============================================================ */
(function () {
  'use strict';

  var SELECTOR = '[data-subq-since]';

  function pluralRu(n, forms) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
    return forms[2];
  }

  function fullYears(since, now) {
    if (/^\d{4}$/.test(since)) {
      return now.getFullYear() - Number(since);
    }
    var parts = since.split('-');
    if (parts.length !== 3) return null;
    var then = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(then.getTime())) return null;
    var years = now.getFullYear() - then.getFullYear();
    var anniversaryPassed =
      now.getMonth() > then.getMonth() ||
      (now.getMonth() === then.getMonth() && now.getDate() >= then.getDate());
    if (!anniversaryPassed) years -= 1;
    return years < 0 ? null : years;
  }

  function init() {
    var nodes = document.querySelectorAll(SELECTOR);
    if (!nodes.length) return;

    var now = new Date();
    Array.prototype.forEach.call(nodes, function (node) {
      var since = node.getAttribute('data-subq-since');
      if (!since) return;
      var years = fullYears(since, now);
      if (years === null) return;
      var units = (node.getAttribute('data-subq-units') || 'год,года,лет').split(',');
      var valNode = node.querySelector('.idea-subq__stat-val');
      var unitNode = node.querySelector('.idea-subq__stat-unit');
      if (valNode && unitNode) {
        // Раздельная разметка «число + единица»: обновляем узлы по отдельности,
        // не затирая вложенную разметку.
        valNode.textContent = String(years);
        unitNode.textContent = pluralRu(years, units);
      } else {
        node.textContent = years + ' ' + pluralRu(years, units);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
