# Amux AI Documentation

Official documentation source for [Amux AI](https://amux.ai) — an LLM API gateway providing unified access to major text, image, audio, and video models across 10+ native protocols.

[English](https://amux.ai/docs) · [简体中文](https://amux.ai/zh/docs) · [API Reference](https://amux.ai/api-reference) · [Integrations](https://amux.ai/integrations)

---

## Repository Structure

```text
docs/                         Product guides, concepts, billing, routing, and legal policies
  en/                         English documentation
  zh-Hans/                    Simplified Chinese documentation
api-reference/                API reference pages and OpenAPI 3.1 specifications
  _openapi/                   Bilingual OpenAPI YAML specs (single source of truth for schemas & examples)
    en/
    zh-Hans/
  en/
  zh-Hans/
integrations/                 Setup guides for Claude Code, Codex, Cursor, Dify, OpenClaw, and more
  en/
  zh-Hans/
scripts/
  check-docs.mjs              Automated PR validation (frontmatter, MDX safety, links, OpenAPI specs)
```

## Contributing

Found a typo, outdated parameter, broken example, or want to add a tool integration guide? Pull requests are very welcome!

- **Quick edits**: Click **"Edit this page on GitHub"** at the bottom of any page on [amux.ai/docs](https://amux.ai/docs) to edit directly in the browser.
- **Single-language PRs are welcome**: You do not need to update both English and Simplified Chinese in the same PR — maintainers will sync the counterpart translation after review.
- **Read [CONTRIBUTING.md](./CONTRIBUTING.md)** for writing conventions, OpenAPI spec guidelines, and how to run local checks (`npm install && npm run check`).

## Reporting Issues

If you spotted an issue in the documentation but do not have time to open a PR, please [open a documentation issue](https://github.com/amuxai/amux-docs/issues/new?template=doc-issue.yml).

For account, billing, or API runtime support, please contact `support@amux.ai` or submit a ticket in the [Amux AI Console](https://amux.ai).

## License

This repository is licensed under the [MIT License](./LICENSE).
