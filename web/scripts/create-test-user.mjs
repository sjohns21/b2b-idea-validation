/**
 * Register a test user against InsForge (same endpoint as the sign-up form).
 *
 * Usage:
 *   From web/:  node ./scripts/create-test-user.mjs
 *   From repo root:  node scripts/create-test-user.mjs
 *   npm run create-test-user   (from web/)
 *
 * Loads web/.env.local automatically (no Node --env-file required). You can still export vars in the shell.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function loadDotenvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '')
  for (const line of raw.split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const eq = t.indexOf('=')
    if (eq === -1) continue
    const key = t.slice(0, eq).trim()
    let value = t.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (key && process.env[key] === undefined) process.env[key] = value
  }
}

loadDotenvFile(path.join(__dirname, '..', '.env.local'))
loadDotenvFile(path.join(__dirname, '..', '.env'))

const baseUrl = (
  process.env.NEXT_PUBLIC_INSFORGE_URL ||
  process.env.INSFORGE_URL ||
  'http://localhost:7130'
).replace(/\/$/, '')
const anonKey = process.env.INSFORGE_ANON_KEY
const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '')

const email = process.argv[2] || 'test@example.com'
const password = process.argv[3] || 'testpass123'
const name = process.argv[4] || 'Test User'

if (!anonKey) {
  const tried = path.join(__dirname, '..', '.env.local')
  const exists = fs.existsSync(tried)
  const empty = exists && fs.statSync(tried).size === 0
  console.error(
    'Missing INSFORGE_ANON_KEY after loading web/.env.local.\n' +
      (empty
        ? 'Your web/.env.local file is empty on disk — save the file in the editor, then run again.\n'
        : !exists
          ? `No file at ${tried} — create it from web/.env.example and add INSFORGE_ANON_KEY.\n`
          : `Check that ${tried} has a line: INSFORGE_ANON_KEY=... (no quotes needed).\n`) +
      'Run:  node scripts/create-test-user.mjs  (repo root)  or  node ./scripts/create-test-user.mjs  (inside web/)'
  )
  process.exit(1)
}

const url = `${baseUrl}/api/auth/users?client_type=mobile`
const body = {
  email,
  password,
  name,
  redirectTo: `${appUrl}/sign-in`,
}

let res
try {
  res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${anonKey}`,
    },
    body: JSON.stringify(body),
  })
} catch (e) {
  const code = e && typeof e === 'object' && 'cause' in e && e.cause && typeof e.cause === 'object' && 'code' in e.cause ? e.cause.code : ''
  if (code === 'ECONNREFUSED' || /ECONNREFUSED/i.test(String(e))) {
    console.error(
      `Cannot connect to InsForge at ${baseUrl} (connection refused).\n` +
        'Start the InsForge backend locally, or set NEXT_PUBLIC_INSFORGE_URL in web/.env.local to your hosted API URL.'
    )
    process.exit(1)
  }
  throw e
}

const text = await res.text()
let parsed
try {
  parsed = JSON.parse(text)
} catch {
  parsed = text
}

if (!res.ok) {
  console.error(`HTTP ${res.status}`, parsed)
  process.exit(1)
}

console.log(`OK — user registered: ${email}`)
if (parsed?.requireEmailVerification) {
  console.log(
    'Email verification is required: check the inbox or InsForge logs, then verify on /sign-up or sign in after verifying.'
  )
} else if (parsed?.accessToken) {
  console.log('Session tokens returned (email verification may be off). You can sign in in the browser with this email and password.')
}
