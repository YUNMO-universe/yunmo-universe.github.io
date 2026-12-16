/* global hexo */

'use strict';

const fs = require('fs');
const path = require('path');

function packageRoot(packageName) {
  return path.dirname(require.resolve(`${packageName}/package.json`));
}

const fontSpecs = [
  {
    package: '@fontsource-variable/space-grotesk',
    family: 'Space Grotesk Variable',
    style: 'normal',
    weight: '300 700',
    file: 'space-grotesk-latin-wght-normal.woff2'
  },
  {
    package: '@fontsource-variable/jetbrains-mono',
    family: 'JetBrains Mono Variable',
    style: 'normal',
    weight: '100 800',
    file: 'jetbrains-mono-latin-wght-normal.woff2'
  },
  {
    package: '@fontsource-variable/instrument-sans',
    family: 'Instrument Sans Variable',
    style: 'normal',
    weight: '400 700',
    file: 'instrument-sans-latin-wght-normal.woff2'
  },
  {
    package: '@fontsource-variable/instrument-sans',
    family: 'Instrument Sans Variable',
    style: 'italic',
    weight: '400 700',
    file: 'instrument-sans-latin-wght-italic.woff2'
  }
];

hexo.extend.generator.register('site_fonts', () => {
  const routes = [];
  const blocks = [];

  for (const spec of fontSpecs) {
    const root = packageRoot(spec.package);
    routes.push({
      path: `fonts/files/${spec.file}`,
      data: fs.readFileSync(path.join(root, 'files', spec.file))
    });
    blocks.push(`@font-face {
  font-family: "${spec.family}";
  font-style: ${spec.style};
  font-weight: ${spec.weight};
  font-display: swap;
  src: url("./files/${spec.file}") format("woff2");
}`);
  }

  routes.push({
    path: 'fonts/fonts.css',
    data: Buffer.from(`${blocks.join('\n\n')}\n`)
  });

  return routes;
});
