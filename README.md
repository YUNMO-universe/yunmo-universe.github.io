# 云墨

云墨的个人博客：记录技术实践、学习笔记、项目思考与生活随笔。

- 站点：[yunmo-universe.github.io](https://yunmo-universe.github.io)
- 框架：[Hexo 8](https://hexo.io/) + 为云墨定制的 Hexo 主题
- 线上站点由本仓库 `source` 分支的 GitHub Actions 自动构建，并发布到 `main` 分支

## 设计

这次改版采用了 [Anthropic 的 frontend-design skill](https://github.com/anthropics/skills/tree/main/skills/frontend-design) 作为设计方法：先确定一个明确的视觉身份，再让一个元素承担记忆点，其他部分保持克制。

最终方向是“墨光”：月白纸面、墨色文字、石青作为主色、朱砂只作为印章色。首页是一场安静的墨云场景——大字号宋体「云墨」、月亮、缓慢流动的墨云和红色印章。除此之外，页面以编辑式留白和阅读体验为主，不堆砌卡片和装饰。

排版使用 Instrument Serif / Noto Serif SC 作为标题与展示字体，Instrument Sans + 系统中文字体作为界面与正文。所有 Web 字体由构建脚本自托管，不依赖外部字体 CDN。

参考案例：

- [Rauno Freiberg](https://rauno.me)：克制的排版与有目的的交互细节
- [Josh W. Comeau](https://www.joshwcomeau.com/)：阅读体验、动效与技术内容的组织方式
- [Cyd Stumpel | Portfolio 2025](https://www.awwwards.com/sites/cyd-stumpel-portfolio-2025)：大字号身份感与个人网站的动效节奏

## 仓库结构

| 分支 | 用途 |
| --- | --- |
| `main` | 构建后的静态站点，GitHub Pages 直接从这里提供访问 |
| `source` | Hexo 源码、文章、定制主题与自动构建脚本 |

日常编辑请切换到 **`source` 分支**。`main` 分支由工作流写入，请不要手动编辑。

```bash
git clone -b source git@github.com:YUNMO-universe/yunmo-universe.github.io.git
cd yunmo-universe.github.io
npm ci
npm run server
```

需要 Node.js 20.19+（GitHub Actions 使用 Node.js 22）。本地预览地址通常为 <http://localhost:4000>。

## 写文章

```bash
# 创建文章
npm run new -- "文章标题"

# 浏览器实时预览
npm run server

# 生成静态文件
npm run build
```

文章位于 `source/_posts/`，推荐在 front matter 中填写摘要、分类与更新时间：

```yaml
---
title: 文章标题
date: 2026-12-15 20:00:00
updated: 2026-12-15 20:00:00
description: 用一两句话说明这篇文章，它会用于摘要和 SEO 描述。
categories:
  - 技术
tags:
  - Hexo
---
```

草稿放到 `source/_drafts/`，用 `npx hexo server --draft` 预览。一般建议把文章图片放在文章对应的资源目录（`post_asset_folder` 已开启）；`source/images/` 也可用，但品牌图片由构建脚本自动生成到 `/images/`。

## 配置从哪里改

- `_config.yml`：站点名称、作者、URL、搜索索引、Feed、Sitemap、代码高亮等
- `_config.yunmo.yml`：导航菜单、首页文案、GitHub / RSS 链接
- `themes/yunmo/layout/`：页面模板（首页、文章、归档、分类、标签、404、搜索与移动菜单）
- `themes/yunmo/source/css/main.css`：完整设计系统、响应式布局、动效与无障碍样式
- `themes/yunmo/source/js/main.js`：主题切换、搜索、移动菜单、阅读进度、目录高亮、代码复制、首页指针视差
- `scripts/`：品牌 SVG 栅格化、Web 字体生成、Hexo 模板 helper
- `brand/avatar.svg`：朱砂印章标识，生成头像、favicon、Apple Touch Icon 与 PWA 图标
- `brand/og-cover.svg`：Open Graph / Twitter Card 社交封面

当前特性：

- 为云墨定制的完整 Hexo 主题，不再依赖 NexT
- 首页墨云场景：宋体大字、月亮、墨云、悬浮视差；所有动效均尊重 `prefers-reduced-motion`
- 自动跟随系统深浅色，也可以在页面内手动切换并记住选择
- 全屏本地搜索（`search.json`）、RSS、Sitemap、robots.txt、自定义 404
- 文章目录高亮、阅读进度、代码复制、图片懒加载
- Open Graph / Twitter Card 与 WebSite / Person / BlogPosting 结构化数据
- 所有前端资源与字体本地托管，不依赖 CDN

## 自动部署

推送到 `source` 分支后，[.github/workflows/build-site.yml](.github/workflows/build-site.yml) 会：

1. 使用 Node.js 22 安装依赖；
2. 运行 `npm run build`；
3. 将 `public/` 的内容发布到 `main` 分支。

GitHub Actions 需要仓库的写权限。首次使用时，请确认：

**Settings → Actions → General → Workflow permissions** 选择 **Read and write permissions**。

GitHub Pages 的设置保持为：

**Settings → Pages → Deploy from a branch → `main` / `/ (root)`**。

如果只想在本地构建，也可以直接运行 `npm run build`，产物位于 `public/`。

依赖由 `package-lock.json` 锁定。升级依赖时，修改 `package.json` 后执行 `npm install`，并把更新后的锁文件一起提交。

## 可选配置

以下功能默认关闭，按需开启：

- **评论**：目前主题没有绑定评论服务；可在文章模板中加入 Utterances / Giscus 等脚本，并自行安装对应 GitHub App。
- **访问统计**：站点当前不使用第三方追踪脚本；需要时可加入 Cloudflare Web Analytics、Umami 或 Plausible。
- **自定义域名**：添加 `source/CNAME`，并在 GitHub Pages 设置中配置域名；同时把 `_config.yml` 的 `url` 与 `source/robots.txt` 中的地址改为新域名。

## 许可

站点文章与内容由博主保留权利，除非文章另有说明。
