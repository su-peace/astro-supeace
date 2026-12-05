# 01. 站点配置、内容与多语言治理

## 1. `config/site.yaml` 中的占位符与命名一致性（P0）

- **位置**：[`config/site.yaml`](../../config/site.yaml)
- **现状问题**：
  1. `social.email.url`（约第 189 行）仍为占位符 `mailto:your@email.com`，访客点击页脚或侧栏邮箱图标会跳转到无效邮箱。
  2. `site.author`（第 21 行）为 `superpeace`，而 `site.name`（第 17 行）与 `site.alternate`（第 15 行）为 `supeace`，需确认是有意区分还是拼写笔误。
  3. 休眠段 `featuredSeries[0].links.github`（第 157 行）为 `https://github.com/your-username/your-repo`，`comment.twikoo.envId`（第 723 行）为 `https://your-twikoo.vercel.app`，后续启用前需替换为真实地址或先注释。
- **建议做法**：替换或暂时注释 `social.email`，核对 `site.author` 拼写，并将未启用的占位 URL 改为注释。

## 2. 线上内容目录混入未标记草稿的测试文章（P0）

- **位置**：[`src/content/blog/note/testfunction.md`](../../src/content/blog/note/testfunction.md)
- **现状问题**：该文件标题为 `测试功能`，正文仅包含若干“分割”与脚注测试行，且未设置 `draft: true`，每次 `pnpm build` 都会被正式构建、收进归档与 Pagefind 搜索索引。此外正文使用了 `#` 一级标题，且虽放在 `note/` 目录但 `categories` 写成了 `随笔`。
- **建议做法**：若已验证完毕，直接删除该文件；若仍需留作本地调试样本，加上 `draft: true`。

## 3. 英文站已启用但全部为上游示例文章（P0）

- **位置**：[`config/site.yaml`](../../config/site.yaml)（第 54-56 行）与 `src/content/blog/en/`
- **现状问题**：`i18n.locales` 中 `en` 处于启用状态，但 `src/content/blog/en/` 下 6 篇文章（`getting-started.md`、`weekly-example-1.md` 等）仍是上游 `astro-koharu` 的主题演示文章，含指向 `cosZone/astro-koharu` 的一键部署按钮和旧教程。同时 `src/content/blog/ja/`、`ko/` 虽然在配置中禁用了，目录里也仍留有上游模板文章。
- **建议做法**：
  - 短期若暂无英文写作计划，可先在 `config/site.yaml` 给 `en` 加上 `enabled: false`（与 `ja`/`ko` 一致），或清理 `en/` 下模板文章只保留自己的英文博文；
  - 视需要决定是否删除 `ja/`、`ko/` 模板示例文件。

## 4. 站点地址在不同文档中不一致（P1）

- **位置**：[`README.md`](../../README.md) 第 5 行 vs [`config/site.yaml`](../../config/site.yaml) 第 22 行
- **现状问题**：`config/site.yaml` 的 `site.url` 为 `https://supeace.pages.dev`，而 `README.md` 顶部仍写着 `https://su-peace.github.io`。
- **建议做法**：以实际生产域名为准统一两处地址。

## 5. 预生成内容索引与缓存停留在上游模板数据（P1）

- **位置**：[`src/assets/summaries.json`](../../src/assets/summaries.json)、[`src/assets/similarities.json`](../../src/assets/similarities.json)、[`.cache/og-data.json`](../../.cache/og-data.json)
- **现状问题**：这三个文件仍主要记录上游示例文章（如 `astro-koharu-guide`、`欢迎使用 astro-koharu`）的摘要、相似度和 OG 缓存，对当前实际博文几乎不起作用。
- **建议做法**：清理上游示例文章后，按需重新运行 `pnpm generate:lqips`、`pnpm generate:similarities`（及可选 `pnpm generate:summaries`）刷新索引。
