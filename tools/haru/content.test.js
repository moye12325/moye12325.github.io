'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { SaxesParser } = require('saxes');
const { decodeXML } = require('entities');
const { library, indexXML, searchRows, feed, summary, metadataSummary, lockedText, tagGuides, listingMeta, articleHeadings } = require('./content');

const config = { url:'https://example.test', title:'测试 & 日记', index_generator:{path:'blog/'} };
const post = (title, fields = {}) => ({ title, path:title + '/', content:'<p>测试 &amp; 正文</p>',
  date:{toDate:() => new Date(0), format:() => '2025'}, tags:[], categories:[{name:'AI'}], ...fields });
const locked = post('锁定', { password:true, content:'PRIVATE_BODY', description:'PRIVATE_SUMMARY', tags:[{name:'PRIVATE_TAG'}] });
const daily = post('日报', { hidden:true, categories:[{name:'AI日报'}] });
const hidden = post('私人笔记', {hidden:true});
const normal = post('测试文章');
const all = [locked, daily, hidden, normal];

test('weak legacy descriptions fall back to the opening paragraph', () => {
  const article = post('VS Code 清理缓存', {
    description: '清理缓存',
    content: '<h1>VS Code 清理缓存</h1><p>区分 CachedData、日志和 workspaceStorage，避免把用户数据误删。</p>'
  });
  assert.match(metadataSummary(article), /区分 CachedData/);
  assert.equal(metadataSummary({...article, description:'这是一段足够长的编辑摘要，用于准确描述文章意图、适用范围和关键步骤，应该被保留下来。它还补充了版本范围和读者能够获得的具体结果。'}), '这是一段足够长的编辑摘要，用于准确描述文章意图、适用范围和关键步骤，应该被保留下来。它还补充了版本范围和读者能够获得的具体结果。');
});

test('AI daily metadata describes selected headlines instead of the item count', () => {
  const article = post('AI 日报 · 2026-12-22', {
    description: '从 32 条内容中筛选出 7 条重要资讯。',
    categories: [{name:'AI日报'}],
    content: '<ol><li><a href="#item-news-1">Git 2.98 发布：版本号跳升预示 Git 3.0 临近</a> ⭐️ 7.0/10</li>' +
      '<li><a href="#item-news-2">Agent 技能供应链安全风险</a> ⭐️ 8.0/10</li></ol>'
  });
  const description = metadataSummary(article);
  assert.match(description, /^AI 日报 2026-12-22：/);
  assert.match(description, /Git 2\.98 发布/);
  assert.match(description, /Agent 技能供应链安全风险/);
  assert.doesNotMatch(description, /32 条内容|筛选出/);
});

test('list metadata describes the current page and omits locked titles', () => {
  const posts = [locked, normal];
  const meta = listingMeta({archive:true, year:2025, month:4, current:2, posts});
  assert.match(meta.title, /2025 年 4 月.*第 2 页/);
  assert.match(meta.description, /2025 年 4 月.*第 2 页.*测试文章/);
  assert.doesNotMatch(meta.description, /锁定|PRIVATE_/);
  assert.notEqual(listingMeta({tag:'Java', posts}).title, listingMeta({category:'Java', posts}).title);
  assert.match(listingMeta({topic:'notes', title:'随笔', posts}).title, /随笔文章/);
  assert.equal(listingMeta(normal), undefined);
});

test('curated tags link to public articles in reading order, not date order', () => {
  const guides = { NLP:{ title:'语言模型', description:'入门导读', steps:[['a.md','起点'],['b.md','下一篇']] } };
  const first = {...normal, source:'_posts/a.md', tags:[{name:'NLP'}]};
  const second = {...first, source:'_posts/b.md', path:'second/'};
  const posts = [second, first];
  const guide = tagGuides(guides, posts).NLP;
  assert.deepEqual(guide.links.map(link => link.path), [first.path, second.path]);
  assert.equal(listingMeta({tag:'NLP', posts}, guides).title, '语言模型');
  assert.match(listingMeta({tag:'NLP', posts, current:2}, guides).title, /第 2 页/);
  for (const invalid of [{hidden:true}, {password:true}, {tags:[]}]) {
    assert.throws(() => tagGuides(guides, [second, {...first, ...invalid}]), /a.md/);
  }
});

test('article headings preserve anchors, code samples and heading hierarchy', () => {
  const sample = '<pre>&lt;h1&gt;</pre><script>let sample = "<h1>example</h1>"</script>';
  const headings = '<h1 id="top"><a href="#top">A</a></h1><h3 id="next">B</h3>';
  const nested = '<h2 id="top"><a href="#top">A</a></h2><h3 id="next">B</h3>';
  assert.equal(articleHeadings(sample + headings), sample + nested);
  assert.equal(articleHeadings(nested), nested);
  assert.equal(articleHeadings('<h1>A</h1><h2>B</h2>'), '<h2>A</h2><h3>B</h3>');
});

test('notes use the generated permalink and exclude hidden or locked entries', () => {
  const categories = [{name:'随笔'}];
  const note = post('我回来了', {categories, path:'2025/10/29/notes/我回来了/'});
  const shelf = library([normal, note, {...hidden, categories}, {...locked, categories}]);
  assert.deepEqual(shelf.notes, [note]);
});

test('article filters and RSS point to the blog, not the landing page', () => {
  const shelf = library(all, config.index_generator.path);
  assert.equal(shelf.groups.find(group => !group.id).path, '/blog/');
  assert.equal(shelf.groups.find(group => group.id === 'tech').path, '/topics/tech/');
  assert.ok(decodeXML(feed(config, all, false)).includes('<link>https://example.test/blog/</link>'));
});

test('invalid XML characters never truncate later entries', () => {
  const titles = ['滑动窗口算法框架','精度丢失的计算过程','词性对照表','西山居校招笔试编程题'];
  const xml = indexXML([post('Commu\u0002nications < & > 🌸'), ...titles.map(t => post(t))]);
  new SaxesParser().write(xml).close();
  assert.match(xml, /Communications/);
  for (const title of titles) assert.ok(xml.includes(`<title>${title}</title>`));
});
test('locked entries never use excerpts, tags or content', () => {
  assert.equal(summary(normal), '测试 & 正文');
  assert.equal(summary(locked), lockedText);
  assert.doesNotMatch(indexXML(all), /PRIVATE_|日报|私人笔记/);
  assert.match(indexXML(all), /<locked>true<\/locked>/);
  const shelf = library(all);
  assert.deepEqual(shelf.featured, [normal]);
  assert.deepEqual(shelf.recommendations(normal), []);
});
test('quick search keeps public URLs without downloading article bodies', () => {
  const article = post('快速检索', {description:'简短摘要', content:'<p>正文里的关键词</p>', tags:[{name:'检索'}]});
  const quick = searchRows([...all, article]);
  assert.deepEqual(quick.map(p => p.url), ['/锁定/', '/测试文章/', '/快速检索/']);
  assert.deepEqual(quick[0], {title:'锁定', url:'/锁定/', description:lockedText, locked:true});
  assert.equal(quick[2].tags, 'AI 检索');
  assert.doesNotMatch(JSON.stringify(quick), /正文里的关键词|PRIVATE_|日报|私人笔记|"content"/);
  assert.match(indexXML([article]), /正文里的关键词/);
});
test('RSS streams are independent and exclude locked and private posts', () => {
  const blog = feed(config, all, false);
  const news = feed(config, all, true);
  for (const xml of [blog,news]) {
    new SaxesParser().write(xml).close();
    assert.doesNotMatch(xml, /锁定|PRIVATE_|私人笔记/);
  }
  assert.match(blog, /测试文章/);
  assert.doesNotMatch(blog, /日报/);
  assert.match(news, /日报/);
  assert.doesNotMatch(news, /测试文章/);
});
test('series order, handpicked priority and relevant recommendations', () => {
  const later = post('深度学习-李沐-第十三节-微调');
  const earlier = post('深度学习-李沐-第一节', {featured:true});
  const shelf = library([later, normal, earlier, hidden, locked]);
  assert.deepEqual(shelf.collections[0].posts,[earlier,later]);
  assert.equal(shelf.featured[0], earlier);
  assert.equal(shelf.recommendations(later)[0], earlier);
});
