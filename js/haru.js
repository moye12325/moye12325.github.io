// This script lives outside #swup. One set of handlers serves every visit.
(() => {
  const root = document.documentElement;
  const choices = ['auto', 'morning', 'coast', 'dusk', 'night', 'theme'];
  const storage = {
    get(key) { try { return localStorage.getItem(`haru:${key}`); } catch { return null; } },
    set(key, value) {
      try {
        if (value === null) localStorage.removeItem(`haru:${key}`);
        else localStorage.setItem(`haru:${key}`, value);
      } catch { /* Private browsing can disable persistence. */ }
    }
  };
  function scenery() {
    const select = document.querySelector('.haru-weather select');
    if (!select) return;
    const saved = storage.get('scene');
    select.value = choices.includes(saved) ? saved : 'auto';
    const hour = new Date().getHours();
    const dark = root.classList.contains('dark');
    let scene = select.value;
    if (scene === 'theme') scene = dark ? 'night' : 'coast';
    if (scene === 'auto') {
      scene = dark || hour >= 19 || hour < 5 ? 'night' : hour < 9 ? 'morning' : hour >= 16 ? 'dusk' : 'coast';
    }
    root.dataset.scene = scene;
  }
  new MutationObserver(scenery).observe(root, { attributes:true, attributeFilter:['class'] });
  setInterval(scenery, 60000);
  document.addEventListener('change', event => {
    if (event.target.matches('.haru-weather select')) {
      storage.set('scene', event.target.value);
      scenery();
    }
  });

  // Redefine owns the drawer's open class. Keep keyboard navigation and ARIA in sync.
  const drawerOpen = () => document.body.classList.contains('navbar-drawer-show');
  function closeDrawer() {
    document.body.classList.remove('navbar-drawer-show');
  }
  function syncDrawer() {
    const button = document.querySelector('.navbar-bar');
    const drawer = document.querySelector('#mobile-navigation');
    if (!button || !drawer) return;
    const open = drawerOpen();
    if (button.getAttribute('aria-expanded') === String(open)) return;
    button.setAttribute('aria-expanded', String(open));
    if (open) {
      drawer.scrollTop = 0;
      drawer.querySelector('a')?.focus({preventScroll:true});
    } else if (drawer.contains(document.activeElement)) button.focus({preventScroll:true});
  }
  new MutationObserver(syncDrawer).observe(document.body, {attributes:true, attributeFilter:['class']});
  matchMedia('(min-width: 1001px)').addEventListener('change', closeDrawer);
  document.addEventListener('focusin', event => {
    const menu = document.querySelector('.haru-nav details[open]');
    if (menu && !menu.contains(event.target)) menu.open = false;
  });

  let search;
  async function openSearch() {
    closeDrawer();
    try {
      search ||= import('/js/haru-search.js');
      (await search).openSearch();
    } catch {
      search = null;
      alert('搜索暂时不可用，请检查网络后重试。');
    }
  }
  document.addEventListener('click', event => {
    if (event.target.closest('.haru-mode')) document.querySelector('.side-tools-container .tool-dark-light-toggle')?.click();
    if (event.target.closest('.haru-search-trigger')) openSearch();
    const menu = document.querySelector('.haru-nav details[open]');
    if (menu && !event.target.closest('.haru-nav summary')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || document.querySelector('dialog[open]')) return;
    if (event.key === 'Tab' && drawerOpen()) {
      const button = document.querySelector('.navbar-bar');
      const last = document.querySelector('#mobile-navigation a:last-child');
      if (event.shiftKey && event.target === button) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && event.target === last) { event.preventDefault(); button.focus(); }
      return;
    }
    if (event.key === '/' && !event.ctrlKey && !event.altKey && !event.metaKey &&
      !event.target.closest('input,textarea,select,[contenteditable]')) {
      event.preventDefault();
      openSearch();
    }
    if (event.key !== 'Escape') return;
    const menu = document.querySelector('.haru-nav details[open]');
    if (menu) {
      menu.open = false;
      menu.querySelector('summary').focus();
    } else if (drawerOpen()) closeDrawer();
  });

  let dispose;
  function leave() {
    closeDrawer();
    dispose?.();
    dispose = null;
    document.querySelector('.haru-search[open]')?.close();
  }
  async function visit() {
    scenery();
    const reader = document.querySelector('.haru-reader');
    if (!reader) return;
    const { initReader } = await import('/js/haru-reader.js');
    if (reader.isConnected) dispose = initReader(reader, storage);
  }
  if (typeof swup !== 'undefined') {
    swup.hooks.before('content:replace', leave);
    swup.hooks.on('page:view', visit);
  }
  visit();
})();
