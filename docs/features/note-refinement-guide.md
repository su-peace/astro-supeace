# Agent 笔记完善与写作规范（`astro-supeace`）

> 本文档面向协作写作的 AI Agent，用于指导 Agent 按照本博客（`astro-supeace`）的真实配置与 Markdown 渲染能力，对已有笔记草稿进行结构梳理、元数据补全、排版增强与质量校验。
>
> **参考与真源**：本文综合参考了站点写作手册 [`src/content/blog/life/blog-guide.md`](../../src/content/blog/life/blog-guide.md)、历史写作技能 [`.claude/skills/blog-writer/SKILL.md`](../../.claude/skills/blog-writer/SKILL.md)，并严格以 [`config/site.yaml`](../../config/site.yaml) 与 [`src/content.config.ts`](../../src/content.config.ts) 为唯一真源（修复了旧 Skill 中已废弃的 `_config.yml` / `category_map` 写法）。

---

## 1. 核心原则（Agent 必守）

1. **忠于原意，不编造事实**：完善笔记时以整理结构、补全上下文、优化排版和修正笔误为主；不虚构实验数据、个人经历或未经核实的结论。
2. **保留作者语感**：保留原文的自然表达、吐槽与个人风格，不要强行改写成刻板的“八股文”或官腔。
3. **适度增强，克制炫技**：仅在确实提升可读性时引入提醒块、折叠块、标签卡、Mermaid 或 Infographic；不要把一篇普通随笔塞满花哨特效。
4. **真源优先**：涉及分类映射、落款标记、扩展语法开关时，务必核对 [`config/site.yaml`](../../config/site.yaml) 当前配置，严禁使用不存在的分类或未登记的落款 ID。

---

## 2. 目录路径与文件命名规范

所有默认语言（中文 `zh`）笔记均存放在 `src/content/blog/` 下；若编写多语言版本（当前已启用 `en`，`ja`/`ko` 已禁用），放在对应语言子目录（如 `src/content/blog/en/`）。

### 2.1 现有分类映射（来自 `config/site.yaml` 的 `categoryMap`）

| 分类中文名 | URL Slug / 目录名 | 首页精选卡片定位 | 常见内容类型 |
| --- | --- | --- | --- |
| `随笔` | `life` | 生活记录、随想随笔 | 日常感悟、建站记录、非技术杂谈 |
| `笔记` | `note` | 技术笔记、学习笔记 | 课程笔记、技术原理、知识点整理 |
| `工具` | `tools` | 工具使用、效率提升 | 软件配置、CLI 技巧、工作流指南 |
| `项目` | `project` | 玩具仓库、项目练习 | 个人项目复盘、架构设计、踩坑记录 |
| `论文` | `paper` | 阅读论文、提炼思想 | 论文精读、方法拆解、实验分析 |
| `题目练习` | `train` | 练习题目、回顾错误 | 算法题解、刷题总结、错题复盘 |
| `算法` | `algorithm` | （二级/专题分类） | 数据结构与算法专题 |
| `番剧` | `anime` | （二级/专题分类） | 追番感想、动画评论 |
| `周刊` | `weekly` | （精选系列，当前关闭） | 定期汇总类文章 |

### 2.2 文件命名与路径约定

- **文件名**：使用**英文小写 + 短横线 `-`**，避免空格和特殊字符，例如：`src/content/blog/note/linux-network-namespace.md`、`src/content/blog/paper/attention-is-all-you-need.md`。
- **嵌套分类**：支持多级分类，例如 `categories: [[笔记, 算法]]`，对应目录 `src/content/blog/note/algorithm/`，URL 为 `/categories/note/algorithm`。
- **新增分类规则**：若确实需要 `categoryMap` 之外的新分类，必须先询问用户确认，再同步更新 [`config/site.yaml`](../../config/site.yaml) 中的 `categoryMap`（注意：`config/site.yaml` 使用驼峰键名 `categoryMap`，不再使用旧的 `_config.yml`）。

---

## 3. Frontmatter 完整 Schema 与补全规则

以下字段严格对齐 [`src/content.config.ts`](../../src/content.config.ts) 的 Zod 校验定义：

```yaml
---
title: 文章标题                                # 必填：清晰准确
link: custom-slug                             # 推荐：自定义 URL slug（英文短横线），避免路径变动导致外链失效
date: 2026-12-06 20:00:00                     # 必填：站点时区 (Asia/Shanghai)，格式 YYYY-MM-DD HH:mm:ss
updated: 2026-12-06 22:30:00                  # 可选：大幅修订笔记时补充或更新
description: 50~120 字人工摘要，概括核心结论与读者收益  # 强烈推荐：填写后详情页优先显示「📖 人工摘要」并用于 SEO
categories:                                   # 推荐：与 categoryMap 严格一致
  - [笔记, 算法]                              # 嵌套分类用数组；单级分类写 `- 笔记`
tags:                                         # 推荐：3~5 个精准标签，避免泛滥
  - 标签1
  - 标签2
keywords:                                     # 可选：SEO 关键词列表
  - 关键词1
cover: /img/cover/23.webp                     # 可选：不填则从内置封面随机选择；填写时需确保文件存在于 public/
draft: false                                  # 可选：未完成草稿设为 true（生产构建自动隐藏）
sticky: false                                 # 可选：置顶文章设为 true
catalog: true                                 # 可选：默认 true（显示右侧目录）
tocNumbering: true                            # 可选：默认 true；随笔或自带编号标题的文章可设为 false
math: true                                    # 按需：含 LaTeX 公式时务必显式设为 true
quiz: false                                   # 按需：含互动练习题时设为 true
excludeFromSummary: false                     # 可选：跳过 AI 摘要生成时设为 true
colophon:                                     # 可选：文章落款标记（见 3.2 节）
  - ai-cowrite
---
```

### 3.1 摘要优先级机制

- **人工摘要（优先）**：只要 Frontmatter 填写了 `description`，文章顶部自动显示「📖 人工摘要」，同时作为列表卡片摘要和 SEO Meta 描述。Agent 完善笔记时，**应优先补全高质量的 `description`**。
- **AI 摘要（次选）**：未填 `description` 时读取 `src/assets/summaries.json`。
- **自动截取（兜底）**：两者都无时截取正文前 200 字。

### 3.2 落款（`colophon`）配置规范

站点已启用 `colophon`（见 `config/site.yaml`），未填写时默认归为 `handwritten`（手写）。Agent 协助完善笔记后，应根据实际协作程度如实标注：

- **执笔组（`authorship`，互斥，最多选一个）**：
  - `handwritten`：完全作者手写，Agent 仅做轻微排版/错别字修正
  - `ai-cowrite`：作者主笔，Agent 协助梳理结构、润色表达或补全细节
  - `ai-lead`：正文主要由 AI 起草，作者挑选改写
- **阅读提示组（`notice`，可多选）**：
  - `spoiler`：含剧透（可附带具体说明，如 `{ id: spoiler, note: "含某某作品后续剧情" }`）
  - `outdated`：内容可能已过时
- **不显示任何落款**：显式写 `colophon: []`。

### 3.3 加密与原文公开边界

- Frontmatter 设置 `password: "..."`（整篇加密）或正文包含 `:::encrypted{password="..."}` 时，系统会自动禁止输出 `<post>.md` 原文端点。
- Agent **严禁**擅自移除已有文章的 `password` 字段或解密已有加密块中的敏感信息。

---

## 4. 正文排版与扩展语法选用指南

本博客在标准 GFM Markdown 基础上集成了 Shoka 风格扩展、KaTeX、Mermaid 与 AntV Infographic。Agent 完善笔记时，应按场景精准选用：

### 4.1 标题层级与目录规范

- **严禁在正文中使用一级标题 `#`**：页面主标题已由 Frontmatter 的 `title` 渲染为 `<h1>`，正文必须从二级标题 `##` 开始，逐级递增（`##` → `###` → `####`），不要跳级。
- 若标题本身已带中文或数字序号（如 `## 一、背景`），建议将 Frontmatter 设为 `tocNumbering: false`，避免目录出现双重编号。

### 4.2 提醒块、折叠块与多标签卡

| 场景 | 推荐语法 | 示例 |
| --- | --- | --- |
| 关键提示、前置条件、踩坑警告 | `:::info` / `:::warning` / `:::danger` / `:::success` / `:::primary` | `:::warning\n注意：此操作不可逆。\n:::` |
| 长配置、完整报错日志、推导过程、参考答案 | `+++颜色 标题` 折叠块 | `+++primary 点击展开完整推导\n...\n+++` |
| 多语言代码对比、不同系统命令（Windows/Linux/macOS） | `;;;分组ID 标签名` 多标签卡 | 同组共用一个分组 ID，每个标签以 `;;;` 结束 |
| 从 Obsidian 直接粘贴的 Callout | 保留 `> [!type]` / `> [!type]- 标题` | 管线原生自动兼容，无需手工重写 |

### 4.3 行内强调与 Obsidian 兼容

- **重点标注**：下划线 `++文字++`（可加 `{.wavy}`、`{.dot}`）、高亮 `==文字==`、上下标 `H~2~O` / `E = mc^2^`。
- **按键与徽章**：快捷键用 `[Ctrl]{.kbd} + [C]{.kbd}`；状态标签用 `[稳定]{.label .success}`。
- **剧透与注音**：遮罩 `!!隐藏内容!!`（或加 `{.blur}`）、注音 `{漢字^かんじ}`。
- **Obsidian 彩色高亮**：`==🔴红色==`、`==🔵蓝色==` 等以颜色 Emoji 开头的语法已原生兼容，无需删除；但若原文混用混乱，可统一整理。

### 4.4 代码块增强（Shiki Meta）

完善技术笔记时，务必为所有代码块补全语言标识（如 `ts`、`bash`、`python`、`yaml`），并按需添加元参数：

- 标明文件路径：`title="src/utils.ts"`
- 高亮关键行：`mark:1,3-5`
- 附带源码外链：`url="https://..." linkText="查看源码"`
- 模拟终端提示符：`command:("$":1-2)`

### 4.5 数学公式（KaTeX）

- 只要文章包含行内公式 `$...$` 或块级公式 `$$...$$`，**必须在 Frontmatter 中添加 `math: true`**。
- 独立块级公式建议前后各留一个空行，避免与紧邻的列表或普通文本解析冲突。
- 正文中出现真实货币金额 `$100` 等字面量美元符号时，注意转义为 `\$`，防止被误解析为数学公式。

### 4.6 图表与可视化选择

- **Mermaid（```` ```mermaid ````）**：适合流程图、时序图、状态机、类图、架构关系图。节点标签含括号或特殊符号时用双引号包裹（如 `A["节点 (说明)"]`）。
- **AntV Infographic（```` ```infographic ````）**：适合清单卡片（`list-grid-badge-card`）、步骤流程（`sequence-zigzag-steps-underline-text`）、方案对比（`compare-binary-horizontal-simple-fold`）、层级树（`hierarchy-tree-tech-style-capsule-item`）。

### 4.7 链接与图片规范

- **独行链接卡片**：URL 单独占一行（如 `https://github.com/...`）会自动渲染为 OG 预览卡片；如果只想展示普通文字链接，务必写成 `[标题](URL)`。
- **本地图片**：统一放入 `public/img/` 对应子目录，文中用绝对路径 `/img/...` 引用（构建期 `rehypeImagePlaceholder` 会自动匹配 LQIP 占位）。新增图片后可提醒用户运行 `pnpm koharu generate lqips`。

### 4.8 刷题/练习类笔记（`题目练习` 分类）

- 可在 Frontmatter 开启 `quiz: true`，将自测题改写为交互式选择题（题干加 `{.quiz}`，错误选项加 `{.options}`，正确选项加 `{.correct}`，下方用引用块 `> 解析：...` 写解析）。
- 完整题解代码或复杂证明适合放进 `+++info 完整代码` 折叠块中，方便读者先思考再展开。

---

## 5. 按笔记类型推荐的内容结构

| 笔记类型 | 推荐章节骨架 | 重点完善方向 |
| --- | --- | --- |
| **技术/课程笔记（`note`）** | 背景与问题 → 核心概念/原理 → 关键细节与代码示例 → 常见坑/对比 → 总结与参考 | 补齐前置概念、画架构/流程图、代码块加 `title` 与 `mark` |
| **论文精读（`paper`）** | 论文元信息（标题/年份/链接）→ 研究动机与痛点 → 核心方法拆解 → 实验结果与亮点 → 个人思考与局限 | 善用 `math: true` 整理公式、用表格/Infographic 对比 Baseline |
| **题目练习（`train`）** | 题目大意与链接 → 思路推导（暴力 → 优化）→ 复杂度分析 → 代码实现 → 错因与复盘 | 用折叠块藏代码、用提醒块标出易错边界条件 |
| **项目复盘（`project`）** | 项目目标与演示 → 技术栈与架构 → 核心难点与解决方案 → 踩坑记录 → 后续计划 | 独行 GitHub 链接卡片 + Mermaid/Infographic 架构图 |
| **工具指南（`tools`）** | 工具简介与适用场景 → 安装与配置 → 常用工作流 → 进阶技巧 → 参考链接 | 多平台命令用 `;;;` 标签卡，危险命令用 `:::danger` |
| **随笔（`life`）** | 自然分段，必要时设 `tocNumbering: false` | 重点在于流畅度和错别字修正，避免过度结构化 |

---

## 6. Agent 完善笔记的标准执行清单（Checklist）

每次接到「帮我完善/整理某篇笔记」任务时，按以下步骤执行：

1. **读原文与上下文**：通读目标 `.md` 文件，确认其所在目录、分类与写作意图；如有不明确的事实缺口，先向用户提问而非瞎猜。
2. **校验并补全 Frontmatter**：
   - 检查 `title`、`date`、`link`、`categories`、`tags` 是否完整且符合 `config/site.yaml` 的 `categoryMap`。
   - 补写或精炼 50~120 字的 `description`。
   - 含公式必加 `math: true`；含练习题必加 `quiz: true`；大幅改写时补充 `updated`。
   - 如实标注 `colophon`（如 `ai-cowrite`）。
3. **梳理结构与行文**：
   - 确保正文无一级标题 `#`，层级清晰无跳级。
   - 修正错别字、中英文混排空格与标点规范，拆分过长段落。
   - 为零散的要点补上过渡句、对比表格或小结。
4. **按需增强排版**：
   - 为代码块补全语言名和必要元参数（`title` / `mark`）。
   - 用 `:::`、`+++`、`;;;` 优化注意事项、冗长日志与多方案对比。
   - 检查是否有误写成独行的 URL（不希望变卡片的改为 `[文本](URL)`）。
5. **运行质量校验**：
   - 执行 `pnpm lint-md` 检查 Markdown 排版规范（或对单文件修复）。
   - 执行 `pnpm check` 与 `pnpm build` 确认 Zod Schema 校验与页面构建无报错。
   - 若新增了本地图片或大幅改动正文，提醒用户按需执行 `pnpm koharu generate lqips` / `similarities`。
