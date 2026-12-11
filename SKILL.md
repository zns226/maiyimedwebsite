---
name: zh-writing-polish
description: >-
  Use when writing, reviewing, or polishing Chinese documentation, UI copy, error messages,
  or code comments in this repository to eliminate internet buzzwords, short-video slang,
  marketing rhetoric, and AI translationese while preserving natural Chinese rhythm.
---

# 中文表达净化与润色工作流

规范已接入 Cursor，请按下列入口使用：

| 用途 | 路径 |
| :--- | :--- |
| 始终生效规则 | `.cursor/rules/zh-expression.mdc` |
| Skill 全文 | `.cursor/skills/zh-writing-polish/SKILL.md` |
| 表达规范 | `zh-expression.md` |
| 词典与正反例 | `lexicon-zh.md` |

```bash
python .cursor/skills/zh-writing-polish/scripts/lint_zh_style.py <路径>
# 或
npm run lint:zh
```

`ERROR` 为 0 再交付；只定点修报错行，最多 2 轮。
