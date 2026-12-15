/* global hexo */

'use strict';

function absoluteUrl(path) {
  return new URL(path, `${hexo.config.url.replace(/\/$/, '')}/`).toString();
}

function names(collection) {
  if (!Array.isArray(collection)) return [];
  return collection.map(item => item.name).filter(Boolean);
}

hexo.extend.filter.register('after_render:html', function(html, data) {
  const page = data && data.page;
  if (!page || page.layout !== 'post') return html;

  const canonical = page.permalink || absoluteUrl(page.path || '');
  const description = page.description || hexo.config.description || '';
  const tags = names(page.tags);
  const categories = names(page.categories);
  const image = page.images && page.images.length
    ? page.images[0]
    : '/images/og-cover.png';

  const payload = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: page.title,
    description,
    url: canonical,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical
    },
    image: absoluteUrl(image),
    inLanguage: hexo.config.language,
    datePublished: page.date ? page.date.toISOString() : undefined,
    dateModified: page.updated ? page.updated.toISOString() : undefined,
    author: {
      '@type': 'Person',
      name: hexo.config.author || 'YunMo',
      url: 'https://github.com/YUNMO-universe'
    },
    publisher: {
      '@type': 'Organization',
      name: hexo.config.title,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl('/images/icon-512.png')
      }
    },
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${hexo.config.url.replace(/\/$/, '')}/#website`
    }
  };

  if (tags.length) payload.keywords = tags.join(', ');
  if (categories.length) payload.articleSection = categories.join(', ');
  if (typeof page.length === 'number') payload.wordCount = page.length;

  const script = `<script type="application/ld+json">${JSON.stringify(payload).replace(/</g, '\\u003c')}</script>\n`;
  return html.replace('</head>', `${script}</head>`);
});
