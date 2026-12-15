const dialog = document.createElement('dialog');
dialog.className = 'haru-search';
dialog.setAttribute('aria-label', '搜索文章');
dialog.innerHTML = `<div><input type="search" autofocus placeholder="输入标题、标签或正文关键词" aria-label="搜索关键词"><button aria-label="关闭搜索">关闭</button></div>
  <p role="status"></p><ol></ol><button class="haru-more-results" hidden>显示更多</button>`;
document.body.append(dialog);
const input = dialog.querySelector('input');
const status = dialog.querySelector('p');
const list = dialog.querySelector('ol');
const more = dialog.querySelector('.haru-more-results');
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[`\s]+/g, ' ').trim();
let index, timer, results = [];

async function load() {
  const response = await fetch('/search.xml');
  if (!response.ok) throw Error('Search index unavailable');
  const doc = new DOMParser().parseFromString(await response.text(), 'application/xml');
  if (doc.querySelector('parsererror') || doc.documentElement.tagName !== 'search') throw Error('Invalid XML');
  return Array.from(doc.querySelectorAll('entry'), entry => {
    const fields = Object.fromEntries(Array.from(entry.children, el => [el.tagName, el.textContent]));
    return { ...fields, text: ['title','tags','description','content'].map(key => normalize(fields[key] || '')) };
  });
}
function append() {
  const offset = list.childElementCount;
  for (const {post, match} of results.slice(offset, offset + 15)) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    const info = document.createElement('span');
    link.href = post.url;
    link.textContent = (post.locked ? '加密 · ' : '') + post.title;
    const start = Math.max(0, match - 34);
    info.textContent = match < 0 ? post.description : (start ? '…' : '') + post.content.slice(start, start + 120);
    link.append(info);
    li.append(link);
    list.append(li);
  }
  more.hidden = list.childElementCount >= results.length;
}
async function render() {
  const query = normalize(input.value);
  list.replaceChildren();
  more.hidden = true;
  status.textContent = '正在加载文章索引…';
  try {
    const posts = await index;
    if (query !== normalize(input.value)) return;
    if (!query) { status.textContent = `共 ${posts.length} 篇文章，可用空格分隔多个关键词`; return; }
    const terms = query.split(' ');
    results = [];
    for (const post of posts) {
      const hits = terms.map(term => post.text.findIndex(field => field.includes(term)));
      if (hits.includes(-1)) continue;
      const score = hits.reduce((total, key) => total + [100, 35, 12, 1][key], 0)
        + (post.text[0] === query ? 200 : post.text[0].includes(query) ? 50 : 0);
      const match = hits.includes(3) ? post.text[3].indexOf(terms[hits.indexOf(3)]) : -1;
      results.push({post, score, match});
    }
    results.sort((a,b) => b.score - a.score);
    status.textContent = results.length ? `找到 ${results.length} 篇文章` : '没有匹配的文章，试试更短的关键词。';
    append();
  } catch {
    index = null;
    status.textContent = '索引加载失败，请关闭搜索后重试。';
  }
}
dialog.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); dialog.close(); }
});
input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(render, 100); });
more.addEventListener('click', append);
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('a,button[aria-label]')) dialog.close();
});
export function openSearch() {
  index ||= load();
  dialog.showModal();
  input.select();
  render();
}
