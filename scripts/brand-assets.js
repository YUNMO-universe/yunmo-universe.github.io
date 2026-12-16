/* global hexo */

'use strict';

const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

function renderSvg(filename, width) {
  const file = path.join(hexo.base_dir, 'brand', filename);
  const svg = fs.readFileSync(file, 'utf8');
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: false }
  });
  return resvg.render().asPng();
}

hexo.extend.generator.register('brand_assets', () => [
  { path: 'images/avatar.png', data: renderSvg('avatar.svg', 512) },
  { path: 'images/mark.png', data: renderSvg('avatar.svg', 128) },
  { path: 'images/icon-192.png', data: renderSvg('avatar.svg', 192) },
  { path: 'images/icon-512.png', data: renderSvg('avatar.svg', 512) },
  { path: 'images/apple-touch-icon.png', data: renderSvg('avatar.svg', 180) },
  { path: 'images/favicon-32x32.png', data: renderSvg('avatar.svg', 32) },
  { path: 'images/favicon-16x16.png', data: renderSvg('avatar.svg', 16) },
  { path: 'images/og-cover.png', data: renderSvg('og-cover.svg', 1200) }
]);
