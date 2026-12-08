# Contributing to Amux AI Docs / 参与贡献

Thank you for helping improve the Amux AI documentation! / 感谢你帮助完善 Amux AI 文档！

---

## Quick Start / 快速开始

1. Fork this repository (or click **"Edit this page on GitHub"** on [amux.ai/docs](https://amux.ai/docs)).
2. Make your changes in a feature branch.
3. (Optional for small web edits) Run local validation:

```bash
npm install
npm run check
```

4. Open a Pull Request targeting `main`.

---

## Writing Conventions / 写作约定

### 1. Bilingual Workflow / 双语协作
- You are welcome to edit **only English (`en/`)** or **only Simplified Chinese (`zh-Hans/`)**.
- You do **not** need to compute or update `source.hash` in frontmatter — maintainers will sync the other language and refresh hashes after merging.

### 2. File Formats (`.md` vs `.mdx`) / 文件格式
- Plain text pages use `.md`; pages using documentation components use `.mdx`.
- In `.mdx` files, avoid raw `<` before `=` or digits (write `≤` / `≥` instead of `<=` / `>=`, and `< 100ms` or `under 100ms` instead of `<100ms`), otherwise MDX parses `<` as JSX.
- Only whitelisted documentation components are allowed in `.mdx`:
  `<Operation />`, `<ToolSnippet />`, `<EndpointTable />`, `<ErrorTable />`, `<Endpoint />`, `<ApiSection />`, `<Param />`, `<ParamGroup />`.
- `import`, `export`, and JavaScript expressions (`{...}`) are disallowed for security (standard `{/* comments */}` and static array literals like `models={['openai/gpt-5.6']}` are allowed).

### 3. Frontmatter
- Always quote `updatedAt` as `'YYYY-MM-DD'` (e.g. `updatedAt: '2026-12-08'`).
- Quote string values containing `: `, `#`, or starting with `[` / `{`.

### 4. Dynamic Host Placeholders / 域名占位符
- Never hardcode a gateway hostname in docs or OpenAPI YAML files.
- Always use `{{GATEWAY_HOST}}` (e.g. `https://{{GATEWAY_HOST}}`) or `{{BASE_URL}}`, which are replaced automatically at render time.

### 5. OpenAPI Specifications (`api-reference/_openapi/`)
- Endpoint parameters, response schemas, and code samples are generated from `api-reference/_openapi/{en,zh-Hans}/*.yaml`.
- `en/` and `zh-Hans/` OpenAPI specs must keep the **exact same structure** (paths, parameter names, types, `required`, `example`); only prose fields (`description`, `summary`, `title`) differ.
- If you fix a description in one language, `npm run check` passes automatically. If you fix a schema field or example, please update both `en/` and `zh-Hans/` YAML files (or note it in your PR description).

### 6. Legal & Refund Policies / 法律条款与退款政策
- Files under `docs/*/legal/` and `docs/*/refund.md` are published here for transparency and change-history visibility, and are maintained exclusively by the Amux AI team.
- If you spot a typo or have a question about legal terms, please open an issue or email `support@amux.ai`.
