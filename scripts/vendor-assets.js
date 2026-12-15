/* global hexo */

'use strict';

const fs = require('fs');
const path = require('path');

function packageFile(packageName, file) {
  const packageRoot = path.dirname(require.resolve(`${packageName}/package.json`));
  return fs.readFileSync(path.join(packageRoot, file));
}

hexo.extend.generator.register('site_vendor_assets', () => {
  const routes = [
    {
      path: 'lib/font-awesome/css/all.min.css',
      data: packageFile('@fortawesome/fontawesome-free', 'css/all.min.css')
    }
  ];

  for (const font of ['fa-brands-400.woff2', 'fa-regular-400.woff2', 'fa-solid-900.woff2', 'fa-v4compatibility.woff2']) {
    routes.push({
      path: `lib/font-awesome/webfonts/${font}`,
      data: packageFile('@fortawesome/fontawesome-free', `webfonts/${font}`)
    });
  }

  routes.push({
    path: 'lib/hexo-generator-searchdb/dist/search.js',
    data: packageFile('hexo-generator-searchdb', 'dist/search.js')
  });

  return routes;
});
