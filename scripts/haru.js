'use strict';
const fs = require('node:fs');
const path = require('node:path');

// Override just these Redefine partials after Hexo has loaded the npm theme.
const root = path.join(hexo.base_dir, 'themes/haru/layout');
hexo.extend.filter.register('before_generate', function () {
  for (const name of ['components/header/navbar', 'pages/home/home-banner', 'pages/home/home-content']) {
    const file = `${name}.ejs`;
    this.theme.setView(file, fs.readFileSync(path.join(root, file), 'utf8'));
  }
});
hexo.extend.injector.register('head_end', '<link rel="stylesheet" href="/css/haru.css">');
hexo.extend.injector.register('body_end', '<script src="/js/haru.js" defer></script>');
