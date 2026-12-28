'use strict';
const fs = require('node:fs');
const path = require('node:path');
const paginate = require('hexo-pagination');
const { library, indexXML, searchRows, feed, summary, metadataSummary, isDaily, isPublic, essay, tagGuides, listingMeta, articleHeadings } = require('../tools/haru/content');
const { icons, cards, cardPath } = require('../tools/haru/assets');
const { analyticsSnippet } = require('../tools/haru/analytics');
const layout = path.join(hexo.base_dir, 'themes/haru/layout');
const theme = path.join(hexo.base_dir, 'node_modules/hexo-theme-redefine/layout');
// The hosted script tracks initial loads and Swup history changes automatically.
const vercelAnalyticsSnippet = analyticsSnippet();
let catalog;

// Production URLs were created on UTC builders. Only give the permalink
// formatter a UTC date, leaving the article and its display timezone intact.
hexo.extend.filter.register('post_permalink', post => {
  if (post.__permalink || post.date.isUTC()) return post;
  return Object.create(post, {date: {value: post.date.clone().utc()}});
}, 5);

// Keep upstream article markup, comments, TOC and plugins. Fail loudly if a
// Redefine update moves one of the places where Haru inserts a partial.
function extendView(hexo, name, edits) {
  let view = fs.readFileSync(path.join(theme, name + '.ejs'), 'utf8');
  for (const [anchor, replacement] of edits) {
    const updated = view.replace(anchor, replacement);
    if (view === updated) throw Error(`Cannot extend Redefine ${name}: ${anchor}`);
    view = updated;
  }
  hexo.theme.setView(name + '.ejs', view);
}

hexo.extend.filter.register('before_generate', function () {
  for (const file of fs.readdirSync(layout, {recursive:true}).filter(f => f.endsWith('.ejs'))) {
    const name = file.replaceAll('\\', '/');
    const source = fs.readFileSync(path.join(layout, file), 'utf8');
    // `intro.ejs` is a complete HTML document, not a fragment for Redefine's
    // outer layout. EJS view files do not parse front matter, so explicitly
    // mark this view as layout-free to avoid nesting two HTML documents at `/`.
    this.theme.setView(name, name === 'intro.ejs'
      ? { layout: false, _content: source }
      : source);
  }
  extendView(this, 'components/header/head', [
    ['<!-- Completely eliminate flash of wrong theme -->', `<%- partial('components/header/scene') %>\n    $&`],
    [/<!--- Fontawesome Part-->[\s\S]*?(?=<\/head>)/, '<link rel="stylesheet" href="/css/haru-icons.css">\n'],
    ["twitter_card: 'summary'", "twitter_card: 'summary_large_image'"],
    ['<%- generateMeta(theme, page) %>', `<% const listing = haruListingMeta(page);
        const missing = page.path === '404.html';
        const restricted = page.password || missing; %>
    <% if (!restricted) { %>$&<% } %>`],
    [/content="index,follow"/g, `content="<%= restricted ? 'noindex,follow' : 'index,follow' %>"`],
    ['description: ogDescription,', `title: listing?.title || (missing ? '没有找到这个页面' : page.title),
            description: listing?.description || (missing ? '这个地址没有对应的页面，可以返回博客或搜索文章。' : ogDescription),`],
    [/let title = page.title;[\s\S]*?(?=\s*%>\s*<title>)/, `const title = listing?.title || (missing ? '没有找到这个页面' : __(page.title));`],
    ["<%- renderCSS('fonts/Chillax/chillax.css') %>", ''],
  ]);
  // Only Redefine pages need the shared navigation and reader handlers.
  extendView(this, 'layout', [
    ['</body>', '<script src="/js/haru.js" defer></script>\n</body>']
  ]);
  // The standalone landing page has no #swup container.
  extendView(this, 'components/footer/footer', [
    ['<a href="<%= config.root %>">', '<a href="<%= config.root %>" data-no-swup>'],
    ['<script <%= theme.global.single_page', '<script async <%= theme.global.single_page']
  ]);
  extendView(this, 'components/scripts', [
    [/^.*(?:moment-with-locales|layouts\/essays\.js).*$/gm, '']
  ]);
  // Hidden posts have no public tag pages. Preserve their labels as text.
  const tags = ['<a href="<%- url_for(tag.path) %>">', '<% if (page.hidden) { %><span><% } else { %>$&<% } %>'];
  const endTag = ['<%= tag.name %></a>', '<%= tag.name %><% if (page.hidden) { %></span><% } else { %></a><% } %>'];
  extendView(this, 'pages/post/article-info', [
    tags, endTag, ['articleObject.updated !== articleObject.date', '+articleObject.updated !== +articleObject.date']
  ]);
  extendView(this, 'pages/post/article-content', [
    tags, endTag,
    ['<%- page.content %>', '<%- haruArticleHeadings(page.content) %>'],
    ['<div class="article-content markdown-body', `<%- partial('pages/post/reader') %>\n\t\t$&`],
    ['<%- articleRecommendationGenerator(page) %>', `<%- partial('pages/post/more') %>`],
  ]);
  extendView(this, 'pages/tag/tags', [
    [/site\.tags/g, 'haru().tags'], ['tagcloud({', 'tagcloud(haru().tags, {']
  ]);
  extendView(this, 'utils/posts-list', [
    ['<%= post.title %>', '<% if (post.password) { %><span class="haru-lock">加密</span><% } %>$&']
  ]);
  for (const type of ['category', 'tag']) {
    extendView(this, `pages/${type}/${type}-detail`, [
      [`<div class="${type}-name">`, `<h1 class="${type}-name">`], ['</div>', `</h1>
      <% if (page.category === 'AI日报') { %>
        <aside class="haru-guide">
          <a href="/daily.xml" data-no-swup><i class="fa-regular fa-rss" aria-hidden="true"></i> 订阅 AI 日报（RSS）</a>
          <p>复制链接到 RSS 阅读器，只接收每日 AI 资讯，不含博客文章。</p>
        </aside>
      <% } %>
      <% if (page.tag && page.current === 1 && Object.hasOwn(haru().guides, page.tag)) { %>
        <%- partial('pages/haru/guide', {guide:haru().guides[page.tag]}) %>
      <% } %>`]
    ]);
  }
  extendView(this, 'pages/page-template', [
    // The guide already has an anchored Markdown H1. Keep it for inbound links.
    ['<% if (!pageData) { %>', `<% if (!pageData && page.path !== 'guides/dev-environment/index.html') { %>`],
    ['<div class="page-template-content markdown-body">', `<% if (['series','journal','notes','about','projects','contact'].includes(page.haru)) { %>
      <%- partial('pages/haru/' + page.haru) %>
    <% } else { %>$&`],
    ['<div class="page-template-comments">', '<% } %>\n\t$&']
  ]);
  const posts = this.locals.get('posts').sort('-date').toArray().filter(isPublic);
  catalog = library(posts, this.config.index_generator.path);
  catalog.guides = tagGuides(this.config.tag_guides, posts);
  catalog.archiveYears = new Map();
  for (const post of posts) {
    const year = post.date.format('YYYY');
    const month = post.date.format('MM');
    if (!catalog.archiveYears.has(year)) catalog.archiveYears.set(year, new Map());
    const months = catalog.archiveYears.get(year);
    months.set(month, (months.get(month) || 0) + 1);
  }
  const publicTags = new Set(posts.flatMap(post => post.tags.map(tag => tag.name)));
  catalog.tags = this.locals.get('tags').filter(tag => publicTags.has(tag.name));
  for (const post of posts) {
    if (post.password) {
      post.sitemap = false;
      post.description = post.og_description = summary(post);
      post.og_image = '/images/haru/coast.webp';
    } else {
      // Normalize weak legacy descriptions at generation time without rewriting
      // 245 source files. Good editorial copy is preserved; short fragments and
      // bare URLs use the opening paragraph as the search/social description.
      post.description = post.og_description = metadataSummary(post);
      if (!post.og_image) post.og_image = post.cover || post.thumbnail || post.banner || '/' + cardPath(post);
    }
  }
  // Hidden AI daily posts intentionally stay out of the main lists and site
  // search, but remain indexable and reachable from daily.xml. Give their
  // individual pages a description based on the actual headlines.
  for (const post of this.locals.get('all_posts').sort('-date').toArray().filter(isDaily)) {
    post.description = post.og_description = metadataSummary(post);
  }
}, 30);
hexo.extend.helper.register('haru', () => catalog);
hexo.extend.helper.register('haruSummary', summary);
hexo.extend.helper.register('haruListingMeta', page => listingMeta(page, catalog.guides));
hexo.extend.helper.register('haruArticleHeadings', articleHeadings);
hexo.extend.helper.register('haruDated', p => !p.password && isPublic(p) && !essay(p) && !p.expires &&
  Date.now() - +p.updated > 2 * 365.25 * 86400000 && /配置|部署|安装|教程|环境|版本|开发|迁移|报错|实战|API/i.test(p.title));

hexo.extend.generator.register('haru', async function (locals) {
  const posts = locals.posts.sort('-date').toArray().filter(isPublic);
  const all = this.locals.get('all_posts').sort('-date').toArray();
  const routes = [
    {path:'index.html', layout:'intro', data:{
      title: this.config.title + '｜AI 应用、摄影工具与工程笔记',
      description: 'Moye 的个人主页。用 Vestige 挑照片，用 MailMind 整理邮件，用 Codex Provider Hub 切换模型服务。这里也写 Python 排错笔记和日记。'
    }},
    {path:'css/haru-icons.css', data:icons()},
    {path:'search.json', data:JSON.stringify(searchRows(posts))},
    {path:'search.xml', data:indexXML(posts)},
    {path:'rss.xml', data:feed(this.config, posts, false)},
    {path:'daily.xml', data:feed(this.config, all, true)}
  ];
  // Static redirects also work on GitHub Pages and the local preview server.
  const redirect = (from, to) => routes.push({path:from, data:`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex,follow">
  <meta name="googlebot" content="noindex,follow">
  <meta name="referrer" content="no-referrer">
  <title>页面已移动 · ${this.config.title}</title>
  <link rel="icon" href="${this.theme.config.defaults.favicon}">
  <link rel="canonical" href="${new URL(to, this.config.url).href}">
  <meta http-equiv="refresh" content="0;url=${to}">
</head>
<body><a href="${to}">继续访问</a></body>
</html>`});
  redirect('intro/', '/');
  const { path:blogPath, per_page:perPage } = this.config.index_generator;
  for (let i = 2; perPage && i <= Math.ceil(posts.length / perPage); i++) {
    redirect(`page/${i}/`, `/${blogPath}page/${i}/`);
  }
  for (const group of catalog.groups.filter(g => g.test)) {
    routes.push(...paginate(group.path.slice(1), posts.filter(group.test), {
      perPage:this.config.index_generator.per_page, layout:'index',
      data:{ __index:true, topic:group.id, title:group.label }
    }));
  }
  const needsCard = posts.filter(p => !p.password && p.og_image === '/' + cardPath(p));
  routes.push(...await cards(needsCard, this.config.title));
  return routes;
});
hexo.extend.injector.register('head_end', `<link rel="stylesheet" href="/css/haru.css">
<link rel="alternate" type="application/rss+xml" title="博客文章" href="/rss.xml">
<link rel="alternate" type="application/rss+xml" title="AI 日报" href="/daily.xml">
${vercelAnalyticsSnippet}`);
