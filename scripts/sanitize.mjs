#!/usr/bin/env node
// Sanity check for public repo hygiene: tracked files must not contain
// machine-specific absolute paths, private key material, or common secret
// tokens. Run with `npm run sanitize`; exits non-zero with a list of hits.

import { execFileSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')

const FORBIDDEN = [
  { name: 'local-absolute-path', re: /(?:^|[\s(`"'=])(?:\/mnt\/|\/home\/|\/Users\/|[A-Za-z]:\\Users\\)/ },
  { name: 'private-key', re: /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/ },
  { name: 'openai-like-key', re: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: 'github-token', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/ },
  { name: 'github-pat', re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: 'aws-access-key', re: /\bAKIA[0-9A-Z]{16}\b/ },
]

const SKIP = [/^package-lock\.json$/, /^VERSION$/, /^CHANGELOG\.md$/, /^scripts\/sanitize\.mjs$/]
const MAX_BYTES = 1_000_000

let files
try {
  files = execFileSync('git', ['-C', root, 'ls-files', '-z'], { encoding: 'utf8' })
    .split('\0')
    .filter(Boolean)
} catch {
  files = []
}

const findings = []
for (const file of files) {
  if (SKIP.some((re) => re.test(file))) continue
  const full = resolve(root, file)
  let stat
  try {
    stat = statSync(full)
  } catch {
    continue
  }
  if (!stat.isFile() || stat.size > MAX_BYTES) continue
  const buffer = readFileSync(full)
  if (buffer.includes(0)) continue
  const lines = buffer.toString('utf8').split('\n')
  for (let i = 0; i < lines.length; i++) {
    for (const rule of FORBIDDEN) {
      if (rule.re.test(lines[i])) {
        findings.push(`${file}:${i + 1}: ${rule.name}`)
      }
    }
  }
}

if (findings.length > 0) {
  console.error('sanitize check failed:')
  for (const finding of findings) console.error(`  ${finding}`)
  process.exit(1)
}

console.log(`sanitize check OK (${files.length} tracked files scanned)`)
