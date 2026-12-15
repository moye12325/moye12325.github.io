'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const matter = require('gray-matter');
const { Parser } = require('htmlparser2');
const { SaxesParser } = require('saxes');
const { lockedText } = require('./content');
const root = path.resolve(__dirname, '../..');
const source = path.join(root, 'source/_posts');
const output = path.join(root, 'public');
const config = matter(`---\n${fs.readFileSync(path.join(root, '_config.yml'), 'utf8')}\n---`).data;
const files = new Set(fs.readdirSync(output, {recursive:true, withFileTypes:true}).filter(f => f.isFile())
  .map(f => path.relative(output, path.join(f.parentPath, f.name)).replaceAll('\\', '/')));
const origin = new URL(config.url).origin;
const read = file => fs.readFileSync(path.join(output, file), 'utf8');
const problems = new Set();
const check = (ok, message) => { if (!ok) problems.add(message); };
const posts = [];
for (const file of fs.readdirSync(source, {recursive:true}).filter(f => f.endsWith('.md'))) {
  const {data} = matter.read(path.join(source, file));
  if (data.published === false) continue;
  check(typeof data.title === 'string' && data.title.trim(), `${file}: 缺少标题`);
  check(Number.isFinite(Date.parse(data.date)), `${file}: 缺少发布日期或格式有误`);
  check(!data.updated || Date.parse(data.updated) >= Date.parse(data.date), `${file}: 更新日期有误`);
  // A default Hexo post scaffold has no category. Keep such posts publishable.
  const categories = [data.categories].flat(Infinity);
  if (!categories.some(c => typeof c === 'string' && c.trim())) {
    console.warn(`[haru] ${file} 未指定分类，使用站点默认分类`);
  }
  for (const key of ['featured','journal','hidden']) {
    check(data[key] === undefined || typeof data[key] === 'boolean', `${file}: ${key} 应为布尔值`);
  }
  const daily = categories.includes('AI日报');
  check(!daily || data.hidden === true, `${file}: AI 日报必须设置 hidden: true`);
  posts.push({title:data.title, hidden:!!data.hidden, locked:!!data.password, daily});
}

function xmlRows(file, rowName) {
  const rows = [];
  let row, key;
  const parser = new SaxesParser();
  parser.on('opentag', tag => {
    key = tag.name;
    if (key === rowName) row = {};
  });
  parser.on('text', text => { if (row && key !== rowName && key) row[key] = (row[key] || '') + text; });
  parser.on('closetag', tag => {
    if (tag.name === rowName) { rows.push(row); row = null; }
    key = null;
  });
  parser.write(read(file)).close();
  return rows;
}

const entries = xmlRows('search.xml', 'entry');
const visible = posts.filter(p => !p.hidden);
assert.deepEqual(entries.map(p => p.title).sort(), visible.map(p => p.title).sort(), '索引与公开文章不一致');
assert.equal(new Set(entries.map(p => p.url)).size, entries.length, '搜索中出现重复地址');
for (const row of entries) {
  const file = decodeURIComponent(row.url.slice(1)) + 'index.html';
  check(files.has(file), `搜索中存在失效链接 ${file}`);
  if (row.locked) {
    check(!row.content && !row.tags && row.description === lockedText, `加密文章被索引 ${file}`);
    const html = read(file);
    check(html.includes('id="hexo-blog-encrypt"') && !html.includes('/images/share/'), `加密文章页面异常 ${file}`);
  }
}
assert.deepEqual(entries.filter(e => e.locked).map(e => e.title).sort(), visible.filter(p => p.locked).map(p => p.title).sort());
for (const daily of [false,true]) {
  const feed = daily ? 'daily.xml' : 'rss.xml';
  const eligible = posts.filter(p => !p.locked && (daily ? p.daily : !p.hidden));
  const items = xmlRows(feed, 'item');
  check(items.length === Math.min(30, eligible.length), `${feed}: 数量不匹配`);
  for (const item of items) {
    const url = new URL(item.link);
    check(url.origin === origin && files.has(decodeURIComponent(url.pathname.slice(1)) + 'index.html'), `${feed}: 无效地址 ${item.link}`);
    check(eligible.some(p => p.title === item.title), `${feed}: 包含不可见的文章`);
  }
}
const sitemap = xmlRows('sitemap.xml', 'url').map(row => row.loc);
for (const url of ['/', '/blog/']) {
  check(sitemap.includes(origin + url), `站点地图缺少 ${url}`);
}
const home = read('index.html');
check(home.includes('class="tide"') && home.includes('class="command" href="/blog/"'), '光波主页应直接进入博客');
if (files.has('blog/index.html')) {
  const blog = read('blog/index.html');
  check(blog.includes('class="haru-sky"') && blog.includes('class="haru-list"'), '博客首页缺少樱花海岸或文章列表');
  check(blog.includes('href="/blog/#articles"'), '全部文章筛选应返回博客首页');
  if (config.index_generator.per_page && visible.length > config.index_generator.per_page) {
    check(blog.includes('href="/blog/page/2/"'), '博客分页路径错误');
  }
}
let links = 0;
const html = [...files].filter(file => file.endsWith('.html'));
for (const file of html) {
  const base = new URL(file, origin);
  const parser = new Parser({onopentag(name, attrs) {
    const value = name === 'a' || name === 'link' ? attrs.href :
      name === 'meta' && attrs.property === 'og:image' ? attrs.content :
        ['script','img','source'].includes(name) ? attrs.src : null;
    if (!value || value.startsWith('#')) return;
    let href;
    try {
      const url = new URL(value, base);
      if (url.origin !== origin) return;
      href = decodeURIComponent(url.pathname.slice(1));
    } catch { problems.add(`${file}: 地址格式错误 ${value.slice(0,80)}`); return; }
    links++;
    check(files.has(href) || files.has((href && !href.endsWith('/') ? href + '/' : href) + 'index.html'), `${file} → /${href}`);
  }});
  parser.end(read(file));
}
for (const file of ['index.html','blog/index.html','intro/index.html','journal/index.html','series/index.html','projects/index.html','about/index.html','js/haru-search.js','js/haru-reader.js']) {
  check(files.has(file), `缺少 ${file}`);
}
assert.equal(problems.size, 0, [...problems].slice(0, 15).join('\n'));
console.log(`[haru] ${posts.length} 篇文章，${entries.length} 条搜索结果，${html.length} 个页面，${links} 个站内链接与资源引用，XML 与文章元数据检查通过。`);
