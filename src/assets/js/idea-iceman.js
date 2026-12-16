/**
 * idea-iceman.js — «Конкурсная самопрезентация „Преподаватель года — 2025“»
 * Считает актуальный стаж из реальных дат и мягко обновляет счётчики.
 * Молча выходит, если блока нет на странице.
 */
(function () {
  'use strict';

  var root = document.querySelector('[data-iceman-root]');
  if (!root) return;

  var counters = root.querySelectorAll('[data-iceman-counter]');
  if (!counters.length) return;

  function getCareerYears(now) {
    // Первый рабочий опыт: электрик в КФХ «Елена», 1998 год.
    var startYear = 1998;
    var years = now.getFullYear() - startYear;
    return years > 0 ? years : 0;
  }

  function getSitYears(now) {
    // Преподаватель в ГБПОУ РО «СИТ» с 03.02.2017.
    var startYear = 2017;
    var startMonth = 1; // February (0-based)
    var startDay = 3;
    var years = now.getFullYear() - startYear;
    var beforeAnniversary =
      now.getMonth() < startMonth ||
      (now.getMonth() === startMonth && now.getDate() < startDay);
    if (beforeAnniversary) years -= 1;
    return years > 0 ? years : 0;
  }

  function getTargetValue(counter, now) {
    var kind = counter.getAttribute('data-iceman-counter');
    if (kind === 'career') return getCareerYears(now);
    if (kind === 'sit') return getSitYears(now);

    var raw = counter.getAttribute('data-iceman-start');
    var parsed = parseInt(raw, 10);
    return isFinite(parsed) ? parsed : NaN;
  }

  function setValue(counter, value) {
    counter.textContent = String(value);
  }

  function animateValue(counter, target) {
    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || target <= 0) {
      setValue(counter, target);
      return;
    }

    var start = 0;
    var duration = 900;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease-out: быстро в начале, спокойно в конце.
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(start + (target - start) * eased);
      setValue(counter, current);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setValue(counter, target);
      }
    }

    window.requestAnimationFrame(step);
  }

  function runCounters() {
    var now = new Date();

    counters.forEach(function (counter) {
      var target = getTargetValue(counter, now);
      if (!isFinite(target)) return;

      var current = parseInt(counter.textContent, 10);
      if (current === target) return;

      animateValue(counter, target);
    });
  }

  function init() {
    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Если анимации отключены или IntersectionObserver недоступен — просто обновляем.
    if (reduceMotion || !('IntersectionObserver' in window)) {
      runCounters();
      return;
    }

    var hasRun = false;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !hasRun) {
          hasRun = true;
          runCounters();
          observer.disconnect();
        }
      });
    }, { threshold: 0.2 });

    observer.observe(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
