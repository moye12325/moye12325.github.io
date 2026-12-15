'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

// Use the same small monochrome icon set on all pages, including Swup visits.
function icons() {
  const dir = path.dirname(require.resolve('lucide-static/package.json'));
  const aliases = {
    'circle-notch': 'loader-circle', spinner: 'loader', 'pen-nib': 'pen-tool',
    'magnifying-glass': 'search', 'magnifying-glass-plus': 'zoom-in', 'magnifying-glass-minus': 'zoom-out',
    bars: 'menu', bilibili: 'tv-minimal-play', cog: 'settings', times: 'x', 'angle-right': 'chevron-right',
    'angle-left': 'chevron-left', 'arrow-up-right': 'arrow-up-right', hashtag: 'hash', 'pen-fancy': 'pen-line',
    indent: 'list-tree', brightness: 'sun', outdent: 'list-tree', comments: 'messages-square', 'list-ul': 'list', 'angle-up': 'chevron-up'
  };
  const direct = 'house book-open chevron-down newspaper folder link user moon sun arrow-down arrow-up keyboard arrow-right calendar-days folder-open github music tag wrench folders tags eye chevron-left chevron-right rss lock timer x check copy list'.split(' ');
  for (const name of direct) aliases[name] = name;
  const license = fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8');
  const rules = Object.entries(aliases).map(([name, file]) => {
    const svg = fs.readFileSync(path.join(dir, 'icons', file + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim();
    return `.fa-${name}{--icon:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`;
  });
  return `/*! ${license} */\n.fa-regular,.fa-solid,.fa-brands{display:inline-block;font-style:normal;line-height:1}
  :is(.fa-regular,.fa-solid,.fa-brands)::before{content:'';display:inline-block;background:currentColor;mask:var(--icon) center/contain no-repeat;width:1em;height:1em;vertical-align:-.125em}
  .fa-spin{animation:haru-spin 1s linear infinite}@keyframes haru-spin{to{transform:rotate(360deg)}}\n${rules.join('\n')}`;
}

function cardPath(post) {
  const id = createHash('sha256').update(post.path).digest('hex').slice(0, 16);
  return `images/share/${id}.jpg`;
}

async function cards(posts, siteName) {
  const font = require.resolve('@fontsource/noto-sans-sc/files/noto-sans-sc-chinese-simplified-600-normal.woff2');
  if (!GlobalFonts.has('Haru') && !GlobalFonts.registerFromPath(font, 'Haru')) throw Error('Cannot load share card font');
  const coast = await loadImage(path.join(__dirname, '../../source/images/haru/mobile.webp'));
  const canvas = createCanvas(1200, 630);
  const ctx = canvas.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 860, 0);
  bg.addColorStop(0, '#f8fbff');
  bg.addColorStop(.56, '#eef7ff');
  bg.addColorStop(1, '#eef7ff00');
  return posts.map(post => {
    ctx.drawImage(coast, 218, 0, 982, 630);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 860, 630);
    ctx.fillStyle = '#df588c';
    ctx.fillRect(72, 87, 48, 7);
    ctx.font = '32px Haru';
    ctx.fillStyle = '#3968a4';
    ctx.fillText(siteName, 140, 102);
    ctx.font = '54px Haru';
    ctx.fillStyle = '#18335d';
    const lines = [''];
    for (const ch of post.title.replaceAll('`', '')) {
      if (!/[）)、。？！：，】]/.test(ch) && ctx.measureText(lines.at(-1) + ch).width > 600) {
        if (lines.length === 4) { lines[3] += '…'; break; }
        lines.push('');
      }
      lines[lines.length - 1] += ch;
    }
    lines.forEach((line, i) => ctx.fillText(line.trim(), 70, 328 + 76 * (i - (lines.length - 1) / 2)));
    ctx.font = '28px Haru';
    ctx.fillStyle = '#3968a4';
    ctx.fillText(`${post.categories.last()?.name || ''}   /   ${post.date.format('YYYY.MM.DD')}`, 72, 548);
    return {path: cardPath(post), data: canvas.toBuffer('image/jpeg', 84)};
  });
}
module.exports = { cards, cardPath, icons };
