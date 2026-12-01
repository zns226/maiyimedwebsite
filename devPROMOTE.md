# Maiyemed 前后台一体化医疗官网 — 开发提示词存档

> 完整提示词由用户于 2026-11-13 提供。本文件为仓库内可检索存档；实现以代码为准。

## 品牌
- Maiyemed（麦叶医疗 / 迈业医疗）
- 域名：maiyemed.com

## 路由
- 前台 SSR：`/`、`/products/:slug`、`/clinical/:slug`、`/compliance`
- 机器接口：`/llms.txt`、`/llms-full.txt`、`/sitemap.xml`、`/robots.txt`
- 后台：`/admin`（Phase 1 + Phase 2 全套）

## 技术栈
React 19 + Vite 6 + TypeScript strict + Tailwind v4 + Express SSR + recharts + lucide-react + @google/genai
