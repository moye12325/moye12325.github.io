'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { SaxesParser } = require('saxes');
const { decodeXML } = require('entities');
const { library, indexXML, feed, summary, lockedText } = require('./content');

const config = { url:'https://example.test', title:'测试 & 日记', index_generator:{path:'blog/'} };
const post = (title, fields = {}) => ({ title, path:title + '/', content:'<p>测试 &amp; 正文</p>',
  date:{toDate:() => new Date(0), format:() => '2025'}, tags:[], categories:[{name:'AI'}], ...fields });
const locked = post('锁定', { password:true, content:'PRIVATE_BODY', description:'PRIVATE_SUMMARY', tags:[{name:'PRIVATE_TAG'}] });
const daily = post('日报', { hidden:true, categories:[{name:'AI日报'}] });
const hidden = post('私人笔记', {hidden:true});
const normal = post('测试文章');
const all = [locked, daily, hidden, normal];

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
