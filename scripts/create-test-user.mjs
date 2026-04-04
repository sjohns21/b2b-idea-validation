#!/usr/bin/env node
/**
 * Wrapper: run from repo root or from web/
 *   node scripts/create-test-user.mjs
 *   node web/scripts/create-test-user.mjs
 */
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const script = path.join(root, 'web', 'scripts', 'create-test-user.mjs')
const webDir = path.join(root, 'web')

const result = spawnSync(process.execPath, [script, ...process.argv.slice(2)], {
  cwd: webDir,
  stdio: 'inherit',
  env: process.env,
})

process.exit(result.status === null ? 1 : result.status)
