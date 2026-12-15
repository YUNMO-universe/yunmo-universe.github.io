/* global hexo */

'use strict';

const HOME_HERO = `
<section class="home-hero" aria-labelledby="home-hero-title">
  <span class="home-hero-orbit" aria-hidden="true"></span>
  <p class="home-hero-kicker">YUNMO UNIVERSE</p>
  <h2 id="home-hero-title">在代码与思考之间，<br>记录真实发生的事。</h2>
  <p class="home-hero-lead">技术实践、学习笔记与项目复盘。慢慢写，也认真写。</p>
  <div class="home-hero-actions">
    <a class="home-hero-button is-primary" href="/about/">关于我</a>
    <a class="home-hero-button" href="/archives/">全部文章</a>
    <a class="home-hero-link" href="/atom.xml">RSS 订阅 <i class="fa fa-arrow-right" aria-hidden="true"></i></a>
  </div>
</section>`;

hexo.extend.filter.register('after_render:html', function(html, data) {
  if (!data || data.path !== 'index.html') return html;

  const marker = '<div class="main-inner index posts-expand">';
  if (!html.includes(marker)) return html;

  return html.replace(marker, marker + HOME_HERO);
});
