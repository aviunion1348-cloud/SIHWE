#!/usr/bin/env node
/*
 * Pre build secret scanner.
 *
 * Walks the tracked tree and fails the build on anything that looks like key
 * material. This runs before every deploy rather than as a nightly job,
 * because a secret that reaches the registry is already burned.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'

const ROOT = process.cwd()

const SKIP_DIR = new Set([
  'node_modules', '.git', 'dist', '.vercel', 'coverage', '.vite', 'public'
])

const SKIP_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.ico', '.mp4', '.webm',
  '.mp3', '.wav', '.woff', '.woff2', '.ttf', '.otf', '.pdf', '.zip', '.gz'
])

const RULES = [
  { id: 'private-key-block', re: /-----BEGIN (RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { id: 'aws-access-key-id', re: /\b(?:AKIA|ASIA|AGPA|AIDA|AROA)[0-9A-Z]{16}\b/ },
  { id: 'aws-secret', re: /aws_secret_access_key\s*[=:]\s*['"]?[A-Za-z0-9/+=]{40}/i },
  { id: 'google-api-key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { id: 'mapbox-secret-token', re: /\bsk\.eyJ[0-9A-Za-z_-]{20,}/ },
  { id: 'slack-token', re: /\bxox[abprs]-[0-9A-Za-z-]{10,}/ },
  { id: 'github-token', re: /\bgh[pousr]_[0-9A-Za-z]{36,}\b/ },
  { id: 'stripe-live-key', re: /\b[sr]k_live_[0-9A-Za-z]{20,}\b/ },
  { id: 'openai-key', re: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/ },
  { id: 'jwt-literal', re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  { id: 'db-connection-uri', re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s'"<>]*:[^\s'"@<>]+@/i },
  { id: 'basic-auth-in-url', re: /https?:\/\/[A-Za-z0-9._%-]+:[^\s'"@/]{4,}@/ },
  { id: 'generic-assigned-secret', re: /\b(?:api[_-]?key|secret|passwd|password|token|auth[_-]?token|client[_-]?secret)\s*[:=]\s*['"][^'"\s]{16,}['"]/i },
  { id: 'high-entropy-hex', re: /\b[0-9a-f]{48,}\b/i }
]

/* Lines that are documentation about secrets rather than secrets. */
const ALLOW = [
  /placeholder/i,
  /example/i,
  /never commit/i,
  /\bxxx+\b/i,
  /your[_-]?(key|token|secret)/i,
  /sha512-/,            // lockfile integrity digests
  /integrity/i,
  /scan-secrets/        // this file describing its own patterns
]

const findings = []

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    let st
    try { st = statSync(full) } catch { continue }
    if (st.isDirectory()) {
      if (SKIP_DIR.has(entry)) continue
      walk(full)
      continue
    }
    if (SKIP_EXT.has(extname(entry).toLowerCase())) continue
    if (st.size > 3_000_000) continue
    const rel = relative(ROOT, full)
    if (rel === join('tools', 'scan-secrets.mjs')) continue
    // The release manifest is a list of sha256 digests by construction. It is
    // integrity data, not credential material, and is verified separately with
    // sha256sum -c.
    if (rel === join('docs', 'MANIFEST.sha256')) continue

    let text
    try { text = readFileSync(full, 'utf8') } catch { continue }
    const lines = text.split('\n')
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i]
      if (line.length > 800) continue
      if (ALLOW.some(a => a.test(line))) continue
      for (const rule of RULES) {
        if (rule.re.test(line)) {
          findings.push({ file: rel, line: i + 1, rule: rule.id, text: line.trim().slice(0, 110) })
        }
      }
    }
  }
}

walk(ROOT)

if (findings.length) {
  console.error('\nSecret scan failed. Remove these before building.\n')
  for (const f of findings) {
    console.error(`  ${f.file}:${f.line}  [${f.rule}]`)
    console.error(`    ${f.text}`)
  }
  console.error(`\n${findings.length} finding(s).\n`)
  process.exit(1)
}

console.log('Secret scan clean. No credential material in the tree.')
