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
const analyticsPath = '_vercel/insights/script.js';
const config = matter(`---\n${fs.readFileSync(path.join(root, '_config.yml'), 'utf8')}\n---`).data;
const files = new Set(fs.readdirSync(output, {recursive:true, withFileTypes:true}).filter(f => f.isFile())
  .map(f => path.relative(output, path.join(f.parentPath, f.name)).replaceAll('\\', '/')));
const dailyPages = [...files].filter(file => /^\d{4}\/\d{2}\/\d{2}\/ai-daily-\d{4}-\d{2}-\d{2}\/index\.html$/.test(file));
const origin = new URL(config.url).origin;
const read = file => fs.readFileSync(path.join(output, file), 'utf8');
const problems = new Set();
const check = (ok, message) => { if (!ok) problems.add(message); };
for (const file of dailyPages) {
  const date = file.match(/ai-daily-(\d{4}-\d{2}-\d{2})/)[1];
  const html = read(file);
  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i)?.[1] || '';
  check(description.startsWith(`AI 日报 ${date}：`) && !/从 \d+ 条内容中筛选出/.test(description),
    `${file}: AI 日报描述应展示该期实际选题，而不是通用条目数`);
}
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
const quick = JSON.parse(read('search.json'));
assert.deepEqual(quick.map(p => p.url), entries.map(p => p.url), '快速搜索与全文搜索文章列表不一致');
for (const [i, row] of quick.entries()) {
  check(!('content' in row), `快速索引包含正文 ${row.url}`);
  if (entries[i].locked) {
    check(row.locked === true && !row.tags && row.description === lockedText, `快速索引包含加密内容 ${row.url}`);
  }
}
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
const sitemapRows = xmlRows('sitemap.xml', 'url');
const sitemap = sitemapRows.map(row => row.loc);
const mapped = new Set(sitemap.map(loc => decodeURIComponent(new URL(loc).pathname)));
const inbound = new Map([...mapped].map(url => [url, 0]));
check(mapped.size === sitemap.length, '站点地图有重复地址');
check(!mapped.has('/404.html'), '站点地图包含 404 页面');
for (const row of entries) {
  check(mapped.has(decodeURIComponent(row.url)) === !row.locked, `站点地图收录规则异常 ${row.url}`);
}
for (const loc of sitemap) {
  const url = new URL(loc);
  const target = decodeURIComponent(url.pathname.slice(1));
  check(url.origin === origin && (files.has(target) || files.has(target + 'index.html')), `站点地图包含失效地址 ${loc}`);
}
for (const url of ['/', '/blog/']) {
  const entry = sitemapRows.find(row => new URL(row.loc).pathname === url);
  check(Boolean(entry), `站点地图缺少 ${url}`);
  check(Boolean(entry) && !entry.lastmod, `站点地图不应以构建时间冒充 ${url} 的更新时间`);
}
// Vercel matches paths case-sensitively, even when building on Windows.
const redirects = require('../../vercel.json').redirects;
const legacyPaths = new Set(redirects.map(rule => decodeURIComponent(rule.source)));
check(legacyPaths.size === redirects.length, '存在重复的历史网址跳转');
for (const rule of redirects) {
  const from = decodeURIComponent(rule.source);
  const to = decodeURIComponent(rule.destination);
  check(!mapped.has(from) && !files.has(from.slice(1).replace(/\/?$/, '/index.html')), `跳转覆盖了现有页面 ${from}`);
  check(rule.permanent && !legacyPaths.has(to) && files.has(to.slice(1) + 'index.html'), `无效的永久跳转 ${from} → ${to}`);
}
for (const tag of Object.keys(config.tag_guides || {})) {
  const route = `${config.tag_dir}/${tag}/`;
  check(mapped.has('/' + route) && read(route + 'index.html').includes('class="haru-guide"'), `专题导读缺失 ${route}`);
}
const home = read('index.html');
check(/<main class="terminal">[\s\S]*?<a [^>]*href="\/projects\/"/.test(home), '光波首页主区域应直达项目页');
const missing = read('404.html');
const sceneCSS = read('css/haru.css');
for (const scene of ['morning','coast','dusk','night']) {
  for (const stem of [scene, scene === 'coast' ? 'mobile' : scene + '-mobile']) {
    const file = `images/haru/${stem}.webp`;
    check(files.has(file) && sceneCSS.includes('/' + file), `首页风景图片或样式缺失 ${file}`);
  }
}
check(missing.includes('haru-missing') && missing.includes('href="/blog/"') && missing.includes('haru-search-trigger'), '404 页面缺少返回博客或搜索入口');
check(home.includes('class="tide"') && home.includes('class="command" href="/blog/"'), '光波主页应直接进入博客');
check(home.includes('href="/about/"') && home.includes('href="/contact/"'), '入口页应提供作者和联系页面入口');
check(home.includes('<title>Moye的日常｜AI 应用、摄影工具与工程笔记</title>') && home.includes('og:title" content="Moye的日常｜AI 应用、摄影工具与工程笔记"'), '入口页标题与分享标题应说明网站主题');
const blogProfile = read('blog/index.html');
check(blogProfile.includes('写工具，也写日记'), '博客侧栏定位应与作者介绍相符');
const projects = read('projects/index.html');
const about = read('about/index.html');
check(files.has('images/haru/shore.webp') && read('css/haru.css').includes('/images/haru/shore.webp'),
  '作者页与博客侧栏应使用站内海岸题图');
check(['og:image', 'twitter:image'].every(key => about.includes(`${key}" content="${origin}/images/haru/shore.webp"`)),
  '关于页分享图应与海岸题图一致');
check(about.includes('写工具，也写日记') && about.includes('href="https://github.com/moye12325"') && config.description.includes('摄影工具'),
  '作者签名、GitHub 主页与全站简介应一致');
for (const id of ['vestige', 'mailmind', 'provider-hub']) {
  const card = projects.match(new RegExp(`<article id="${id}">([\\s\\S]*?)</article>`))?.[1] || '';
  const repo = card.match(/href="(https:\/\/github\.com\/[\w.-]+\/[\w.-]+)"/)?.[1];
  check(repo && ['#', '/commit/', '/issues', '/releases'].every(suffix => card.includes(`href="${repo}${suffix}`)),
    `项目 ${id} 应保留源码、使用说明、贡献、问题和发布入口`);
  check(blogProfile.includes(`href="/projects/#${id}"`), `博客应能直达项目 ${id}`);
  check(about.includes(`href="/projects/#${id}"`), `关于页应直达项目 ${id}`);
}
check(about.includes('href="/guides/dev-environment/"') && about.includes('https://github.com/moye12325/de-ai-flavor'),
  '关于页应连接排错专题与写作工具');
check(home.includes('写工具，也写日记') && home.includes('og:description" content="Moye') && home.includes('Vestige'),
  '首页应说明作者定位并提供项目分享摘要');
const contact = read('contact/index.html');
const journal = read('journal/index.html');
const notes = read('notes/index.html');
check(about.includes('href="/contact/"') && about.includes('Python') && about.includes('AI'), '关于页面应说明定位并提供联系入口');
check(about.includes('关于 Moye：从量子测控到日常工具'), '关于页标题应明确作者与博客主题');
check(about.includes('href="/projects/#mailmind"') && about.includes('深度学习') && about.includes('量子计算'), '作者简介应将真实项目和主要主题相连');
check(contact.includes('href="/projects/"') && contact.includes('问题反馈'), '联系页应区分项目和文章反馈');
check(contact.includes('GitHub Discussions') && contact.includes('公开') && contact.includes('商务'), '联系页面应说明公开渠道和合作方式');
check(contact.includes('<title>') && contact.includes('联系 Moye：文章反馈与项目合作'), '联系页标题应准确说明联系目的，避免过短');
check(contact.includes('href="https://github.com/moye12325/moye12325.github.io/discussions/categories/q-a"'), '联系页应提供可核验的公开渠道');
check(journal.includes('href="/notes/"') && notes.includes('href="/journal/"'), '日记与随笔目录应互相链接，避免随笔页成为孤立的站点地图 URL');
const vscodeGuide = fs.readFileSync(path.join(source, 'vscode清理缓存.md'), 'utf8');
check(vscodeGuide.includes('CachedData') && vscodeGuide.includes('workspaceStorage') && vscodeGuide.includes('不应统称'), 'VS Code 清理指南应区分缓存和用户数据');
const wslGuide = fs.readFileSync(path.join(source, 'WSL2 中 `git pull` 失败的 TLS 握手错误排查与解决.md'), 'utf8');
check(wslGuide.includes('NAT') && wslGuide.includes('中间人') && wslGuide.includes('不能证明'), 'WSL2 TLS 指南应区分网络模式和证书拦截证据');
check(wslGuide.includes('networking') && wslGuide.includes('git-scm.com/docs/git-config'), 'WSL2 TLS 指南应引用官方配置文档');
const githubGuide = fs.readFileSync(path.join(source, 'Github上传下载网络问题.md'), 'utf8');
check(githubGuide.includes('git config --show-origin') && githubGuide.includes('http.sslVerify=false') && githubGuide.includes('git-scm.com/docs/git-config'), 'GitHub 网络指南应避免危险操作并提供官方依据');
check(githubGuide.includes('slug: Github上传下载网络问题') && githubGuide.includes('WSL2 中 Git TLS 失败'), 'GitHub 网络指南应保留原有网址并链接到 WSL2 排错文');
const nginx403 = fs.readFileSync(path.join(source, '部署项目--nginx--403.md'), 'utf8');
check(nginx403.includes('ausearch -m AVC') && nginx403.includes('restorecon') && nginx403.includes('不要用 `setenforce 0`'), 'Nginx 403 指南应从 SELinux 审计定位并保留安全策略');
check(!nginx403.includes('bi.kanes.top') && !nginx403.includes('47.121.116.101') && !nginx403.includes('172.16.105.65'), 'Nginx 403 指南不得包含历史部署域名或 IP');
check(nginx403.includes('chmod -R 755') && nginx403.includes('NGINX 静态内容服务'), 'Nginx 403 指南应说明递归 chmod 风险并引用官方文档');
const certificateAutomation = fs.readFileSync(path.join(source, '让AI-Agent接管HTTPS证书-一次配置永久免维护.md'), 'utf8');
check(certificateAutomation.includes('slug: 让AI-Agent接管HTTPS证书-一次配置永久免维护') && certificateAutomation.includes('DNS-01 验证'), '证书自动化文章应保留旧 permalink 并说明 DNS 验证流程');
check(certificateAutomation.includes('因此 API 凭据必须有相应写权限') && certificateAutomation.includes('不把自动化描述为零维护'), '证书自动化文章应明确 DNS 写权限与维护边界');
check(!certificateAutomation.includes('qiniu.kanes.top') && !certificateAutomation.includes('token 消耗') && !certificateAutomation.includes('永久免维护。'), '证书自动化文章不应暴露旧配置标识或无依据成本/维护承诺');
const spa404 = fs.readFileSync(path.join(source, '前后端分离部署部分页面404.md'), 'utf8');
check(spa404.includes('try_files $uri $uri/ /index.html') && spa404.includes('不要用 SPA fallback 掩盖它'), 'SPA 404 指南应区分前端 history fallback 和 API 路由');
check(!spa404.includes('bi.kanes.top') && !spa404.includes('172.16.105.65') && !spa404.includes('cpolar.cn'), 'SPA 404 指南不得暴露历史部署域名或内部地址');
const troubleshootingHub = read('guides/dev-environment/index.html');
const hubHeadings = troubleshootingHub.match(/<h1\b[^>]*>/gi) || [];
check(hubHeadings.length === 1 && hubHeadings[0].includes('id="开发环境与-Git-排错指南"'),
  '开发环境排错专题应只有一个 H1 并保留原锚点');
check(troubleshootingHub.includes('GitHub HTTPS 连接超时') && troubleshootingHub.includes('WSL2 中 Git TLS') && troubleshootingHub.includes('VS Code 清理缓存'), '开发环境排错专题应按症状链接到三篇已审文章');
check(troubleshootingHub.includes('href="/2024/07/22/Github%E4%B8%8A%E4%BC%A0%E4%B8%8B%E8%BD%BD%E7%BD%91%E7%BB%9C%E9%97%AE%E9%A2%98/"') && troubleshootingHub.includes('href="/2025/06/09/WSL2%20%E4%B8%AD%20%60git%20pull%60%20%E5%A4%B1%E8%B4%A5%E7%9A%84%20TLS%20%E6%8F%A1%E6%89%8B%E9%94%99%E8%AF%AF%E6%8E%92%E6%9F%A5%E4%B8%8E%E8%A7%A3%E5%86%B3/"') && troubleshootingHub.includes('href="/2025/11/25/vscode%E6%B8%85%E7%90%86%E7%BC%93%E5%AD%98/"'), '开发环境排错专题包含失效或错误的文章地址');
for (const file of ['Github上传下载网络问题.md', 'WSL2 中 `git pull` 失败的 TLS 握手错误排查与解决.md', 'vscode清理缓存.md']) {
  check(fs.readFileSync(path.join(source, file), 'utf8').includes('/guides/dev-environment/'), `${file}: 缺少专题回链`);
}
if (files.has('blog/index.html')) {
  const blog = read('blog/index.html');
  check(blog.includes('class="haru-sky"') && blog.includes('class="haru-list"'), '博客首页缺少樱花海岸或文章列表');
  check(blog.includes('href="/blog/#articles"'), '全部文章筛选应返回博客首页');
  if (config.index_generator.per_page && visible.length > config.index_generator.per_page) {
    check(blog.includes('href="/blog/page/2/"'), '博客分页路径错误');
  }
}
check(!/window\.va(?:\?\.)?\(\s*['"]pageview['"]/.test(read('js/haru.js')),
  'Vercel 已自动统计历史记录变化，不应在 Swup 切换时重复上报');
let links = 0;
const html = [...files].filter(file => file.endsWith('.html'));
const archives = new Map();
const publicPaths = entries.map(row => decodeURIComponent(row.url));
const pageTitles = new Set();
const descriptions = new Set();
const indexedLists = /^(archives|blog|topics|tags|categories)\//;
const dailyColumn = `${config.category_dir}/AI日报/`;
check(files.has(`${dailyColumn}index.html`), '缺少 AI 日报专栏首页');
for (const file of html) {
  const base = new URL(file, origin);
  const source = read(file);
  const banner = source.includes('class="haru-sky"');
  const preload = source.indexOf('id="haru-scene-preload"');
  check(banner ? preload > 0 && preload < source.indexOf('<link rel="stylesheet"') : preload === -1,
    `${file}: 仅有风景横幅的页面应在样式表前预加载当前插画`);
  const redirect = source.includes('<meta http-equiv="refresh"');
  const analyticsCount = source.split(`src="/${analyticsPath}"`).length - 1;
  check(analyticsCount === Number(!redirect && process.env.VERCEL_ENV === 'production'),
    `${file}: Vercel Analytics 仅应在生产环境的非跳转页面加载一次`);
  const article = !redirect && /^\d{4}\/\d{2}\/\d{2}\//.test(file);
  if (file === 'blog/index.html' || article) {
    check(source.includes('src="https://cn.vercount.one/js"') && source.includes('id="busuanzi_value_site_uv"') &&
      source.includes('id="busuanzi_value_site_pv"'), `${file}: 缺少 Vercount 站点统计`);
    if (article) check(source.includes('id="busuanzi_value_page_pv"'), `${file}: 缺少文章阅读量`);
  }
  const restricted = file === '404.html' || redirect || source.includes('id="hexo-blog-encrypt"');
  check((source.match(/<html\b/gi) || []).length === 1, `${file}: HTML 文档应只有一个 html 根节点`);
  check((source.match(/<head\b/gi) || []).length === 1, `${file}: HTML 文档应只有一个 head`);
  check((source.match(/<body\b/gi) || []).length === 1, `${file}: HTML 文档应只有一个 body`);
  if (!redirect) {
    check(/<meta name="description" content="[^"\n]+"/.test(source), `${file}: 缺少页面描述`);
    check(source.includes('application/ld+json'), `${file}: 缺少 JSON-LD 结构化数据`);
  }
  for (const bot of ['robots', 'googlebot']) {
    const rules = [...source.matchAll(new RegExp(`<meta name="${bot}" content="([^"]+)"`, 'g'))];
    check(restricted ? rules.length === 1 && rules[0][1] === 'noindex,follow' : rules.every(rule => !rule[1].includes('noindex')), `${file}: ${bot} 收录规则错误`);
  }
  if (indexedLists.test(file)) {
    const description = source.match(/<meta name="description" content="([^"]+)"/)?.[1];
    check(description && description !== config.description && !descriptions.has(description), `${file}: 列表描述缺失或重复`);
    descriptions.add(description);
  }
  const archive = file.match(/^archives\/((?:\d{4}\/)?(?:\d{2}\/)?)(?:page\/\d+\/)?index\.html$/);
  if (archive && !archives.has(archive[1])) archives.set(archive[1], []);
  if (archive) {
    const count = publicPaths.filter(url => url.startsWith('/' + archive[1])).length;
    check(source.includes(`<small>共 ${count} 篇</small>`), `${file}: 归档文章总数错误`);
  }
  if (archive || /^(blog|topics)\//.test(file)) {
    check(source.match(/<h1\b/g)?.length === 1, `${file}: 应有一个主标题`);
    const title = source.match(/<title>\s*([^<]+?)\s*<\/title>/)?.[1];
    check(title && !pageTitles.has(title), `${file}: 分页标题缺失或重复`);
    pageTitles.add(title);
  }
  if (/^\d{4}\//.test(file)) {
    check(source.match(/<h1\b/g)?.length === 1, `${file}: 文章应有一个主标题`);
    const schema = JSON.parse(source.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] || '[]');
    // Existing production permalinks are based on the UTC publication date.
    const published = schema.find(row => row['@type'] === 'BlogPosting')?.datePublished;
    check(published && file.startsWith(published.slice(0, 10).replaceAll('-', '/') + '/'), `${file}: 网址与线上 UTC 发布日期不一致`);
    const crumbs = schema.find(row => row['@type'] === 'BreadcrumbList')?.itemListElement;
    check(crumbs?.[1]?.item === origin + '/blog/', `${file}: 缺少博客面包屑`);
    if (source.includes('class="article-categories ')) {
      check(crumbs?.[2]?.item?.startsWith(`${origin}/${config.category_dir}/`), `${file}: 缺少分类面包屑`);
    }
    for (const {item} of crumbs || []) {
      const target = decodeURIComponent(new URL(item).pathname.slice(1));
      check(files.has(target + 'index.html'), `${file}: 面包屑链接失效 ${target}`);
    }
  }
  const canonical = [];
  let dailySubscriptions = 0;
  const parser = new Parser({onopentag(name, attrs) {
    if (name === 'link' && attrs.rel === 'canonical') canonical.push(attrs.href);
    if (name === 'a' && attrs.href) {
      if (attrs.href === '/daily.xml' && file.startsWith(`${config.category_dir}/`)) {
        dailySubscriptions++;
        check(Object.hasOwn(attrs, 'data-no-swup'), `${file}: 订阅链接应绕过 Swup`);
      }
      try {
        const target = new URL(attrs.href, base);
        if (target.origin === origin) {
          const targetPath = decodeURIComponent(target.pathname);
          if (inbound.has(targetPath)) inbound.set(targetPath, inbound.get(targetPath) + 1);
        }
      } catch {}
    }
    // Redefine 的懒加载图片用 data-src 存真实地址，src 通常是占位图。
    if (name === 'img' || name === 'source') {
      for (const attr of ['src', 'data-src']) {
        if (!attrs[attr]) continue;
        try {
          const url = new URL(attrs[attr], base);
          check(url.hostname !== 'qiniu.kanes.top', `${file}: 图片仍依赖旧七牛域名 ${url.pathname}`);
          if (attr === 'data-src' && url.origin === origin && url.pathname.startsWith('/images/')) {
            links++;
            check(files.has(decodeURIComponent(url.pathname.slice(1))), `${file}: 懒加载图片不存在 ${url.pathname}`);
          }
        } catch { problems.add(`${file}: 图片地址格式错误 ${attrs[attr].slice(0,80)}`); }
      }
    }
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
    if (archive && name === 'a' && /^\d{4}\//.test(href)) archives.get(archive[1]).push('/' + href);
    // Vercel Analytics provides this script route at deploy time when enabled.
    const localPage = files.has(href) || files.has((href && !href.endsWith('/') ? href + '/' : href) + 'index.html');
    check((name === 'script' && href === analyticsPath) || localPage, `${file} → /${href}`);
  }});
  parser.end(source);
  if (file.startsWith(`${config.category_dir}/`)) {
    check(dailySubscriptions === Number(file.startsWith(dailyColumn)),
      `${file}: 仅 AI 日报专栏各页应有一个直达订阅源的链接`);
  }
  if (file.endsWith('index.html') && !/^(intro\/index\.html|page\/\d+\/index\.html|index\.html)$/.test(file)) {
    const expected = origin + '/' + file.slice(0, -'index.html'.length);
    check(canonical.length === 1 && decodeURIComponent(canonical[0]) === expected, `${file}: 规范网址缺失、重复或与实际路径不一致`);
  }
}
check(archives.has(''), '缺少文章归档');
for (const [url, count] of inbound) check(count > 0, `站点地图页面没有站内 HTML 链接指向 ${url}`);
for (const url of publicPaths) {
  const [, year, month] = url.split('/');
  check(archives.has(`${year}/`), `缺少 ${year} 年归档`);
  check(archives.has(`${year}/${month}/`), `缺少 ${year} 年 ${month} 月归档`);
}
for (const [period, paths] of archives) {
  const expected = publicPaths.filter(url => url.startsWith('/' + period));
  assert.deepEqual(paths.sort(), expected.sort(), `归档 ${period || '全部'} 有遗漏、重复或日期错误`);
}
for (const file of ['index.html','blog/index.html','intro/index.html','journal/index.html','series/index.html','projects/index.html','about/index.html','contact/index.html','js/haru-search.js','js/haru-reader.js']) {
  check(files.has(file), `缺少 ${file}`);
}
assert.equal(problems.size, 0, [...problems].slice(0, 15).join('\n'));
console.log(`[haru] ${posts.length} 篇文章，${entries.length} 条搜索结果，${html.length} 个页面，${links} 个站内链接与资源引用，XML 与文章元数据检查通过。`);
