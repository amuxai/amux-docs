#!/usr/bin/env node
/**
 * Public PR validator for amuxai/amux-docs (zero private dependencies).
 *
 * Checks:
 * 1. Frontmatter YAML & schema validation across docs / api-reference / integrations
 * 2. MDX AST security guard (blocks import/export, arbitrary JS expressions,
 *    non-whitelisted JSX tags, dynamic props, event handlers, javascript: URIs)
 *    plus bare `<` checks (`<=`, `<\d`)
 * 3. Internal broken links & broken heading anchors
 * 4. OpenAPI YAML validity, `{{GATEWAY_HOST}}` placeholder enforcement,
 *    `openapi:` reference resolution, `<Operation />` presence, and
 *    bilingual structural parity
 * 5. Non-blocking notice for stale single-language translation hashes
 */

import { createHash } from 'node:crypto'
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { compile } from '@mdx-js/mdx'
import GithubSlugger from 'github-slugger'
import matter from 'gray-matter'
import remarkGfm from 'remark-gfm'
import YAML from 'yaml'
import { z } from 'zod'

const ROOT = resolve(process.argv[2] ?? process.cwd())
const COLLECTIONS = ['docs', 'api-reference', 'integrations']

const ALLOWED_MDX_TAGS = new Set([
  'Operation',
  'ToolSnippet',
  'EndpointTable',
  'ErrorTable',
  'Endpoint',
  'ApiSection',
  'Param',
  'ParamGroup',
  'a',
  'br',
  'sub',
  'sup',
  'kbd',
  'details',
  'summary',
])

const FORBIDDEN_ATTR_NAMES = new Set(['dangerouslysetinnerhtml', 'srcdoc', 'style'])
const URI_ATTR_NAMES = new Set(['href', 'src', 'action', 'formaction'])

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'updatedAt must be quoted YYYY-MM-DD (e.g. \'2026-12-08\')')

const safeRedirectPath = z
  .string()
  .regex(
    /^\/?[a-zA-Z0-9_-][a-zA-Z0-9._-]*(?:\/[a-zA-Z0-9_-][a-zA-Z0-9._-]*)*$/,
    'redirectFrom must be a static internal path (no root "/", "..", ":param", or wildcards)'
  )

const rejectFrontmatterEngine = (name) => ({
  parse: () => {
    throw new Error(`frontmatter engine "${name}" is disabled for security; only pure YAML is allowed`)
  },
  stringify: () => {
    throw new Error(`frontmatter engine "${name}" is disabled`)
  },
})

const SAFE_MATTER_OPTIONS = {
  language: 'yaml',
  engines: {
    js: rejectFrontmatterEngine('js'),
    javascript: rejectFrontmatterEngine('javascript'),
    coffee: rejectFrontmatterEngine('coffee'),
    coffeescript: rejectFrontmatterEngine('coffeescript'),
    cson: rejectFrontmatterEngine('cson'),
    json: rejectFrontmatterEngine('json'),
  },
}

function parseSafeFrontmatter(raw) {
  const normalized = raw.replace(/^\uFEFF/, '')
  if (normalized.startsWith('---') && !normalized.startsWith('----')) {
    const firstLineEnd = normalized.search(/\r?\n/)
    const firstLine = firstLineEnd === -1 ? normalized : normalized.slice(0, firstLineEnd)
    const lang = firstLine.slice(3).trim().toLowerCase()
    if (lang && lang !== 'yaml' && lang !== 'yml') {
      throw new Error(`non-YAML frontmatter engine "${lang}" is not allowed`)
    }
  }
  return matter(raw, SAFE_MATTER_OPTIONS)
}

const frontmatterSchema = z.object({
  title: z.string().min(1),
  seoTitle: z.string().min(1).optional(),
  description: z.string().min(1),
  updatedAt: isoDate,
  order: z.number().int().optional(),
  group: z.string().optional(),
  section: z.string().optional(),
  subgroup: z.string().optional(),
  icon: z.string().optional(),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).optional(),
  openapi: z.string().optional(),
  omitParams: z.array(z.string()).optional(),
  draft: z.boolean().default(false),
  redirectFrom: z.array(safeRedirectPath).default([]),
  source: z
    .object({
      locale: z.string().min(1),
      hash: z.string().min(1),
    })
    .optional(),
})

function isDangerousUri(raw) {
  const normalized = raw.replace(/[\u0000-\u0020\u007F]+/g, '').toLowerCase()
  return (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:')
  )
}

function isStaticPrimitiveLiteral(node) {
  if (!node || node.type !== 'Literal' || node.regex !== undefined) return false
  return (
    node.value === null ||
    typeof node.value === 'string' ||
    typeof node.value === 'number' ||
    typeof node.value === 'boolean'
  )
}

function isSafeAttributeExpression(expr) {
  if (!expr) return false
  if (isStaticPrimitiveLiteral(expr)) return true
  if (expr.type === 'ArrayExpression' && Array.isArray(expr.elements)) {
    return expr.elements.every((el) => el !== null && isStaticPrimitiveLiteral(el))
  }
  return false
}

function assertSafeMdxAst(node) {
  if (node.type === 'mdxjsEsm') {
    throw new Error(`import/export statements are not allowed in MDX (${(node.value ?? '').trim().slice(0, 60)})`)
  }

  if (node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression') {
    const body = node.data?.estree?.body
    if (!Array.isArray(body) || body.length > 0) {
      throw new Error(`JavaScript expressions are not allowed in MDX ({${(node.value ?? '').trim().slice(0, 60)}})`)
    }
  }

  if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
    if (!node.name || !ALLOWED_MDX_TAGS.has(node.name)) {
      throw new Error(`JSX tag <${node.name ?? ''}> is not in the allowed component whitelist`)
    }

    for (const attr of node.attributes ?? []) {
      if (attr.type !== 'mdxJsxAttribute' || !attr.name) {
        throw new Error(`Spread or dynamic expression attributes are not allowed on <${node.name}>`)
      }
      const lowerName = attr.name.toLowerCase()
      if (/^on[a-z]/.test(lowerName) || FORBIDDEN_ATTR_NAMES.has(lowerName)) {
        throw new Error(`Attribute "${attr.name}" is forbidden on <${node.name}>`)
      }
      if (typeof attr.value === 'string') {
        if (URI_ATTR_NAMES.has(lowerName) && isDangerousUri(attr.value)) {
          throw new Error(`Dangerous URI scheme in <${node.name} ${attr.name}>`)
        }
      } else if (attr.value && typeof attr.value === 'object') {
        const estree = attr.value.data?.estree
        const stmt = estree?.body?.length === 1 ? estree.body[0] : undefined
        const expr = stmt?.type === 'ExpressionStatement' ? stmt.expression : undefined
        if (!isSafeAttributeExpression(expr)) {
          throw new Error(`Attribute <${node.name} ${attr.name}={...}> only permits static literals or literal arrays`)
        }
        if (
          URI_ATTR_NAMES.has(lowerName) &&
          expr?.type === 'Literal' &&
          typeof expr.value === 'string' &&
          isDangerousUri(expr.value)
        ) {
          throw new Error(`Dangerous URI scheme in <${node.name} ${attr.name}>`)
        }
      }
    }
  }

  if (
    (node.type === 'link' || node.type === 'image' || node.type === 'definition') &&
    typeof node.url === 'string' &&
    isDangerousUri(node.url)
  ) {
    throw new Error(`Dangerous URI scheme in markdown link/image (${node.url.slice(0, 60)})`)
  }

  for (const child of node.children ?? []) {
    assertSafeMdxAst(child)
  }
}

function remarkMdxSafety() {
  return (tree) => {
    assertSafeMdxAst(tree)
  }
}

function auditTreeSafety(dir, errors) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name)
    const rel = relative(ROOT, full).replaceAll('\\', '/')
    const st = lstatSync(full)
    if (st.isSymbolicLink()) {
      errors.push(`${rel}: symlinks are not allowed in documentation directories`)
      continue
    }
    if (name.startsWith('.')) {
      errors.push(`${rel}: hidden files/directories are not allowed in documentation directories`)
      continue
    }
    if (st.isDirectory()) {
      auditTreeSafety(full, errors)
    } else if (st.isFile()) {
      const isOpenApi = /^api-reference\/_openapi\/[^/]+\/[^/]+\.yaml$/.test(rel)
      const isMarkdown = /^(?:docs|api-reference|integrations)\/(?!_openapi\/).+\.mdx?$/.test(rel)
      if (!isOpenApi && !isMarkdown) {
        errors.push(`${rel}: disallowed file type/location (only .md/.mdx docs and api-reference/_openapi/*.yaml are permitted)`)
      }
    }
  }
}

function walkContentFiles(dir) {
  const out = []
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('_') || name.startsWith('.')) continue
    const full = join(dir, name)
    const st = lstatSync(full)
    if (st.isSymbolicLink()) continue
    if (st.isDirectory()) out.push(...walkContentFiles(full))
    else if (name.endsWith('.md') || name.endsWith('.mdx')) out.push(full)
  }
  return out
}

function toSlug(relPath) {
  const segments = relPath.replace(/\.mdx?$/, '').split(sep)
  if (segments.at(-1) === 'index') segments.pop()
  return segments
}

function extractHeadings(markdown) {
  const slugger = new GithubSlugger()
  const headings = []
  let fence = null
  for (const line of markdown.split('\n')) {
    const fenceMatch = /^\s{0,3}(```|~~~)/.exec(line)
    if (fenceMatch) {
      const marker = fenceMatch[1]
      if (fence === null) fence = marker
      else if (fence === marker) fence = null
      continue
    }
    if (fence !== null) continue
    const match = /^(#{2,6})\s+(.+?)\s*#*\s*$/.exec(line)
    if (!match) continue
    const depth = match[1].length
    if (depth > 3) continue
    const text = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim()
    if (!text) continue
    headings.push({ depth, text, id: slugger.slug(text) })
  }
  return headings
}

function sourceHash(body) {
  return `sha256:${createHash('sha256').update(body).digest('hex').slice(0, 16)}`
}

async function main() {
  const errors = []
  const warnings = []
  const entries = []

  // 1. Audit filesystem safety & validate frontmatter
  for (const collection of COLLECTIONS) {
    const colRoot = join(ROOT, collection)
    let locales
    try {
      auditTreeSafety(colRoot, errors)
      locales = readdirSync(colRoot)
        .filter((name) => !name.startsWith('.') && !name.startsWith('_'))
        .sort()
    } catch {
      errors.push(`Missing required collection directory: ${collection}/`)
      continue
    }

    for (const locale of locales) {
      const localeDir = join(colRoot, locale)
      if (!lstatSync(localeDir).isDirectory()) continue
      for (const file of walkContentFiles(localeDir)) {
        const filePath = relative(ROOT, file).replaceAll('\\', '/')
        let parsed
        try {
          parsed = parseSafeFrontmatter(readFileSync(file, 'utf8'))
        } catch (err) {
          errors.push(`${filePath}: invalid YAML frontmatter (${err.message})`)
          continue
        }
        const res = frontmatterSchema.safeParse(parsed.data)
        if (!res.success) {
          errors.push(
            `${filePath}: invalid frontmatter — ${res.error.issues
              .map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
              .join('; ')}`
          )
          continue
        }
        if (res.data.draft) {
          errors.push(`${filePath}: draft: true pages should not be committed to the public docs repository`)
        }
        entries.push({
          collection,
          format: file.endsWith('.mdx') ? 'mdx' : 'md',
          locale,
          slug: toSlug(relative(localeDir, file)),
          filePath,
          frontmatter: res.data,
          body: parsed.content,
        })
      }
    }
  }

  if (entries.length === 0) {
    errors.push('No documentation files found to validate.')
  }

  // 2. MDX safety (bare `<` + real @mdx-js/mdx AST compilation)
  for (const entry of entries) {
    if (entry.format === 'mdx') {
      if (entry.body.includes('<=')) {
        errors.push(`${entry.filePath}: raw "<=" in MDX breaks compilation — use "≤" instead`)
      }
      if (/<\d/.test(entry.body)) {
        errors.push(`${entry.filePath}: raw "<" followed by a digit in MDX breaks compilation — use "≤" or prose`)
      }
    }
    try {
      await compile(entry.body, {
        format: entry.format,
        remarkPlugins: [remarkGfm, remarkMdxSafety],
      })
    } catch (err) {
      errors.push(`${entry.filePath}: MDX safety/compile check failed — ${err.message}`)
    }
  }

  // 3. Broken internal links & broken heading anchors
  const knownPages = new Set(
    entries.map((e) => `${e.locale}:/${e.collection}${e.slug.length ? `/${e.slug.join('/')}` : ''}`)
  )
  const knownAnchors = new Map(
    entries.map((e) => [
      `${e.locale}:/${e.collection}${e.slug.length ? `/${e.slug.join('/')}` : ''}`,
      new Set(extractHeadings(e.body).map((h) => h.id)),
    ])
  )

  const linkPatterns = [/\]\((\/[^)\s]*)\)/g, /href=["'](\/[^"']*)["']/g]
  for (const entry of entries) {
    for (const pattern of linkPatterns) {
      pattern.lastIndex = 0
      let match
      while ((match = pattern.exec(entry.body)) !== null) {
        const href = match[1].split('#')[0].split('?')[0].replace(/\/$/, '')
        if (!href) continue
        const targetCol = href.split('/')[1]
        if (!targetCol || !COLLECTIONS.includes(targetCol)) continue
        if (!knownPages.has(`${entry.locale}:${href}`)) {
          errors.push(`${entry.filePath}: broken internal link → ${match[1]}`)
        }
      }
    }

    for (const match of entry.body.matchAll(/\]\((\/[^)\s]*#[^)\s]+)\)/g)) {
      const [rawPath, fragment] = match[1].split('#')
      const path = rawPath.replace(/\/$/, '')
      const targetCol = path.split('/')[1]
      if (!targetCol || !COLLECTIONS.includes(targetCol)) continue
      const anchors = knownAnchors.get(`${entry.locale}:${path}`)
      if (!anchors) continue
      let decoded = fragment
      try {
        decoded = decodeURIComponent(fragment)
      } catch {
        // keep raw fragment
      }
      if (!anchors.has(decoded)) {
        errors.push(`${entry.filePath}: broken heading anchor → ${match[1]}`)
      }
    }
  }

  // 4. OpenAPI YAML checks
  const openApiRoot = join(ROOT, 'api-reference', '_openapi')
  const openApiDocs = new Map() // locale -> Map(file -> parsed)
  let openApiLocales = []
  try {
    openApiLocales = readdirSync(openApiRoot)
      .filter((name) => !name.startsWith('.') && lstatSync(join(openApiRoot, name)).isDirectory())
      .sort()
  } catch {
    errors.push('Missing api-reference/_openapi directory')
  }

  for (const locale of openApiLocales) {
    const localeDir = join(openApiRoot, locale)
    const docsMap = new Map()
    for (const file of readdirSync(localeDir).sort()) {
      if (!file.endsWith('.yaml')) continue
      const fullPath = join(localeDir, file)
      if (!lstatSync(fullPath).isFile()) continue
      const rel = `api-reference/_openapi/${locale}/${file}`
      const raw = readFileSync(fullPath, 'utf8')
      const serverUrls = [...raw.matchAll(/^\s*- url: (\S+)/gm)].map((m) => m[1])
      if (serverUrls.length === 0) {
        errors.push(`${rel}: missing servers[].url`)
      }
      for (const url of serverUrls) {
        if (url !== 'https://{{GATEWAY_HOST}}') {
          errors.push(`${rel}: servers[].url must be "https://{{GATEWAY_HOST}}", got "${url}"`)
        }
      }
      try {
        docsMap.set(file, YAML.parse(raw))
      } catch (err) {
        errors.push(`${rel}: invalid YAML — ${err.message}`)
      }
    }
    openApiDocs.set(locale, docsMap)
  }

  // Bilingual OpenAPI structural parity
  if (openApiLocales.length > 1) {
    const stripProse = (doc) =>
      JSON.stringify(doc, (key, value) =>
        key === 'description' || key === 'summary' || key === 'title' ? undefined : value
      )

    const [baseLocale, ...otherLocales] = openApiLocales
    const baseDocs = openApiDocs.get(baseLocale)
    const baseFiles = [...baseDocs.keys()].sort()
    for (const locale of otherLocales) {
      const otherDocs = openApiDocs.get(locale)
      const otherFiles = [...otherDocs.keys()].sort()
      if (JSON.stringify(baseFiles) !== JSON.stringify(otherFiles)) {
        errors.push(
          `OpenAPI file list mismatch between ${baseLocale} and ${locale}`
        )
        continue
      }
      for (const file of baseFiles) {
        if (stripProse(baseDocs.get(file)) !== stripProse(otherDocs.get(file))) {
          errors.push(
            `OpenAPI structure mismatch between ${baseLocale}/${file} and ${locale}/${file} (only description/summary/title may differ)`
          )
        }
      }
    }
  }

  // Verify every `openapi:` reference & `<Operation />` presence
  for (const entry of entries) {
    if (entry.collection !== 'api-reference') continue
    const ref = entry.frontmatter.openapi
    if (!ref) continue

    const [file, opId] = ref.split('#')
    if (!file || !opId) {
      errors.push(`${entry.filePath}: invalid openapi reference "${ref}" (expected "file.yaml#operationId")`)
      continue
    }

    const localeMap = openApiDocs.get(entry.locale) ?? openApiDocs.get(openApiLocales[0])
    const doc = localeMap?.get(file)
    if (!doc) {
      errors.push(`${entry.filePath}: openapi spec file "${file}" not found under api-reference/_openapi/${entry.locale}/`)
    } else {
      let found = false
      for (const methods of Object.values(doc.paths ?? {})) {
        for (const op of Object.values(methods ?? {})) {
          if (op && op.operationId === opId) {
            found = true
            break
          }
        }
        if (found) break
      }
      if (!found) {
        errors.push(`${entry.filePath}: operationId "${opId}" not found in ${file}`)
      }
    }

    if (!/<Operation\b[^>]*\/>/.test(entry.body)) {
      errors.push(`${entry.filePath}: has openapi frontmatter but is missing <Operation /> in body`)
    }
  }

  // 5. Non-blocking notice for stale translations (external contributors only need to edit 1 locale)
  const byKey = new Map(entries.map((e) => [`${e.collection}:${e.locale}:${e.slug.join('/')}`, e]))
  for (const entry of entries) {
    const src = entry.frontmatter.source
    if (!src) continue
    const original = byKey.get(`${entry.collection}:${src.locale}:${entry.slug.join('/')}`)
    const actual = original ? sourceHash(original.body) : null
    if (actual !== src.hash) {
      warnings.push(
        `${entry.filePath}: translation hash differs from ${src.locale} source (non-blocking — maintainers will sync translations after merge)`
      )
    }
  }

  console.log(`Checked ${entries.length} docs across ${COLLECTIONS.join(', ')}.`)
  if (warnings.length > 0) {
    console.log(`\nNotices (${warnings.length}, non-blocking):`)
    for (const w of warnings.slice(0, 10)) console.log(`  - ${w}`)
    if (warnings.length > 10) console.log(`  ... and ${warnings.length - 10} more`)
  }

  if (errors.length > 0) {
    console.error(`\nValidation failed with ${errors.length} error(s):`)
    for (const err of errors) console.error(`  ✗ ${err}`)
    process.exit(1)
  }

  console.log('✓ All documentation checks passed.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
