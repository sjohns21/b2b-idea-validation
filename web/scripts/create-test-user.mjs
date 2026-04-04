/**
 * Register a test user against InsForge (same endpoint as the sign-up form).
 *
 * Usage (from web/):
 *   node --env-file=.env.local ./scripts/create-test-user.mjs
 *   node --env-file=.env.local ./scripts/create-test-user.mjs you@example.com 'your-password' 'Your Name'
 *
 * Requires INSFORGE_ANON_KEY. Uses NEXT_PUBLIC_INSFORGE_URL or http://localhost:7130.
 */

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
  console.error(
    'Missing INSFORGE_ANON_KEY. Create web/.env.local from web/.env.example, then run:\n' +
      '  cd web && node --env-file=.env.local ./scripts/create-test-user.mjs'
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

const res = await fetch(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${anonKey}`,
  },
  body: JSON.stringify(body),
})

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
