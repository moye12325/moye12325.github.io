'use strict';
const { stripHTML, escapeHTML } = require('hexo-util');
const { decodeHTML } = require('entities');
const { Parser } = require('htmlparser2');

const lockedText = '这篇文章需要密码才能阅读。';
const names = list => list?.map(item => item.name) || [];
const isDaily = post => names(post.categories).includes('AI日报');
const isPublic = post => !post.hidden && !isDaily(post);
const plain = html => decodeHTML(stripHTML(String(html || '')
  .replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/<\/(p|li|h[1-6]|pre|tr)>/gi, ' '))).replace(/\s+/g, ' ').trim();
const summary = post => post.password ? lockedText : plain(post.description || post.excerpt || post.content).slice(0, 160);

// Search snippets are more useful when a legacy front matter description is a
// URL, a fragment, or only a few words. Keep good editorial descriptions, but
// fall back to the rendered opening paragraph for weak metadata.
const metadataSummary = post => {
  if (post.password) return lockedText;
  if (isDaily(post)) {
    const date = plain(post.title).match(/\d{4}-\d{2}-\d{2}/)?.[0] || post.date?.format?.('YYYY-MM-DD');
    const prefix = `${date ? `AI 日报 ${date}` : 'AI 日报'}：`;
    const headlines = [...String(post.content || post.excerpt || '').matchAll(
      /<a\b[^>]*href=["']#item-[^"']+["'][^>]*>([\s\S]*?)<\/a>/gi
    )].map(([, headline]) => plain(headline)
      .replace(/\s*⭐️?\s*\d+(?:\.\d+)?\/10\s*$/u, '')
      .trim()).filter(Boolean);
    const selected = [];
    for (const headline of headlines) {
      const next = `${prefix}${[...selected, headline].join('；')}。`;
      if ([...next].length > 160) break;
      selected.push(headline);
      if (selected.length === 3) break;
    }
    if (selected.length) return `${prefix}${selected.join('；')}。`;
  }
  const explicit = plain(post.description);
  if (explicit.length >= 50 && !/^https?:\/\//i.test(explicit)) return explicit.slice(0, 160);
  const body = plain(post.content || post.excerpt);
  const title = plain(post.title);
  const withoutTitle = title && body.startsWith(title) ? body.slice(title.length).trim() : body;
  return (withoutTitle || body || explicit || title).slice(0, 160);
};
const xml = value => escapeHTML(String(value || '').replace(/[^\x09\x0a\x0d\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, ''));

function tagGuides(guides = {}, posts) {
  const sources = new Map(posts.filter(p => isPublic(p) && !p.password).map(p => [p.source, p]));
  return Object.fromEntries(Object.entries(guides).map(([tag, guide]) => {
    const links = guide.steps.map(([file, label]) => {
      const post = sources.get('_posts/' + file);
      if (!post || !names(post.tags).includes(tag)) throw Error(`${tag} 导读缺少公开文章：${file}`);
      return { label, path:post.path };
    });
    return [tag, { ...guide, links }];
  }));
}

function listingMeta(page, guides = {}) {
  if (!page.posts) return;
  if (page.tag && Object.hasOwn(guides, page.tag) && !(page.current > 1)) return guides[page.tag];
  let title = '博客';
  if (page.tag) title = `标签「${page.tag}」`;
  else if (page.category) title = `分类「${page.category}」`;
  else if (page.topic) title = `${page.title}文章`;
  else if (page.archive) {
    const period = [page.year && `${page.year} 年`, page.month && `${page.month} 月`].filter(Boolean);
    title = [...period, '文章归档'].join(' ');
  }
  if (page.current > 1) title += ` · 第 ${page.current} 页`;
  const titles = page.posts.filter(p => !p.password).slice(0, 3).map(p => `《${plain(p.title)}》`);
  const description = titles.length ? `${title}，本页收录${titles.join('、')}。` : `${title}，按发布时间浏览文章。`;
  return {title, description};
}

// The post title already occupies h1. Shift contiguous levels into the first
// available gap without reserializing the HTML or changing any fragment IDs.
function articleHeadings(html) {
  if (!/<h1\b/i.test(html)) return html;
  const offsets = [];
  const levels = new Set();
  function record(name, prefix) {
    if (!/^h[1-6]$/.test(name)) return;
    const level = Number(name[1]);
    levels.add(level);
    offsets.push([parser.startIndex + prefix, level]);
  }
  const parser = new Parser({
    onopentag(name) { record(name, 2); },
    onclosetag(name, implied) { if (!implied) record(name, 3); }
  });
  parser.end(html);
  let gap = 1;
  while (gap < 6 && levels.has(gap)) gap++;
  let result = '', start = 0;
  for (const [index, level] of offsets) {
    if (level >= gap) continue;
    result += html.slice(start, index) + (level + 1);
    start = index + 1;
  }
  return result + html.slice(start);
}

function searchRows(posts, full = false) {
  return posts.filter(isPublic).map(post => {
    const fields = { title: post.title, url: '/' + post.path, description: summary(post) };
    if (post.password) fields.locked = true;
    else {
      fields.tags = [...names(post.categories), ...names(post.tags)].join(' ');
      if (full) fields.content = plain(post.content);
    }
    return fields;
  });
}

function indexXML(posts) {
  const entries = searchRows(posts, true).map(fields => {
    return '<entry>' + Object.entries(fields).map(([key, text]) => `<${key}>${xml(text)}</${key}>`).join('') + '</entry>';
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<search>\n${entries.join('\n')}\n</search>`;
}

function feed(config, posts, daily) {
  const title = config.title + (daily ? ' · AI 日报' : '');
  const home = new URL(daily ? '/categories/AI日报/' : config.index_generator.path, config.url).href;
  const items = posts.filter(p => !p.password && (daily ? isDaily(p) : isPublic(p))).slice(0, 30).map(p => {
    const href = xml(new URL('/' + p.path, config.url).href);
    return `<item><title>${xml(p.title)}</title><link>${href}</link><guid>${href}</guid><pubDate>${p.date.toDate().toUTCString()}</pubDate><description>${xml(summary(p))}</description></item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${xml(title)}</title><link>${xml(home)}</link><description>${xml(daily ? '每日 AI 资讯' : config.description || title)}</description>\n${items.join('\n')}\n</channel></rss>`;
}

const sectionNames = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十'];
const series = [
  { id: 'algorithms', title: '数据结构与算法', order: p => Number(p.title.match(/^(0\d(?:\.\d+)?)\.?\s/)?.[1]) },
  { id: 'leetcode', title: 'LeetCode 题解', order: p => Number(p.title.match(/^leetcode\s*(\d+)/i)?.[1]) },
  { id: 'deep-learning', title: '跟李沐学深度学习', order: p => {
    const section = p.title.match(/李沐-第(.+?)节/)?.[1];
    return sectionNames.indexOf(section) + 1 || NaN;
  } },
  { id: 'quantum', title: '量子计算笔记', order: p => quantum(p) ? 1 : NaN }
];
const has = (post, pattern) => pattern.test([post.title, ...names(post.categories), ...names(post.tags)].join(' '));
const quantum = post => has(post, /量子|qiskit|qubit/i);
const essay = post => names(post.categories).includes('随笔');
const groups = [
  { id: '', label: '全部' },
  { id: 'tech', label: '技术', test: p => !essay(p) },
  { id: 'notes', label: '随笔', test: essay },
  { id: 'quantum', label: '量子计算', test: quantum },
  { id: 'ai', label: 'AI', test: p => has(p, /\b(ai|llm|gpt|pytorch|codex|bert)\b|深度学习|机器学习|人工智能|神经网络|大模型/i) }
];

function library(posts, blogPath = 'blog/') {
  const filters = groups.filter(g => !g.test || posts.some(g.test))
    .map(group => ({ ...group, path: group.id ? `/topics/${group.id}/` : '/' + blogPath }));
  const visible = posts.filter(p => isPublic(p) && !p.password);
  const collections = series.map(({id, title, order}) => ({ id, title,
    posts: visible.filter(p => Number.isFinite(order(p))).sort((a,b) => order(a) - order(b) || a.date - b.date)
  })).filter(s => s.posts.length);
  const defaults = [/^一文读懂 LLM 与 Jev$/, /^PyTorch .*转 ONNX/, /^双线博客架构/];
  const featured = [...new Set([...visible.filter(p => p.featured === true),
    ...defaults.map(re => visible.find(p => re.test(p.title))), ...visible])].filter(Boolean).slice(0, 3);
  const journal = visible.filter(p => /^记录\s*\d{4}\s*年第\s*\d+\s*天/.test(p.title) || p.journal === true);
  const years = Map.groupBy(visible, p => p.date.format('YYYY'));
  const indexed = visible.map(post => ({post, tags: names(post.tags), categories: names(post.categories),
    terms: new Set(post.title.toLowerCase().match(/[a-z]{2,}/g)) }));
  for (const row of indexed) {
    for (const match of row.post.title.matchAll(/(?=([\u4e00-\u9fff]{2}))/g)) row.terms.add(match[1]);
  }
  function recommendations(page) {
    const current = indexed.find(row => row.post.path === page.path);
    if (!current) return [];
    const scored = indexed.filter(row => row !== current).map(row => ({ post: row.post,
      score: row.categories.filter(c => current.categories.includes(c)).length * 3 +
        row.tags.filter(t => current.tags.includes(t)).length * 5 +
        [...row.terms].filter(t => current.terms.has(t)).length * 2
    }));
    return scored.filter(row => row.score > 0).sort((a,b) => b.score - a.score).slice(0, 3).map(row => row.post);
  }
  return { collections, featured, journal, notes:visible.filter(essay), years, groups: filters, recommendations };
}
module.exports = { indexXML, searchRows, feed, library, summary, metadataSummary, isDaily, isPublic, essay, lockedText, tagGuides, listingMeta, articleHeadings };
