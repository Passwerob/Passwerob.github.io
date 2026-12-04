const body = document.body;
const languageToggle = document.querySelector('#language-toggle');

const setLanguage = (language) => {
  const english = language === 'en';
  body.classList.toggle('english', english);
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  if (languageToggle) {
    languageToggle.textContent = english ? '中' : 'EN';
    languageToggle.setAttribute('aria-label', english ? 'Switch to Chinese' : '切换中英文');
  }
  try {
    localStorage.setItem('language', language);
  } catch (error) {
    // Storage can be unavailable in private browsing.
  }
};

let savedLanguage = 'zh';
try {
  savedLanguage = localStorage.getItem('language') || 'zh';
} catch (error) {
  savedLanguage = 'zh';
}
setLanguage(savedLanguage);

languageToggle?.addEventListener('click', () => {
  setLanguage(body.classList.contains('english') ? 'zh' : 'en');
});

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

const months = Array.from(document.querySelectorAll('.event-months [role="tab"]'));
const monthRail = document.querySelector('.event-months');
function revealMonth(month) {
  const tab = month.getBoundingClientRect();
  const rail = monthRail.getBoundingClientRect();
  if (tab.left < rail.left) monthRail.scrollLeft += tab.left - rail.left;
  if (tab.right > rail.right) monthRail.scrollLeft += tab.right - rail.right;
}

function showMonth(selected) {
  for (const month of months) {
    const active = month === selected;
    month.setAttribute('aria-selected', String(active));
    month.tabIndex = active ? 0 : -1;
    document.getElementById(month.getAttribute('aria-controls')).hidden = !active;
  }
  revealMonth(selected);
}

months.forEach((month, index) => {
  month.addEventListener('click', () => showMonth(month));
  month.addEventListener('keydown', (event) => {
    const targets = {
      ArrowRight: (index + 1) % months.length,
      ArrowLeft: (index + months.length - 1) % months.length,
      Home: 0,
      End: months.length - 1
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const target = months[targets[event.key]];
    showMonth(target);
    target.focus();
  });
});

const timelinePanel = document.querySelector('.event-console');
if (timelinePanel) {
  revealMonth(monthRail.querySelector('[aria-selected="true"]'));
  let gesture;
  let dragged = false;

  timelinePanel.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    if (event.target.closest('a')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, scroll: monthRail.scrollLeft };
  });
  timelinePanel.addEventListener('pointermove', (event) => {
    if (gesture?.id !== event.pointerId) return;
    const distance = event.clientX - gesture.x;
    if (!dragged) {
      if (Math.abs(distance) < 6 || Math.abs(distance) <= Math.abs(event.clientY - gesture.y)) return;
      dragged = true;
      timelinePanel.setPointerCapture(event.pointerId);
      timelinePanel.classList.add('is-dragging');
    }
    monthRail.scrollLeft = gesture.scroll - distance;
  });
  function finishDrag(event) {
    if (gesture?.id !== event.pointerId) return;
    const distance = event.clientX - gesture.x;
    if (event.type === 'pointerup' && dragged && Math.abs(distance) >= 35 &&
        monthRail.scrollWidth <= monthRail.clientWidth + 1) {
      const index = months.indexOf(monthRail.querySelector('[aria-selected="true"]'));
      const next = Math.min(months.length - 1, Math.max(0, index - Math.sign(distance)));
      showMonth(months[next]);
    }
    gesture = null;
    timelinePanel.classList.remove('is-dragging');
  }
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  timelinePanel.addEventListener('click', (event) => {
    if (dragged && event.detail > 0) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  timelinePanel.addEventListener('dragstart', (event) => event.preventDefault());
}
