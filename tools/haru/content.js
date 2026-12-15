'use strict';
const { stripHTML, escapeHTML } = require('hexo-util');
const { decodeHTML } = require('entities');

const lockedText = '这篇文章需要密码才能阅读。';
const names = list => list?.map(item => item.name) || [];
const isDaily = post => names(post.categories).includes('AI日报');
const isPublic = post => !post.hidden && !isDaily(post);
const plain = html => decodeHTML(stripHTML(String(html || '')
  .replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/<\/(p|li|h[1-6]|pre|tr)>/gi, ' '))).replace(/\s+/g, ' ').trim();
const summary = post => post.password ? lockedText : plain(post.description || post.excerpt || post.content).slice(0, 160);
const xml = value => escapeHTML(String(value || '').replace(/[^\x09\x0a\x0d\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, ''));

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
module.exports = { indexXML, searchRows, feed, library, summary, isDaily, isPublic, essay, lockedText };
