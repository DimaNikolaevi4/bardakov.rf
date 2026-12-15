/**
 * idea-muse.js — Интерактивный путеводитель (блок muse)
 * Ванильный JS без зависимостей. Молча выходит, если элементов на странице нет.
 */
(function() {
  const section = document.getElementById('idea-muse-section');
  if (!section) return;

  // Инициализация при необходимости дополнительных интерактивных обработчиков
  const buttons = section.querySelectorAll('[role="tab"]');
  if (!buttons.length) return;

  // Клавиатурная навигация стрелками вкладок (доступность a11y)
  const tabList = section.querySelector('[role="tablist"]');
  if (tabList) {
    tabList.addEventListener('keydown', (e) => {
      const tabs = Array.from(buttons);
      const currentIndex = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
      
      let nextIndex = currentIndex;
      if (e.key === 'ArrowRight' || e.key === 'Down') {
        nextIndex = (currentIndex + 1) % tabs.length;
        e.preventDefault();
      } else if (e.key === 'ArrowLeft' || e.key === 'Up') {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        e.preventDefault();
      }

      if (nextIndex !== currentIndex) {
        tabs[nextIndex].click();
        tabs[nextIndex].focus();
      }
    });
  }
})();
