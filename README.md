# 云墨宇宙

云墨的个人博客：记录技术实践、学习笔记、项目思考与生活随笔。

- 站点：[yunmo-universe.github.io](https://yunmo-universe.github.io)
- 框架：[Hexo 8](https://hexo.io/) + [NexT 8](https://theme-next.js.org/)（Pisces 方案）
- 线上站点由本仓库 `source` 分支的 GitHub Actions 自动构建，并发布到 `main` 分支。

## 仓库结构

| 分支 | 用途 |
| --- | --- |
| `main` | 构建后的静态站点，GitHub Pages 直接从这里提供访问 |
| `source` | Hexo 源码、文章、主题配置与自动构建脚本 |

日常编辑请切换到 **`source` 分支**。`main` 分支由工作流写入，请不要手动编辑。

```bash
git clone -b source git@github.com:YUNMO-universe/yunmo-universe.github.io.git
cd yunmo-universe.github.io
npm install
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

文章位于 `source/_posts/`，推荐在 front matter 中填写摘要和分类：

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

草稿放到 `source/_drafts/`，用 `npx hexo server --draft` 预览。图片可以直接放在文章所在目录（已开启 `post_asset_folder`），或放入 `source/images/`。

## 站点配置

- `_config.yml`：站点名称、作者、URL、菜单、Feed、Sitemap、搜索等
- `_config.next.yml`：NexT 主题配置
- `source/_data/`：自定义样式、颜色变量、中文文案与 head 注入内容
- `brand/`：头像、图标与社交封面的 SVG 源文件。构建时会自动栅格化为 PNG，因此通常不需要再单独准备图片

当前启用的功能：

- 中文站点与界面文案
- Pisces 双栏主题、自动深浅色模式、头像与社交链接
- 本地搜索、RSS、Sitemap、robots.txt、自定义 404
- 阅读进度、浏览器书签、代码复制、目录导航
- Open Graph / Twitter Card、WebSite / Person / BlogPosting 结构化数据
- 图片懒加载
- 所有前端资源本地托管，不依赖 CDN
- 品牌 SVG 自动生成头像、favicon、PWA 图标与 1200×630 社交封面

## 自动部署

推送到 `source` 分支后，[`.github/workflows/build-site.yml`](.github/workflows/build-site.yml) 会：

1. 使用 Node.js 22 安装依赖；
2. 运行 `npm run build`；
3. 将 `public/` 的内容发布到 `main` 分支。

GitHub Actions 需要仓库的写权限。首次使用时，请确认：

**Settings → Actions → General → Workflow permissions** 选择 **Read and write permissions**。

GitHub Pages 的设置保持为：

**Settings → Pages → Deploy from a branch → `main` / `/ (root)`**。

如果只想在本地构建，也可以直接运行 `npm run build`，产物位于 `public/`。

仓库当前未提交 `package-lock.json`。`package.json` 中的顶层依赖已固定到具体版本；如果你希望进一步锁定间接依赖，可以在本地执行 `npm install` 后提交生成的锁文件。

## 可选配置

以下功能默认关闭，按需开启：

- **评论**：可选 Utterances（需要安装其 GitHub App）等，在 `_config.next.yml` 的评论配置中填写仓库信息后启用。
- **访问统计**：可选 Cloudflare Web Analytics、Umami 或 Plausible，填入对应配置即可。站点当前不使用第三方追踪脚本。
- **自定义域名**：添加 `source/CNAME`，并在 GitHub Pages 设置中配置域名；同时把 `_config.yml` 的 `url` 与 `source/robots.txt` 中的地址改为新域名。

## 品牌资源

- `brand/avatar.svg`：头像、favicon、Apple Touch Icon、PWA 图标
- `brand/og-cover.svg`：Open Graph 社交封面
- `source/images/logo.svg`：Safari 固定标签页使用的单色图标

修改 SVG 后重新构建即可。SVG 中的文字已转换为路径，因此构建不依赖本机安装中文字体。

## 许可

站点文章与内容由博主保留权利，除非文章另有说明。
