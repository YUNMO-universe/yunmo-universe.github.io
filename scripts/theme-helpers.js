/* global hexo */

'use strict';

const SITE_URL = hexo.config.url.replace(/\/$/, '');
const GITHUB_URL = (hexo.theme.config.github || 'https://github.com/YUNMO-universe').replace(/\/$/, '');

function toArray(posts) {
  if (!posts) return [];
  return typeof posts.toArray === 'function' ? posts.toArray() : Array.from(posts);
}

hexo.extend.helper.register('is_current', function(url) {
  const path = (this.page && this.page.path) || '';
  const target = String(url || '/').replace(/^\//, '').replace(/\/$/, '');

  if (!target) {
    return path === 'index.html' || path === '' || path.startsWith('page/');
  }

  return path === `${target}/index.html` || path.startsWith(`${target}/`);
});

hexo.extend.helper.register('group_by_year', function(posts) {
  const groups = new Map();

  for (const post of toArray(posts)) {
    const year = post.date ? post.date.year() : new Date().getFullYear();
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(post);
  }

  return Array.from(groups.entries()).map(([year, items]) => ({ year, posts: items }));
});

hexo.extend.helper.register('reading_time', function(post) {
  const length = post && typeof post.length === 'number' ? post.length : 0;
  const wpm = (hexo.config.symbols_count_time && hexo.config.symbols_count_time.wpm) || 300;
  return Math.max(1, Math.round(length / wpm));
});

hexo.extend.helper.register('current_year', () => new Date().getFullYear());

hexo.extend.helper.register('json_ld', function(page) {
  const cfg = hexo.config;
  const pageData = page || {};
  const canonical = pageData.permalink || `${SITE_URL}/${(pageData.path || '').replace(/index\.html$/, '')}`;
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: cfg.title,
      description: cfg.description,
      inLanguage: cfg.language,
      author: { '@id': `${SITE_URL}/#person` }
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: cfg.author || '云墨',
      alternateName: 'YunMo',
      url: GITHUB_URL,
      sameAs: [GITHUB_URL]
    }
  ];

  if (pageData.layout === 'post' && pageData.title) {
    const images = pageData.images && pageData.images.length
      ? (Array.isArray(pageData.images) ? pageData.images : [pageData.images])
      : ['/images/og-cover.png'];

    const post = {
      '@type': 'BlogPosting',
      headline: pageData.title,
      description: pageData.description || cfg.description,
      url: canonical,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      image: images.map(image => new URL(image, `${SITE_URL}/`).toString()),
      inLanguage: cfg.language,
      author: { '@id': `${SITE_URL}/#person` },
      publisher: {
        '@type': 'Organization',
        name: cfg.title,
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/images/icon-512.png` }
      },
      isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website` }
    };

    if (pageData.date) post.datePublished = pageData.date.toISOString();
    if (pageData.updated) post.dateModified = pageData.updated.toISOString();
    if (pageData.tags && pageData.tags.length) post.keywords = pageData.tags.map(tag => tag.name).join(', ');
    if (pageData.categories && pageData.categories.length) post.articleSection = pageData.categories.map(category => category.name).join(', ');
    if (typeof pageData.length === 'number') post.wordCount = pageData.length;

    graph.push(post);
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
});
