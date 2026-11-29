#!/usr/bin/env node
/**
 * Fail when a tracked text file still points at the old repository identity.
 *
 * The internal API prefix (`/api/dsh-experience-optimizer`), data directory
 * (`$DSH_HOME/experience-optimizer`) and localStorage keys intentionally keep
 * the legacy spelling for compatibility, so this check only rejects the old
 * repository name in URL/owner contexts and the old root package name.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const allowlist = new Set(['CHANGELOG.md', 'docs/release-history.md'])
const skip = /\.(png|jpe?g|gif|webp|ico|woff2?|tgz|zip)$/i
const patterns = [
  /Starlit-Sky-code\/dsh-experience-optimizer/,
  /starlit-sky-code\.github\.io\/dsh-experience-optimizer/,
  /"name"\s*:\s*"dsh-experience-optimizer"/,
]

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)

const hits = []
for (const file of files) {
  if (allowlist.has(file) || skip.test(file)) continue
  let text
  try {
    text = readFileSync(file, 'utf8')
  } catch {
    continue
  }
  text.split('\n').forEach((line, index) => {
    if (patterns.some((pattern) => pattern.test(line))) {
      hits.push(`${file}:${index + 1}: ${line.trim().slice(0, 120)}`)
    }
  })
}

if (hits.length > 0) {
  console.error('Old repository identity still referenced:')
  for (const hit of hits) console.error(`- ${hit}`)
  console.error('\nUpdate these to dsh-plugin-trim (internal API/storage paths may stay).')
  process.exit(1)
}
console.log('Naming check passed: no stale repository identity.')
