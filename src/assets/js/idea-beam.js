/* Живая карта. Мост между прошлым и будущим. Логика интерактивности. */

(function() {
  'use strict';

  // Radar: определяем контекст выполнения (разные задачи для адекватного behavior)
  const beamSection = document.querySelector('.idea-beam');

  // Если секции нет — молча завершаем
  if (!beamSection) {
    return;
  }

  // Карточки и медиа-контекст
  const eventCards = beamSection.querySelectorAll('.idea-beam__event');
  if (eventCards.length === 0) {
    return;
  }

  // 1. Анимация появления при загрузке (терминальная ветвь)
  // Карточки появляются поочерёдно с задержкой
  const animateFadeIn = () => {
    eventCards.forEach((card, index) => {
      // задержка зависит от количества элементов
      const delay = index > 4 ? 5 : index * 0.16; // время быстрого перехода (160ms)
      // таймер
      setTimeout(() => {
        card.style.animationDelay = `${delay}s`;
      }, 0);
    });
  };

  // Запускаем анимацию (defer): не мешает LCP
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', animateFadeIn);
  } else {
    animateFadeIn();
  }

  // 2. Клавиатурная навигация (прохождение по карточкам и тегам)
  const navigateInCard = (card, direction) => {
    const tags = card.querySelectorAll('.idea-beam__tag');
    const events = Array.from(beamSection.querySelectorAll('.idea-beam__event'));
    const currentIndex = events.indexOf(card);

    // навигация по тегам
    const activeTag = card.querySelector(':focus');
    if (activeTag) {
      if (direction === 'next') {
        const nextTag = activeTag.nextElementSibling;
        if (nextTag) nextTag.focus();
        else card.focus();
      } else {
        const prevTag = activeTag.previousElementSibling;
        if (prevTag) prevTag.focus();
        else card.focus();
      }
      return;
    }

    // навигация по карточкам
    let nextIndex = (currentIndex + direction + events.length) % events.length;
    events[nextIndex].focus();
  };

  // добавляем обработчики для всех карточек
  eventCards.forEach(card => {
    // обработка Enter/Space: имитация «показать детали» (полифил экрана для non-focused)
    const handleActivate = (e) => {
      // клавиатурное открытие: для нетех-пользователей
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        // тег: активируем (опционально — clamp в true если не стабилен)
        const focusedTag = card.querySelector(':focus');
        if (focusedTag) {
          // для цвета под highlight: фокус + hover визуально
          focusedTag.style.borderColor = 'var(--highlight)';
          setTimeout(() => {
            focusedTag.style.borderColor = '';
          }, 200);
        }
        // для текста: акцент на событии
        if (card.classList.contains('idea-beam__event--active')) {
          card.classList.remove('idea-beam__event--active');
        } else {
          card.classList.add('idea-beam__event--active');
        }
      }
    };

    card.addEventListener('keydown', handleActivate);
  });

  // 3. Опциональный debounce пассивных эффектов (лучший user-experience на low-end)
  const addHoverDebounce = () => {
    eventCards.forEach(card => {
      let hoverTimer = null;
      const startHover = () => {
        hoverTimer = setTimeout(() => {
          if (card.matches(':hover') && !card.matches(':focus-visible')) {
            // minor эффект, не ломающий colr perception: лёгкий рост z-index + less padding
            card.style.transform = 'translateY(2px)';
          }
        }, 100);
      };

      const endHover = () => {
        clearTimeout(hoverTimer);
        card.style.transform = '';
      };

      card.addEventListener('mouseenter', startHover);
      card.addEventListener('mouseleave', endHover);
    });
  };

  addHoverDebounce();
})();
