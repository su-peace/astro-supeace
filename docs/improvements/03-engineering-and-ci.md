# 03. 工程质量、CI/CD 与测试覆盖

## 1. 缺失自动化 CI 门禁流水线（P1）

- **位置**：`.github/workflows/`（当前不存在）
- **现状问题**：仓库已定义明确的分层质量门禁（`pnpm check && pnpm test && pnpm build`，触碰 Markdown/写作室时加跑 `pnpm test:editor`），但缺少 GitHub Actions 工作流，Push 或 PR 时无法自动拦截类型错误、单测回归或构建失败。
- **建议做法**：新增 `.github/workflows/ci.yml`，在 `push` 到 `main` 与 `pull_request` 时自动安装 Node 22 + pnpm 10 并运行：
  1. `pnpm lint`
  2. `pnpm check`
  3. `pnpm test`
  4. `pnpm test:editor`
  5. `pnpm build`

## 2. `package.json` 脚本小问题（P2）

- **位置**：[`package.json`](../../package.json) 第 23 行、第 34 行
- **现状问题**：
  1. `"lint:fix:unssafe"` 存在拼写错误（`unssafe` 多了一个 `s`，应为 `lint:fix:unsafe`）。
  2. 主测试脚本 `"test"` 包含 14 个子套件，但未纳入 `"test:editor"`，容易在改动公共 Markdown 插件后漏跑编辑器双轨测试。
- **建议做法**：修正拼写，并考虑新增 `"test:all"`（或直接把 `test:editor` 并入 `test`）。

## 3. 核心业务模块单元测试缺口（P2）

- **参考基线**：[`docs/as-is-baseline.md`](../as-is-baseline.md) 第 3.2 节
- **现状问题**：以下高耦合核心模块目前缺少单元测试：
  - `src/i18n/`：缺少四语词典（`zh`、`en`、`ja`、`ko`）Key 完整性和占位符一致性校验，新增文案时容易遗漏翻译键；
  - `src/lib/content/`：`posts.ts`、`categories.ts`、`tags.ts`、`locale.ts`、`post-colophon.ts` 缺乏核心查询与边界条件单测；
  - `src/lib/markdown/`：`remark-encrypted-directive.ts`、`rehype-encrypted-block.ts`、`rehype-encrypted-post.ts` 涉及密码加密安全边界，建议补充回归单测确保加密块不会被明文泄露。
- **建议做法**：按「i18n 词典键校验 → 加密管线 → 内容查询」的顺序逐步补齐 Vitest / `node:test` 用例。
