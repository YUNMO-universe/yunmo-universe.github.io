/* global hexo */

'use strict';

const fs = require('fs');
const path = require('path');

function packageRoot(packageName) {
  return path.dirname(require.resolve(`${packageName}/package.json`));
}

hexo.extend.generator.register('site_fonts', () => {
  const routes = [];
  const serifRoot = packageRoot('@fontsource-variable/noto-serif-sc');
  const serifFiles = path.join(serifRoot, 'files');

  routes.push({
    path: 'fonts/noto-serif-sc.css',
    data: fs.readFileSync(path.join(serifRoot, 'index.css'))
  });

  for (const file of fs.readdirSync(serifFiles)) {
    routes.push({
      path: `fonts/files/${file}`,
      data: fs.readFileSync(path.join(serifFiles, file))
    });
  }

  const serifDisplay = packageRoot('@fontsource/instrument-serif');
  for (const file of ['instrument-serif-latin-400-normal.woff2', 'instrument-serif-latin-400-italic.woff2']) {
    routes.push({
      path: `fonts/files/${file}`,
      data: fs.readFileSync(path.join(serifDisplay, 'files', file))
    });
  }

  const sansRoot = packageRoot('@fontsource-variable/instrument-sans');
  for (const file of ['instrument-sans-latin-wght-normal.woff2', 'instrument-sans-latin-wght-italic.woff2']) {
    routes.push({
      path: `fonts/files/${file}`,
      data: fs.readFileSync(path.join(sansRoot, 'files', file))
    });
  }

  return routes;
});
