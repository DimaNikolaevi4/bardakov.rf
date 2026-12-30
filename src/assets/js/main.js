/* ============================================================
 * main.js — Основные интерактивы сайта bardakov.rf
 * Источник: design-reference/index.html (строки 284-339) + cit-calck main.js
 * Создано: 2026-10-10 (Этап E интеграции)
 *
 * Функции:
 * 1. Sticky header: тень при скролле
 * 2. Reveal animations через IntersectionObserver
 * 3. Card glow effect (mousemove → radial-gradient)
 * 4. Scroll-to-top кнопка
 * 5. Подсветка активного пункта меню
 *
 * NOTE: Offcanvas и Search-modal вынесены в отдельные файлы
 *       (offcanvas-nav.js, search-modal.js)
 * ============================================================ */

(function () {
  "use strict";

  // 1. Тень шапки при скролле
  function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 6);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // 2. Плавное появление карточек (reveal)
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }

  // 3. Эффект фонарика на карточках
  function initCardGlow() {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  // 4. Scroll-to-top
  function initScrollTop() {
    const btn = document.getElementById('scrollTop');
    if (!btn) return;
    const onScroll = () => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const threshold = Math.min(400, maxScroll / 2);
      btn.classList.toggle('is-visible', window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 5. Подсветка активного пункта меню (включая подменю 2-3 уровня)
  function initActiveNav() {
    const currentPath = window.location.pathname;
    // aria-current="page" ставим только на точное совпадение с текущей страницей;
    // разделы-предки (например, «Обучение» на странице «КИП») только подсвечиваем
    // классом is-active, иначе в меню оказывалось бы несколько aria-current="page".
    document.querySelectorAll('.main-nav-link').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href === '/') return;
      const item = link.closest('.main-nav-item');
      if (currentPath === href) {
        link.setAttribute('aria-current', 'page');
        if (item) {
          item.classList.add('is-active');
          item.classList.add('is-current');
        }
      } else if (currentPath.startsWith(href)) {
        if (item) item.classList.add('is-active');
      }
    });
    document.querySelectorAll('.main-nav-sublink').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href === '/') return;
      const item = link.closest('.main-nav-dropdown-item');
      if (currentPath === href) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('is-active');
        if (item) {
          item.classList.add('is-active');
          item.classList.add('is-current');
        }
      } else if (currentPath.startsWith(href)) {
        link.classList.add('is-active');
        if (item) item.classList.add('is-active');
      }
    });
    document.querySelectorAll('.main-nav-item').forEach((item) => {
      if (item.querySelector('.main-nav-sublink.is-active, .main-nav-sublink[aria-current="page"]')) {
        item.classList.add('is-active');
      }
    });
  }

  // 5.1. Многоуровневое десктоп-меню (3 уровня, 30.12.2026)
  // Разметка в header.njk (.main-nav-list → .main-nav-dropdown → .main-nav-submenu).
  // Без JS меню работает на CSS :hover/:focus-within; с JS .has-js на <html>
  // переключает видимость на .is-open и управляет aria-expanded / фокусом.
  function initMultiLevelNav() {
    const nav = document.querySelector('.main-nav');
    if (!nav) return;

    document.documentElement.classList.add('has-js');

    const topItems = Array.prototype.slice.call(
      nav.querySelectorAll('.main-nav-list > .main-nav-item'),
    );
    const pointerFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function directChild(parent, selector) {
      for (let i = 0; i < parent.children.length; i += 1) {
        const child = parent.children[i];
        if (child.matches && child.matches(selector)) return child;
      }
      return null;
    }

    function getRow(li) {
      return directChild(li, '.main-nav-row');
    }

    function getMenu(li) {
      return directChild(li, '.main-nav-dropdown, .main-nav-submenu');
    }

    function getToggle(li) {
      const row = getRow(li);
      return row ? row.querySelector('.main-nav-toggle') : null;
    }

    function clearFlyoutOffset(li) {
      li.classList.remove('is-flipped');
      const menu = getMenu(li);
      if (menu && menu.classList.contains('main-nav-submenu')) menu.style.marginTop = '';
    }

    // Боковая панель 3-го уровня: удерживаем её в пределах экрана —
    // при нехватке места справа разворачиваем влево, по высоте сдвигаем вверх.
    function positionFlyout(li) {
      if (!li.classList.contains('main-nav-dropdown-item')) return;
      const menu = getMenu(li);
      if (!menu || !menu.classList.contains('main-nav-submenu')) return;
      li.classList.remove('is-flipped');
      menu.style.marginTop = '';
      const pad = 8;
      let rect = menu.getBoundingClientRect();
      if (rect.right > window.innerWidth - pad) {
        li.classList.add('is-flipped');
        rect = menu.getBoundingClientRect();
      }
      let dy = 0;
      if (rect.bottom > window.innerHeight - pad) {
        dy = Math.min(rect.bottom - (window.innerHeight - pad), Math.max(0, rect.top - pad));
      } else if (rect.top < pad) {
        dy = rect.top - pad;
      }
      if (dy) menu.style.marginTop = -dy + 'px';
    }

    function setOpen(li, open) {
      if (!li || !li.classList.contains('has-children')) return;
      const isOpen = li.classList.contains('is-open');
      if (open) {
        // Закрываем соседей на том же уровне (другие разделы / подразделы)
        const parentList = li.parentElement;
        if (parentList) {
          Array.prototype.forEach.call(parentList.children, (sib) => {
            if (sib !== li && sib.classList && sib.classList.contains('is-open')) {
              setOpen(sib, false);
            }
          });
        }
      }
      if (isOpen === open) return;
      li.classList.toggle('is-open', open);
      if (!open) {
        li._focusOpened = false;
        clearFlyoutOffset(li);
      }
      const toggle = getToggle(li);
      if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) positionFlyout(li);
      if (!open) {
        // Вложенные подсписки закрываются вместе с родительским
        Array.prototype.forEach.call(
          li.querySelectorAll('.main-nav-dropdown-item.is-open'),
          (sub) => setOpen(sub, false),
        );
      }
    }

    function closeAll() {
      Array.prototype.forEach.call(
        nav.querySelectorAll('.has-children.is-open'),
        (li) => setOpen(li, false),
      );
    }

    function isVisibleInMenu(el, topItem) {
      let menu = el.closest('.main-nav-dropdown, .main-nav-submenu');
      while (menu && topItem.contains(menu)) {
        const owner = menu.parentElement;
        if (!owner || !owner.classList.contains('is-open')) return false;
        menu = owner.parentElement
          ? owner.parentElement.closest('.main-nav-dropdown, .main-nav-submenu')
          : null;
      }
      return true;
    }

    function getVisibleItems(topItem) {
      return Array.prototype.slice
        .call(topItem.querySelectorAll('a.main-nav-sublink, button.main-nav-toggle--sub'))
        .filter((el) => isVisibleInMenu(el, topItem));
    }

    function focusSiblingTop(current, dir) {
      const index = topItems.indexOf(current);
      if (index === -1 || !topItems.length) return;
      const next = (index + dir + topItems.length) % topItems.length;
      const link = topItems[next].querySelector('.main-nav-link');
      if (link) link.focus();
    }

    // Флаг «фокус пришёл от мыши»: чтобы клик по кнопке-стрелке не открывал
    // и тут же не закрывал меню (focusin + click).
    let pointerDown = false;
    // Флаг для программного возврата фокуса на стрелку после закрытия
    // (Escape / ArrowLeft): focusin не должен заново раскрывать меню.
    let suppressFocusOpen = false;
    // Последнее действие пользователя: клавиатура или мышь. Нужно, чтобы
    // после клика мышью меню закрывалось при уводе курсора (фокус на кнопке
    // не должен его «придерживать»), а при работе с клавиатуры — оставалось.
    let keyboardNav = false;
    document.addEventListener('keydown', () => { keyboardNav = true; }, true);
    document.addEventListener('mousedown', () => { keyboardNav = false; }, true);
    document.addEventListener('mousemove', () => { keyboardNav = false; }, { capture: true, passive: true });
    function focusWithoutOpening(el) {
      if (!el) return;
      suppressFocusOpen = true;
      el.focus();
      suppressFocusOpen = false;
    }
    nav.addEventListener(
      'mousedown',
      () => {
        pointerDown = true;
        setTimeout(() => { pointerDown = false; }, 0);
      },
      true,
    );

    // Клик по стрелке — открыть/закрыть; по ссылке — закрыть меню перед переходом
    nav.addEventListener('click', (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      const toggle = target.closest('.main-nav-toggle');
      if (toggle && nav.contains(toggle)) {
        const li = toggle.closest('.has-children');
        if (!li) return;
        e.preventDefault();
        // Меню уже раскрылось при получении фокуса на кнопке (Tab):
        // первое нажатие Enter/Space подтверждает открытие, а не закрывает его.
        if (e.detail === 0 && li._focusOpened && li.classList.contains('is-open')) {
          li._focusOpened = false;
          return;
        }
        li._focusOpened = false;
        setOpen(li, !li.classList.contains('is-open'));
        return;
      }
      const link = target.closest('a');
      if (link && nav.contains(link)) closeAll();
    });

    // Клик вне меню — закрыть всё
    document.addEventListener('click', (e) => {
      if (!e.target || !e.target.closest || !e.target.closest('.main-nav')) closeAll();
    });

    // Фокус с клавиатуры: меню раскрывается, когда фокус встал на кнопку-стрелку
    // или уже находится внутри самого меню (Tab / стрелки). Просто фокус на
    // ссылке раздела меню не раскрывает — иначе оно открывалось бы при каждом Tab.
    nav.addEventListener('focusin', (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      if (pointerDown || suppressFocusOpen) return;
      const chain = [];
      let node = target.closest('.has-children');
      while (node && nav.contains(node)) {
        const toggle = getToggle(node);
        const menu = getMenu(node);
        if (target === toggle || (menu && menu.contains(target))) {
          chain.unshift(node);
        }
        node = node.parentElement
          ? node.parentElement.closest('.has-children')
          : null;
      }
      chain.forEach((item) => {
        const wasOpen = item.classList.contains('is-open');
        setOpen(item, true);
        if (!wasOpen && target === getToggle(item)) item._focusOpened = true;
      });
    });

    // Уход фокуса: закрываем то, что фокус больше не содержит
    nav.addEventListener('focusout', (e) => {
      const related = e.relatedTarget;
      if (related && nav.contains(related)) {
        Array.prototype.forEach.call(
          nav.querySelectorAll('.has-children.is-open'),
          (li) => {
            if (!li.contains(related)) setOpen(li, false);
          },
        );
        return;
      }
      closeAll();
    });

    // Клавиатура: Escape, стрелки, Home/End
    nav.addEventListener('keydown', (e) => {
      const target = e.target;
      if (!target || !target.closest || !nav.contains(target)) return;
      const key = e.key;

      if (key === 'Escape') {
        const nestedOpen = target.closest('.main-nav-dropdown-item.is-open');
        if (nestedOpen) {
          e.preventDefault();
          e.stopPropagation();
          const nestedToggle = getToggle(nestedOpen);
          setOpen(nestedOpen, false);
          focusWithoutOpening(nestedToggle);
          return;
        }
        const topOpen = target.closest('.main-nav-item.is-open');
        if (topOpen) {
          e.preventDefault();
          e.stopPropagation();
          const topToggle = getToggle(topOpen);
          setOpen(topOpen, false);
          focusWithoutOpening(topToggle);
        }
        return;
      }

      const topItem = target.closest('.main-nav-item');
      const row = target.closest('.main-nav-row');
      const isTopRow = !!(row && row.parentElement && row.parentElement.classList.contains('main-nav-item'));
      const menu = target.closest('.main-nav-dropdown, .main-nav-submenu');

      if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (isTopRow && topItem) {
          if (!topItem.classList.contains('has-children')) return;
          e.preventDefault();
          setOpen(topItem, true);
          const items = getVisibleItems(topItem);
          if (!items.length) return;
          (key === 'ArrowDown' ? items[0] : items[items.length - 1]).focus();
          return;
        }
        if (menu && topItem) {
          const list = getVisibleItems(topItem);
          const index = list.indexOf(target);
          if (index === -1) return;
          const next = key === 'ArrowDown' ? index + 1 : index - 1;
          if (next < 0 || next >= list.length) return;
          e.preventDefault();
          list[next].focus();
        }
        return;
      }

      if (key === 'Home' || key === 'End') {
        if (menu && topItem) {
          const list = getVisibleItems(topItem);
          if (!list.length) return;
          e.preventDefault();
          (key === 'Home' ? list[0] : list[list.length - 1]).focus();
        }
        return;
      }

      if (key === 'ArrowRight') {
        if (isTopRow && topItem) {
          e.preventDefault();
          focusSiblingTop(topItem, 1);
          return;
        }
        if (target.classList.contains('main-nav-toggle--sub')) {
          const li = target.closest('.main-nav-dropdown-item.has-children');
          if (!li) return;
          e.preventDefault();
          setOpen(li, true);
          const submenu = getMenu(li);
          const first = submenu ? submenu.querySelector('a.main-nav-sublink') : null;
          if (first) first.focus();
        }
        return;
      }

      if (key === 'ArrowLeft') {
        const submenu = target.closest('.main-nav-submenu');
        if (submenu) {
          e.preventDefault();
          const parentLi = submenu.parentElement;
          const parentToggle = getToggle(parentLi);
          setOpen(parentLi, false);
          focusWithoutOpening(parentToggle);
          return;
        }
        if (isTopRow && topItem) {
          e.preventDefault();
          focusSiblingTop(topItem, -1);
          return;
        }
        if (target.classList.contains('main-nav-toggle--sub')) {
          const li = target.closest('.main-nav-dropdown-item.has-children');
          const link = li ? getRow(li) && getRow(li).querySelector('a.main-nav-sublink') : null;
          if (link) {
            e.preventDefault();
            link.focus();
          }
        }
      }
    });

    // Наведение (только устройства с мышью): верхний уровень — 60 мс,
    // вложенный — 110 мс; закрытие с задержкой 180 мс, чтобы успеть перевести
    // курсор. Если пользователь работает клавиатурой, а фокус остался внутри
    // пункта, увод мыши меню не закрывает.
    if (pointerFine) {
      topItems.forEach((li) => {
        if (!li.classList.contains('has-children')) return;
        let openTimer = null;
        let closeTimer = null;
        li.addEventListener('mouseenter', () => {
          clearTimeout(closeTimer);
          openTimer = setTimeout(() => setOpen(li, true), 60);
        });
        li.addEventListener('mouseleave', () => {
          clearTimeout(openTimer);
          closeTimer = setTimeout(() => {
            if (keyboardNav && li.contains(document.activeElement)) return;
            setOpen(li, false);
          }, 180);
        });
      });

      Array.prototype.forEach.call(
        nav.querySelectorAll('.main-nav-dropdown-item.has-children'),
        (li) => {
          let openTimer = null;
          let closeTimer = null;
          li.addEventListener('mouseenter', () => {
            clearTimeout(closeTimer);
            openTimer = setTimeout(() => setOpen(li, true), 110);
          });
          li.addEventListener('mouseleave', () => {
            clearTimeout(openTimer);
            closeTimer = setTimeout(() => {
              if (keyboardNav && li.contains(document.activeElement)) return;
              setOpen(li, false);
            }, 180);
          });
        },
      );
    }

    // При переходе на мобильную ширину десктоп-меню скрывается — сбрасываем состояние
    const mobileMq = window.matchMedia('(max-width: 991px)');
    const onMobileChange = () => {
      if (mobileMq.matches) closeAll();
    };
    if (mobileMq.addEventListener) mobileMq.addEventListener('change', onMobileChange);
    else if (mobileMq.addListener) mobileMq.addListener(onMobileChange);

    // При изменении размера окна пересчитываем положение открытых боковых панелей
    window.addEventListener('resize', () => {
      Array.prototype.forEach.call(
        nav.querySelectorAll('.main-nav-dropdown-item.is-open'),
        (li) => positionFlyout(li),
      );
    });
  }

  // 6. Модальное окно поиска (открытие/закрытие/фокус-трап)
  function initSearchModal() {
    var searchToggle = document.getElementById('headerSearchToggle');
    var searchModal  = document.getElementById('searchModal');
    var searchModalOverlay = document.getElementById('searchModalOverlay');
    var searchModalInput   = document.getElementById('searchModalInput');
    var offcanvasSearchToggle = document.getElementById('offcanvasSearchToggle');

    if (!searchToggle || !searchModal) return;

    var previouslyFocused = null;

    function openSearchModal() {
      previouslyFocused = document.activeElement;
      searchModal.classList.add('is-open');
      searchModal.setAttribute('aria-hidden', 'false');
      searchModal.removeAttribute('inert');
      searchToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      setTimeout(function () { if (searchModalInput) searchModalInput.focus(); }, 100);
    }

    function closeSearchModal() {
      searchModal.classList.remove('is-open');
      searchModal.setAttribute('aria-hidden', 'true');
      searchModal.setAttribute('inert', '');
      searchToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (previouslyFocused) {
        previouslyFocused.focus();
        previouslyFocused = null;
      }
    }

    // Клик по кнопке поиска в шапке
    searchToggle.addEventListener('click', function () {
      if (searchModal.classList.contains('is-open')) {
        closeSearchModal();
      } else {
        openSearchModal();
      }
    });

    // Клик по кнопке поиска в offcanvas
    if (offcanvasSearchToggle) {
      offcanvasSearchToggle.addEventListener('click', function () {
        // Закрываем offcanvas если открыт
        var offcanvasEl = document.getElementById('offcanvasRubrics');
        if (offcanvasEl && offcanvasEl.classList.contains('is-open')) {
          offcanvasEl.classList.remove('is-open');
          offcanvasEl.setAttribute('aria-hidden', 'true');
          var backdrop = document.getElementById('offcanvasBackdrop');
          if (backdrop) backdrop.classList.remove('is-open');
          document.body.style.overflow = '';
        }
        setTimeout(openSearchModal, 150);
      });
    }

    // Клик по overlay
    if (searchModalOverlay) {
      searchModalOverlay.addEventListener('click', closeSearchModal);
    }

    // Кнопки закрытия (data-action="close-search")
    searchModal.querySelectorAll('[data-action="close-search"]').forEach(function(btn) {
      btn.addEventListener('click', closeSearchModal);
    });

    // Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && searchModal.classList.contains('is-open')) {
        closeSearchModal();
      }
    });

    // P1 ux-search-hotkey: клавиша «/» открывает поиск (аудит 26.12.2026, п.9)
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (searchModal.classList.contains('is-open')) return;
      var ae = document.activeElement;
      var tag = ae ? ae.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ae && ae.isContentEditable)) return;
      e.preventDefault();
      openSearchModal();
    });

    // Фокус-трап внутри модала
    searchModal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var focusable = searchModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusable.length === 0) return;
      var first = focusable[0];
      var last  = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // Ленивая загрузка видео в карточках (perf-media, 28.12.2026):
  // в разметке только data-src, пока карточка не попала во viewport.
  // Когда попала — подставляем src, preload="auto" (чтобы файл буферизовался
  // целиком и loop не зависал) и запускаем play(); если браузер заблокировал
  // play(), показываем нативные controls — иначе видео недоступно.
  // Атрибут autoplay в разметке не ставим (lint no-autoplay) — запуск здесь.
  function initCardVideoFallback() {
    if (!('HTMLVideoElement' in window)) return;
    var videos = document.querySelectorAll('.card video');
    if (!videos.length) return;

    function ensureSource(video) {
      var dataSrc = video.getAttribute('data-src');
      if (dataSrc && !video.getAttribute('src')) {
        video.preload = 'auto';
        video.src = dataSrc;
      }
    }

    function tryPlay(video) {
      ensureSource(video);
      video.muted = true;
      var playback = video.play();
      if (playback && typeof playback.then === 'function') {
        playback.then(function () {
          video.controls = false;
        }).catch(function () {
          video.controls = true;
        });
      }
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            tryPlay(entry.target);
          } else {
            entry.target.pause();
          }
        });
      }, { threshold: 0.25 });
      videos.forEach(function (video) { observer.observe(video); });
    } else {
      videos.forEach(tryPlay);
    }
  }

  // Init
  function init() {
    initStickyHeader();
    initReveal();
    initCardGlow();
    initScrollTop();
    initActiveNav();
    initMultiLevelNav();
    initSearchModal();
    initCardVideoFallback();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
