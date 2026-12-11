---
name: zh-writing-polish
description: >-
  Use when writing, reviewing, or polishing Chinese documentation, UI copy, error messages,
  or code comments in this repository to eliminate internet buzzwords, short-video slang,
  marketing rhetoric, and AI translationese while preserving natural Chinese rhythm.
---

# 中文表达净化与润色工作流（zh-writing-polish）

本 Skill 配合项目根目录 [zh-expression.md](../../../zh-expression.md) 与 Cursor 规则 `.cursor/rules/zh-expression.mdc` 使用。替换词典与正反例见 [lexicon-zh.md](./references/lexicon-zh.md)（与根目录 `lexicon-zh.md` 同源）。

## 工作流一：全文润色（文档 / 专栏 / 说明）

1. **确认作用域**：跳过 YAML Frontmatter、代码块、行内代码、命令、真实引语与第三方归档；保留数字、限制条件、「可能/通常/约」，以及标准学科术语。
2. **先跑校验**：
   ```bash
   python .cursor/skills/zh-writing-polish/scripts/lint_zh_style.py <目标路径>
   ```
3. **去污与炼句**：先清 `ERROR` 黑话与套话；再理顺 `WARN` 长句与 AI 句癖（旨在/致力于/通过……实现/进行+动词/「的」字堆叠）。
4. **回环复检**：再跑 lint，仅修残留 `ERROR`（最多 2 轮）。

## 工作流二：界面文案与提示语

1. 简明、温和、平视读者；不用「哦、呢、呀、亲、~」。
2. 空状态写清「还没有什么」+「下一步点哪里」；报错写清「哪里出错、可能原因、下一步」。
3. 条件/风险把「如果 / 当 / 除非」放句首；一物一名。

## 工作流三：代码注释与 Docstring

1. 只解释「为什么」与边界；不复述字面意思。
2. 不改标识符、类型名、API 字段、路由与英文错误码。

## 交付前自检

- [ ] 无黑话、短视频词、营销煽情、AI 套话及空洞副词。
- [ ] 已清理典型 AI 句癖；无三层以上「的」字堆叠。
- [ ] 数字、例外与情态词保留；未擅自增强语气。
- [ ] 同一对象名称一致；句式长短错落。
- [ ] lint `ERROR` 为 0。
