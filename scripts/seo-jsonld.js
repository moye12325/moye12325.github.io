// Inject JSON-LD structured data before </head>.
// Keep the schema deliberately small and truthful: the site is a personal blog,
// so pages describe the author and the actual page rather than inventing an
// organization, ratings, or other search features.
"use strict";

hexo.extend.filter.register("after_render:html", function (str, data) {
  if (typeof str !== "string" || !str.includes("</head>")) return str;

  const ctx = this;
  const page = (data && data.page) || {};
  const outPath = String((data && data.path) || page.path || "");
  const siteUrl = String(ctx.config.url).replace(/\/+$/, "");
  const siteName = (ctx.theme.info && ctx.theme.info.title) || ctx.config.title || "Blog";
  const authorName = ctx.config.author || (ctx.theme.info && ctx.theme.info.author) || siteName;
  const language = ctx.config.language || "zh-CN";
  const isPost = /^\d{4}\/\d{2}\/\d{2}\//.test(outPath);
  const isNotFound = outPath === "404.html" || page.path === "404.html";

  function absUrl(value) {
    if (!value) return null;
    if (/^https?:\/\//i.test(String(value))) return String(value);
    return siteUrl + (String(value).startsWith("/") ? value : "/" + value);
  }

  function pageUrl() {
    const candidate = page.permalink || (data && data.url) || siteUrl + "/" + outPath.replace(/^\/+/, "");
    return String(candidate).replace(/index\.html$/, "");
  }

  const canonical = pageUrl();
  const title = page.title || (isNotFound ? "没有找到这个页面" : siteName);
  const description = page.description || page.summary || ctx.config.description || "";
  const github = ctx.theme.config?.home_banner?.social_links?.links?.github;
  const author = {
    "@type": "Person",
    "@id": siteUrl + "/#/author",
    name: authorName,
    ...(github ? { sameAs: [github] } : {})
  };
  const schemas = [{
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": siteUrl + "/#/website",
    name: siteName,
    url: siteUrl + "/",
    inLanguage: language,
    ...(github ? { sameAs: [github] } : {})
  }];

  if (!isNotFound) {
    const type = isPost ? "WebPage" :
      outPath === "about/index.html" ? "AboutPage" :
      outPath === "contact/index.html" ? "ContactPage" : "WebPage";
    schemas.push({
      "@context": "https://schema.org",
      "@type": type,
      "@id": canonical + "#webpage",
      name: title,
      url: canonical,
      description,
      inLanguage: language,
      isPartOf: { "@id": siteUrl + "/#/website" },
      ...(type === "AboutPage" ? { mainEntity: author } : {})
    });
  }

  if (isPost) {
    let image = page.og_image || null;
    if (!image && typeof page.content === "string") {
      const match = page.content.match(/<img[^>]+src=["']([^"']+)/i);
      if (match) image = match[1];
    }
    if (!image && ctx.theme.config?.global?.open_graph?.image) {
      image = ctx.theme.config.global.open_graph.image;
    }
    image = absUrl(image);

    const keywords = [];
    if (page.tags && typeof page.tags.forEach === "function") {
      page.tags.forEach(tag => {
        if (tag == null) return;
        keywords.push(typeof tag === "string" ? tag : tag.name || String(tag));
      });
    }
    const blogPosting = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": canonical + "#article",
      headline: title,
      description,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      author,
      publisher: author,
      inLanguage: language,
      datePublished: page.date?.toISOString?.(),
      dateModified: (page.updated || page.date)?.toISOString?.()
    };
    if (image) blogPosting.image = image;
    if (keywords.length) blogPosting.keywords = keywords.join(", ");
    if (page.categories?.first) blogPosting.articleSection = page.categories.first().name;
    schemas.push(blogPosting);

    const crumbs = [
      { name: "首页", item: siteUrl + "/" },
      { name: "博客", item: absUrl(ctx.config.index_generator.path) }
    ];
    const category = page.categories?.first?.() || page.categories?.[0];
    if (category?.name && category.path) crumbs.push({ name: category.name, item: absUrl(category.path) });
    crumbs.push({ name: title, item: canonical });
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.item
      }))
    });
  }

  // Redefine's autoCanonical lowercases paths. Keep the generated URL exactly
  // as Hexo produced it because existing permalinks contain case-sensitive
  // slugs such as LSTM, SSD, GitHub, and PyTorch.
  str = str.replace(/<link rel="canonical" href="[^"]*"/, '<link rel="canonical" href="' + canonical + '"');
  const json = JSON.stringify(schemas).replace(/</g, "\\u003c");
  return str.replace("</head>", '<script type="application/ld+json">' + json + "</script></head>");
}, 20);
