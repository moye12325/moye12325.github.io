const dialog = document.createElement('dialog');
dialog.className = 'haru-search';
dialog.setAttribute('aria-label', '搜索文章');
dialog.innerHTML = `<div><input type="search" autofocus placeholder="标题、标签或正文关键词" aria-label="搜索关键词" enterkeyhint="go" aria-controls="haru-results" maxlength="120"><button aria-label="关闭搜索">关闭</button></div>
  <p role="status"></p><section><ol id="haru-results"></ol><button class="haru-more-results" hidden>显示更多</button></section>`;
document.body.append(dialog);
const input = dialog.querySelector('input');
const status = dialog.querySelector('p');
const list = dialog.querySelector('ol');
const more = dialog.querySelector('.haru-more-results');
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[`\s]+/g, ' ').trim();
let quick, full, fullIndex, timer, highlightPattern, revision = 0, results = [];

async function load(withContent) {
  const response = await fetch(withContent ? '/search.xml' : '/search.json');
  if (!response.ok) throw Error('Search index unavailable');
  let rows;
  if (withContent) {
    const doc = new DOMParser().parseFromString(await response.text(), 'application/xml');
    if (doc.querySelector('parsererror') || doc.documentElement.tagName !== 'search') throw Error('Invalid XML');
    rows = Array.from(doc.querySelectorAll('entry'), entry =>
      Object.fromEntries(Array.from(entry.children, el => [el.tagName, el.textContent])));
  } else {
    rows = await response.json();
  }
  return rows.map(post => ({ ...post, text: ['title','tags','description','content'].map(key => normalize(post[key] || '')) }));
}

function rank(posts, query, terms) {
  const matches = [];
  for (const post of posts) {
    const hits = terms.map(term => post.text.findIndex(field => field.includes(term)));
    if (hits.includes(-1)) continue;
    const score = hits.reduce((total, key) => total + [100, 35, 12, 1][key], 0)
      + (post.text[0] === query ? 200 : post.text[0].includes(query) ? 50 : 0);
    const match = hits.includes(3) ? post.text[3].indexOf(terms[hits.indexOf(3)]) : -1;
    matches.push({post, score, match});
  }
  return matches.sort((a, b) => b.score - a.score);
}

function highlight(element, text) {
  const chunks = text.split(highlightPattern);
  chunks.forEach((chunk, i) => {
    if (i % 2 === 0) element.append(chunk);
    else {
      const mark = document.createElement('mark');
      mark.textContent = chunk;
      element.append(mark);
    }
  });
}

function append(count = 15) {
  const offset = list.childElementCount;
  for (const {post, match} of results.slice(offset, offset + count)) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    const info = document.createElement('span');
    link.href = post.url;
    highlight(link, (post.locked ? '加密 · ' : '') + post.title);
    const start = Math.max(0, match - 15);
    highlight(info, match < 0 ? post.description : (start ? '…' : '') + post.content.slice(start, start + 120));
    link.append(info);
    li.append(link);
    list.append(li);
  }
  more.hidden = list.childElementCount >= results.length;
}

function show(posts, query, complete) {
  const previous = list.contains(document.activeElement) ? document.activeElement.getAttribute('href') : null;
  const count = Math.max(15, list.childElementCount);
  list.replaceChildren();
  if (!query) {
    status.textContent = `共 ${posts.length} 篇文章，可用空格分隔多个关键词`;
    return;
  }
  const terms = query.split(' ');
  const pattern = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  highlightPattern = new RegExp(`(${pattern})`, 'ig');
  results = rank(posts, query, terms);
  status.textContent = results.length ? `找到 ${results.length} 篇文章` : complete ? '没有匹配的文章，试试更短的关键词。' : '';
  if (!complete) status.textContent += results.length ? '，继续检索正文…' : '正在检索正文…';
  const selected = previous ? results.findIndex(row => row.post.url === previous) : -1;
  append(Math.max(count, selected + 1));
  if (previous) {
    const link = list.children[selected]?.firstElementChild;
    (link || input).focus({preventScroll:true});
    link?.scrollIntoView({block:'nearest'});
  }
}

// Show the small catalogue immediately. Defer full text until typing pauses.
async function render() {
  const id = ++revision;
  clearTimeout(timer);
  const query = normalize(input.value);
  list.replaceChildren();
  list.parentElement.scrollTop = 0;
  more.hidden = true;
  if (fullIndex) return show(fullIndex, query, true);
  status.textContent = '正在加载文章索引…';
  async function searchFull() {
    try {
      full ||= load(true);
      fullIndex = await full;
      if (id === revision) show(fullIndex, query, true);
    } catch {
      full = null;
      if (id === revision) status.textContent = quick ? '正文加载失败，当前仅搜索标题、标签和摘要。' : '索引加载失败，请关闭搜索后重试。';
    }
  }
  if (full && !quick) return searchFull();
  try {
    quick ||= load(false);
    const posts = await quick;
    if (id !== revision) return;
    show(posts, query, false);
    if (query && full) await searchFull();
    else if (query) timer = setTimeout(searchFull, 450);
  } catch {
    quick = null;
    if (id === revision) await searchFull();
  }
}

dialog.addEventListener('keydown', event => {
  if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.key === 'Escape') {
    event.preventDefault(); event.stopPropagation(); dialog.close();
    return;
  }
  if (event.target !== input && !list.contains(event.target)) return;
  if (event.key === 'Enter' && event.target === input) {
    event.preventDefault();
    list.querySelector('a')?.click();
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const links = Array.from(list.querySelectorAll('a'));
    if (!links.length) return;
    event.preventDefault();
    const index = links.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1);
    const next = index < 0 ? input : links[Math.min(links.length - 1, index)];
    next.focus({preventScroll:true});
    next.scrollIntoView({block:'nearest'});
  }
});
input.addEventListener('input', event => { if (!event.isComposing) render(); });
input.addEventListener('compositionstart', () => { revision++; clearTimeout(timer); });
input.addEventListener('compositionend', render);
more.addEventListener('click', () => {
  const last = list.lastElementChild;
  append();
  last.nextElementSibling?.firstElementChild.focus();
});
dialog.addEventListener('click', event => {
  if (event.target.closest('a,button[aria-label]')) dialog.close();
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
});
dialog.addEventListener('close', () => { revision++; clearTimeout(timer); });
export function openSearch() {
  dialog.showModal();
  input.select();
  render();
}
