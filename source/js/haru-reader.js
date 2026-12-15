function setupCode(article, signal) {
  const dialog = document.createElement('dialog');
  dialog.className = 'haru-full-code';
  dialog.setAttribute('aria-label', '全屏查看代码');
  document.body.append(dialog);
  function restore() {
    const box = dialog.firstElementChild;
    if (!box) return;
    box.querySelector('[data-code="full"]').textContent = '全屏';
    box.placeholder.replaceWith(box);
  }
  dialog.addEventListener('close', restore);
  signal.addEventListener('abort', () => { restore(); dialog.remove(); });
  for (const figure of article.querySelectorAll('figure.highlight')) {
    const code = figure.querySelector('td.code pre');
    if (!code) continue;
    const wrapper = figure.closest('.code-container') || document.createElement('div');
    if (!wrapper.isConnected) { figure.before(wrapper); wrapper.append(figure); }
    wrapper.classList.add('haru-code');
    const lines = code.querySelectorAll('.line');
    const bar = document.createElement('div');
    bar.className = 'haru-code-tools';
    const name = document.createElement('span');
    const caption = figure.querySelector('figcaption span');
    const language = wrapper.dataset.rel || figure.classList.item(figure.classList.length - 1);
    name.textContent = [language, caption?.textContent].filter(Boolean).join(' · ');
    name.title = name.textContent;
    if (caption) caption.hidden = true;
    bar.append(name);
    function button(key, label) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.code = key;
      btn.textContent = label;
      bar.append(btn);
      return btn;
    }
    if (lines.length > 36) {
      wrapper.classList.add('is-folded');
      const fold = button('fold', `展开 ${lines.length} 行`);
      fold.setAttribute('aria-expanded', 'false');
      fold.addEventListener('click', () => {
        const folded = wrapper.classList.toggle('is-folded');
        fold.textContent = folded ? `展开 ${lines.length} 行` : '收起';
        fold.setAttribute('aria-expanded', String(!folded));
      });
    }
    const wrap = button('wrap', '换行');
    wrap.setAttribute('aria-pressed', 'false');
    wrap.addEventListener('click', () => wrap.setAttribute('aria-pressed', String(wrapper.classList.toggle('is-wrapped'))));
    const full = button('full', '全屏');
    full.addEventListener('click', () => {
      if (dialog.open) { dialog.close(); return; }
      wrapper.placeholder = document.createElement('div');
      wrapper.placeholder.style.height = `${wrapper.offsetHeight}px`;
      wrapper.replaceWith(wrapper.placeholder);
      dialog.append(wrapper);
      full.textContent = '退出';
      dialog.showModal();
      full.focus();
    });
    const copy = button('copy', '复制');
    copy.setAttribute('aria-live', 'polite');
    copy.addEventListener('click', async () => {
      const text = lines.length ? Array.from(lines, line => line.textContent).join('\n') : code.textContent;
      try { await navigator.clipboard.writeText(text); copy.textContent = '已复制'; }
      catch { window.getSelection().selectAllChildren(code); copy.textContent = '请手动复制'; }
      setTimeout(() => { copy.textContent = '复制'; }, 1800);
    });
    wrapper.prepend(bar);
  }
}

function setupToc(article, button, signal) {
  const headings = article.querySelectorAll('h2[id],h3[id],h4[id]');
  if (!headings.length) return;
  button.hidden = false;
  const dialog = document.createElement('dialog');
  dialog.className = 'haru-contents';
  dialog.setAttribute('aria-label', '文章目录');
  dialog.innerHTML = '<button>关闭目录</button>';
  for (const h of headings) {
    const link = document.createElement('a');
    link.textContent = h.textContent;
    link.href = '#' + encodeURIComponent(h.id);
    link.style.paddingLeft = `${(Number(h.tagName[1]) - 2) * 14}px`;
    link.addEventListener('click', event => {
      event.preventDefault();
      dialog.close();
      h.scrollIntoView();
    });
    dialog.append(link);
  }
  document.body.append(dialog);
  dialog.querySelector('button').onclick = () => dialog.close();
  button.onclick = () => dialog.showModal();
  signal.addEventListener('abort', () => dialog.remove());
}

export function initReader(bar, storage) {
  const article = document.querySelector('.article-content.markdown-body');
  const controller = new AbortController();
  const {signal} = controller;
  const control = key => document.querySelector(`[data-read="${key}"]`);
  const width = control('width');
  const focus = control('focus');
  const prompt = document.querySelector('.haru-resume');
  const key = `progress:${decodeURI(location.pathname)}`;
  const saved = Number(storage.get(key));
  const progress = document.createElement('div');
  progress.className = 'haru-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  setupCode(article, signal);
  setupToc(article, control('toc'), signal);

  let size = Number(storage.get('size')) || (innerWidth < 701 ? 16 : 18);
  function resize() {
    size = Math.min(24, Math.max(15, size));
    article.style.setProperty('--reading-size', size + 'px');
    control('smaller').disabled = size <= 15;
    control('larger').disabled = size >= 24;
  }
  function setWidth(narrow) {
    article.classList.toggle('haru-narrow', narrow);
    width.setAttribute('aria-pressed', String(narrow));
    width.textContent = narrow ? '恢复宽度' : '收窄正文';
  }
  function setFocus(enabled) {
    document.body.classList.toggle('haru-focus', enabled);
    focus.setAttribute('aria-pressed', String(enabled));
    focus.textContent = enabled ? '退出专注' : '专注阅读';
  }
  setWidth(storage.get('narrow') === 'true');
  resize();
  bar.addEventListener('click', event => {
    switch (event.target.dataset.read) {
      case 'smaller': case 'larger':
        size += event.target.dataset.read === 'smaller' ? -1 : 1;
        resize(); storage.set('size', size); break;
      case 'width':
        setWidth(!article.classList.contains('haru-narrow'));
        storage.set('narrow', width.getAttribute('aria-pressed')); break;
      case 'focus': setFocus(!document.body.classList.contains('haru-focus')); break;
    }
  }, {signal});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setFocus(false);
  }, {signal});

  // A ratio within the text survives font and viewport changes. Never save
  // the comments or recommendations as an unfinished reading position.
  const range = () => Math.max(1, article.offsetHeight - innerHeight + 100);
  let frame, timer, dirty = false;
  function ratio() { return Math.max(0, Math.min(1, (100 - article.getBoundingClientRect().top) / range())); }
  function draw() {
    frame = null;
    progress.style.transform = `scaleX(${ratio()})`;
  }
  function save() {
    if (!dirty || !article.isConnected) return;
    const value = ratio();
    if (value > .05) {
      prompt.hidden = true;
      storage.set(key, value > .96 ? null : value.toFixed(4));
    }
    dirty = false;
  }
  if (!location.hash && saved > .05 && saved <= .96 && range() > innerHeight / 2) {
    prompt.hidden = false;
    control('resume').textContent = `继续上次阅读 · ${Math.round(saved * 100)}%`;
    control('resume').onclick = () => {
      prompt.hidden = true;
      scrollBy(0, article.getBoundingClientRect().top - 100 + range() * saved);
    };
    control('dismiss').onclick = () => { prompt.hidden = true; storage.set(key, null); };
  }
  draw();
  window.addEventListener('resize', draw, {signal});
  window.addEventListener('scroll', () => {
    dirty = true;
    if (!frame) frame = requestAnimationFrame(draw);
    clearTimeout(timer);
    timer = setTimeout(save, 350);
  }, {signal, passive:true});
  window.addEventListener('pagehide', save, {signal});
  return () => {
    save();
    controller.abort();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    progress.remove();
    setFocus(false);
  };
}
