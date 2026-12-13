(() => {
  'use strict';
  // This mapping is intentionally fixed: no user-controlled redirect destinations.
  if (location.pathname === '/' || location.pathname === '/index.html') {
    const destinations = {guide:'/guide.html', features:'/autopixel/#features', faq:'/autopixel/#faq', 'how-it-works':'/autopixel/#how-it-works', comparison:'/autopixel/#comparison', feedback:'/autopixel/#feedback', tabBtnOcclusion:'/autopixel/#comparison', tabBtnTracking:'/autopixel/#comparison', showcaseOcclusion:'/autopixel/#comparison', showcaseTracking:'/autopixel/#comparison', compDemoCaption:'/autopixel/#comparison', downloadModal:'/autopixel/#download'};
    const destination = destinations[location.hash.slice(1)];
    if (destination) location.replace(destination.split('#')[0] + location.search + (destination.includes('#') ? '#' + destination.split('#')[1] : ''));
  }
  const siteHeader = document.querySelector('.ys-header');
  const productNavigation = document.querySelector('.ys-subnav');
  function updateNavigationOffsets() {
    const headerHeight = siteHeader ? Math.ceil(siteHeader.getBoundingClientRect().height) : 0;
    const navigationHeight = productNavigation ? Math.ceil(productNavigation.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty('--ys-header-height', headerHeight + 'px');
    document.documentElement.style.setProperty('--ys-scroll-offset', (headerHeight + navigationHeight + 24) + 'px');
  }
  updateNavigationOffsets();
  if (typeof ResizeObserver !== 'undefined') {
    const navigationObserver = new ResizeObserver(updateNavigationOffsets);
    if (siteHeader) navigationObserver.observe(siteHeader);
    if (productNavigation) navigationObserver.observe(productNavigation);
  }
  const toggle = document.querySelector('.ys-menu-toggle');
  const nav = document.querySelector('#ys-navigation');
  function closeMenu(restoreFocus = false) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
    if (restoreFocus) toggle.focus();
  }
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true); });
    document.addEventListener('click', e => { if (!e.target.closest('.ys-header')) closeMenu(); });
    document.addEventListener('focusin', e => { if (!e.target.closest('.ys-header')) closeMenu(); });
    matchMedia('(min-width: 761px)').addEventListener('change', () => closeMenu());
  }
  const modal = document.querySelector('#download-dialog');
  document.querySelectorAll('[data-download]').forEach(link => link.addEventListener('click', () => { if (modal && typeof modal.showModal === 'function') modal.showModal(); }));
  if (modal) {
    modal.querySelector('[data-close]').addEventListener('click', () => modal.close());
    modal.addEventListener('click', e => { if (e.target === modal) { const r = modal.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close(); } });
  }
  // Demo videos: autoplay muted loop, but always pausable (and paused for reduced-motion users).
  const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function playVideo(video) { const p = video.play(); if (p && typeof p.catch === 'function') p.catch(() => {}); }
  document.querySelectorAll('[data-video-toggle]').forEach(button => {
    const video = document.getElementById(button.getAttribute('aria-controls'));
    if (!video) { button.hidden = true; return; }
    const sync = () => { button.textContent = video.paused ? '재생' : '일시정지'; };
    if (reduceMotion) { video.autoplay = false; video.removeAttribute('autoplay'); video.pause(); video.dataset.userPaused = 'true'; }
    button.addEventListener('click', () => {
      if (video.paused) { delete video.dataset.userPaused; playVideo(video); } else { video.dataset.userPaused = 'true'; video.pause(); }
    });
    video.addEventListener('play', () => { const panel = video.closest('[data-demo-panel]'); if (panel && panel.hidden) video.pause(); });
    video.addEventListener('play', sync); video.addEventListener('pause', sync); sync();
  });
  document.querySelectorAll('[data-demo-target]').forEach(button => button.addEventListener('click', () => {
    const target = button.dataset.demoTarget;
    document.querySelectorAll('[data-demo-target]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    document.querySelectorAll('[data-demo-panel]').forEach(panel => {
      panel.hidden = panel.dataset.demoPanel !== target;
      panel.querySelectorAll('video').forEach(video => { if (panel.hidden) video.pause(); else if (!video.dataset.userPaused) playVideo(video); });
    });
  }));
})();
