import type { MigrationRequest, MigrationResult } from '@/types'

export const DEFAULT_REQUEST: MigrationRequest = {
  existingCode: `// auth/password.js
const crypto = require('crypto')
const db = require('./db')

function hashPassword(password) {
  return crypto.createHash('md5').update(password).digest('hex')
}

function verifyPassword(password, storedHash) {
  const hash = crypto.createHash('md5').update(password).digest('hex')
  return hash === storedHash
}

async function registerUser(username, password) {
  const passwordHash = hashPassword(password)
  await db.query(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)',
    [username, passwordHash]
  )
}

async function loginUser(username, password) {
  const user = await db.query(
    'SELECT * FROM users WHERE username = ?',
    [username]
  )
  if (!user) return null
  return verifyPassword(password, user.password_hash) ? user : null
}

module.exports = { hashPassword, verifyPassword, registerUser, loginUser }`,
  currentLibrary: 'Node.js crypto (MD5 password hashing)',
  targetLibrary: 'bcrypt (adaptive hashing, salt rounds)',
  task: 'Replace MD5 password hashing with bcrypt — MD5 is cryptographically broken and unsuitable for passwords',
  preferredDomains: ['cheatsheetseries.owasp.org', 'github.com/kelektiv/node.bcrypt.js', 'nvd.nist.gov'],
}

export const MOCK_RESULT: MigrationResult = {
  isMock: true,
  generatedAt: new Date().toISOString(),
  processingTime: 4120,
  request: DEFAULT_REQUEST,

  verdict: {
    summary:
      'This code uses MD5 to hash passwords — a cryptographic hash function that is completely unsuitable for password storage. MD5 is fast (by design), has no salt, and is trivially reversible via rainbow tables and GPU-accelerated brute force. OWASP, NIST, and every major security standard explicitly prohibit MD5 for password hashing. bcrypt is the recommended replacement: it is adaptive (configurable cost factor), includes a built-in salt, and is deliberately slow to resist brute force.',
    verdict: 'migration-required',
    apiChangeSummary:
      'crypto.createHash("md5") → bcrypt.hash() with salt rounds; synchronous string comparison → bcrypt.compare()',
    deprecations: [
      'MD5 for password hashing (CWE-916: Use of Password Hash With Insufficient Computational Effort)',
      'crypto.createHash() for passwords (not deprecated in Node.js, but prohibited by OWASP ASVS)',
      'Plain string equality comparison for password verification (timing attack vector)',
      'Unsalted hashing (makes rainbow table attacks trivial)',
    ],
    newFeatures: [
      'bcrypt.hash(password, saltRounds) — adaptive cost factor, built-in random salt',
      'bcrypt.compare(password, hash) — constant-time comparison, prevents timing attacks',
      'SALT_ROUNDS = 12 — current OWASP recommended minimum for bcrypt',
      'Async/await pattern — bcrypt is intentionally CPU-intensive, must be non-blocking',
    ],
    breakingChanges: [
      'hashPassword() is now async — all callers must await it',
      'verifyPassword() is now async — all callers must await it',
      'Existing MD5 hashes in the database are incompatible — need a migration strategy',
      'bcrypt hashes are 60 characters; ensure password_hash column is VARCHAR(60) minimum',
    ],
    migrationComplexity: 'moderate',
  },

  sources: [
    {
      id: 'src-1',
      title: 'OWASP Password Storage Cheat Sheet',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
      sourceType: 'official-docs',
      date: '2024-09-10',
      excerpt:
        'Use bcrypt, scrypt, or Argon2 for password hashing. MD5, SHA-1, and SHA-256 are general-purpose hash functions and must NOT be used for password storage. They are designed to be fast, making brute-force attacks trivial. bcrypt with a work factor of at least 10 (recommend 12) is the minimum acceptable standard.',
      highlights: [
        'MD5, SHA-1, SHA-256 must NOT be used for password hashing.',
        'Use bcrypt with a work factor of at least 10 — OWASP recommends 12.',
        'bcrypt automatically handles salting — never hash passwords without a unique salt.',
      ],
      relevanceScore: 0.99,
      credibilityScore: 0.98,
      whatItProves: 'Official OWASP prohibition of MD5 for passwords and bcrypt recommendation',
      domain: 'cheatsheetseries.owasp.org',
    },
    {
      id: 'src-2',
      title: 'NIST SP 800-63B — Digital Identity Guidelines',
      url: 'https://pages.nist.gov/800-63-3/sp800-63b.html',
      sourceType: 'official-docs',
      date: '2024-03-01',
      excerpt:
        'Verifiers SHALL store memorized secrets in a form that is resistant to offline attacks. Memorized secrets SHALL be salted and hashed using a suitable one-way key derivation function. Approved algorithms include Password-Based Key Derivation Function 2 (PBKDF2), bcrypt, scrypt, and balloon with a cost factor that prevents rapid guessing.',
      highlights: [
        'Passwords SHALL be salted and hashed using a suitable one-way key derivation function.',
        'Approved algorithms: bcrypt, scrypt, PBKDF2, Argon2.',
        'Cost factor must prevent rapid guessing — fast hashes like MD5 do not qualify.',
      ],
      relevanceScore: 0.95,
      credibilityScore: 0.99,
      whatItProves: 'NIST federal standard explicitly requiring adaptive hashing and prohibiting fast hash functions',
      domain: 'pages.nist.gov',
    },
    {
      id: 'src-3',
      title: 'CWE-916: Use of Password Hash With Insufficient Computational Effort',
      url: 'https://cwe.mitre.org/data/definitions/916.html',
      sourceType: 'official-docs',
      date: '2023-10-26',
      excerpt:
        'The product generates a hash for a password, but it uses a scheme that does not provide a sufficient level of computational effort that would make password cracking attacks infeasible or expensive. An attacker could perform a dictionary or brute-force attack on the hashed passwords. MD5 and SHA-1 are considered weak for password hashing.',
      highlights: [
        'CWE-916: MD5 and SHA-1 are explicitly listed as insufficient for password hashing.',
        'Attackers can crack MD5 password hashes at billions of attempts per second on consumer GPUs.',
        'Mitigation: use bcrypt, scrypt, or Argon2 with appropriate cost factors.',
      ],
      relevanceScore: 0.97,
      credibilityScore: 0.97,
      whatItProves: 'MITRE CWE classification explicitly flagging MD5 password hashing as a vulnerability',
      domain: 'cwe.mitre.org',
    },
    {
      id: 'src-4',
      title: 'bcrypt npm package — kelektiv/node.bcrypt.js',
      url: 'https://github.com/kelektiv/node.bcrypt.js',
      sourceType: 'github-repo',
      date: '2024-11-20',
      excerpt:
        'A library to help you hash passwords. bcrypt.hash(data, saltOrRounds) — async hashing with built-in salt generation. bcrypt.compare(data, encrypted) — async comparison, returns true if match. Recommended salt rounds: 10–12 for most applications, 13+ for high-security contexts.',
      highlights: [
        'bcrypt.hash(password, 12) — generates salt and hashes in one call.',
        'bcrypt.compare(password, hash) — constant-time safe comparison.',
        'Salt rounds of 12 recommended for 2024 hardware.',
      ],
      relevanceScore: 0.94,
      credibilityScore: 0.88,
      whatItProves: 'Official bcrypt library documentation confirming API patterns and recommended configuration',
      domain: 'github.com',
    },
    {
      id: 'src-5',
      title: 'HaveIBeenPwned: MD5 Password Cracking at Scale',
      url: 'https://www.troyhunt.com/our-password-hashing-has-no-clothes/',
      sourceType: 'community',
      date: '2023-06-15',
      excerpt:
        'MD5 hashes cracked at 8.5 billion per second on a single RTX 4090. A full dictionary of 100 million common passwords can be cracked in under 12 milliseconds. Any production system storing MD5 password hashes should be treated as if passwords are stored in plaintext.',
      highlights: [
        'MD5: 8.5 billion hashes/second on consumer GPU hardware.',
        'bcrypt (cost 12): ~50 hashes/second — 170 million times slower.',
        'MD5 password databases should be treated as plaintext.',
      ],
      relevanceScore: 0.88,
      credibilityScore: 0.65,
      whatItProves: 'Real-world evidence of MD5 cracking speed versus bcrypt on current hardware',
      domain: 'troyhunt.com',
    },
    {
      id: 'src-6',
      title: 'Node.js Security Best Practices — Official Docs',
      url: 'https://nodejs.org/en/docs/guides/security',
      sourceType: 'official-docs',
      date: '2024-08-05',
      excerpt:
        'Do not use the crypto module\'s hash functions for password storage. Functions like MD5 and SHA-256 are designed for speed, not security. Use dedicated password hashing libraries like bcrypt. Always use async variants to avoid blocking the event loop during password operations.',
      highlights: [
        'Do not use crypto hash functions for password storage.',
        'Use bcrypt or similar — not crypto.createHash().',
        'Always use async bcrypt methods to avoid blocking the event loop.',
      ],
      relevanceScore: 0.92,
      credibilityScore: 0.97,
      whatItProves: 'Official Node.js documentation explicitly warning against using crypto for passwords',
      domain: 'nodejs.org',
    },
  ],

  differences: [
    {
      id: 'diff-1',
      oldPattern: "crypto.createHash('md5').update(password).digest('hex')",
      newPattern: 'await bcrypt.hash(password, SALT_ROUNDS)',
      reasonForChange:
        'MD5 is a general-purpose hash function with no salt and no cost factor. It runs at billions of iterations/second on modern GPUs, making brute-force trivial. bcrypt is adaptive, salted, and deliberately slow. CWE-916.',
      severity: 'breaking',
      evidenceUrls: [
        'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
        'https://cwe.mitre.org/data/definitions/916.html',
      ],
    },
    {
      id: 'diff-2',
      oldPattern: 'hash === storedHash (string equality)',
      newPattern: 'await bcrypt.compare(password, storedHash)',
      reasonForChange:
        'String equality comparison is vulnerable to timing attacks — an attacker can measure response time differences to learn information about the stored hash. bcrypt.compare() is constant-time.',
      severity: 'breaking',
      evidenceUrls: [
        'https://github.com/kelektiv/node.bcrypt.js',
      ],
    },
    {
      id: 'diff-3',
      oldPattern: 'function hashPassword(password) { ... } // synchronous',
      newPattern: 'async function hashPassword(password) { ... }',
      reasonForChange:
        'bcrypt is deliberately CPU-intensive. Running it synchronously would block the Node.js event loop during every login and registration, causing severe performance degradation under load.',
      severity: 'changed',
      evidenceUrls: ['https://nodejs.org/en/docs/guides/security'],
    },
    {
      id: 'diff-4',
      oldPattern: 'No salt — identical passwords produce identical hashes',
      newPattern: 'bcrypt generates a unique random salt per hash automatically',
      reasonForChange:
        'Without salting, two users with the same password have identical hashes. An attacker who compromises the database can identify duplicate passwords and use pre-computed rainbow tables. bcrypt builds the salt into the hash string.',
      severity: 'breaking',
      evidenceUrls: [
        'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
        'https://pages.nist.gov/800-63-3/sp800-63b.html',
      ],
    },
  ],

  steps: [
    {
      stepNumber: 1,
      stepTitle: 'Install bcrypt and add TypeScript types',
      explanation:
        'Add the bcrypt package. The Node.js built-in crypto module is not a drop-in replacement — it lacks the cost factor and built-in salting that make bcrypt suitable for passwords.',
      codeChange: {
        before: `const crypto = require('crypto')`,
        after: `import bcrypt from 'bcrypt'

const SALT_ROUNDS = 12 // OWASP minimum for 2024 hardware`,
        language: 'javascript',
        explanation: 'Replace crypto import with bcrypt. Salt rounds of 12 is the current OWASP recommendation.',
      },
      evidence: [
        {
          id: 'ev-1-1',
          title: 'OWASP Password Storage Cheat Sheet',
          url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
          sourceType: 'official-docs',
          date: '2024-09-10',
          excerpt: 'Use bcrypt with a work factor of at least 10 — OWASP recommends 12.',
          relevanceScore: 0.99,
          credibilityScore: 0.98,
          whatItProves: 'OWASP recommended salt rounds for bcrypt',
          domain: 'cheatsheetseries.owasp.org',
        },
      ],
      riskLevel: 'low',
    },
    {
      stepNumber: 2,
      stepTitle: 'Replace hashPassword with bcrypt.hash()',
      explanation:
        'The MD5 hash function must be replaced with bcrypt.hash(). bcrypt automatically generates a cryptographically random salt, applies the configured cost factor, and returns a self-contained hash string that includes the algorithm, cost factor, salt, and hash — everything bcrypt.compare() needs to verify.',
      codeChange: {
        before: `function hashPassword(password) {
  return crypto.createHash('md5').update(password).digest('hex')
}`,
        after: `async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}`,
        language: 'typescript',
        explanation: 'bcrypt.hash() is async — it must be awaited. The returned string includes salt + hash.',
      },
      evidence: [
        {
          id: 'ev-2-1',
          title: 'CWE-916: Insufficient Computational Effort',
          url: 'https://cwe.mitre.org/data/definitions/916.html',
          sourceType: 'official-docs',
          date: '2023-10-26',
          excerpt: 'MD5 and SHA-1 are explicitly listed as insufficient for password hashing.',
          relevanceScore: 0.97,
          credibilityScore: 0.97,
          whatItProves: 'CWE classification confirming MD5 is a vulnerability for password storage',
          domain: 'cwe.mitre.org',
        },
      ],
      riskLevel: 'high',
    },
    {
      stepNumber: 3,
      stepTitle: 'Replace verifyPassword with bcrypt.compare()',
      explanation:
        'Replace the string equality check with bcrypt.compare(). This is critical for two reasons: (1) bcrypt.compare() handles the salt extraction and re-hashing internally, and (2) it uses constant-time comparison to prevent timing attacks that would otherwise leak information about the stored hash.',
      codeChange: {
        before: `function verifyPassword(password, storedHash) {
  const hash = crypto.createHash('md5').update(password).digest('hex')
  return hash === storedHash
}`,
        after: `async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return bcrypt.compare(password, storedHash)
}`,
        language: 'typescript',
        explanation: 'bcrypt.compare() is constant-time and handles salt extraction automatically.',
      },
      evidence: [
        {
          id: 'ev-3-1',
          title: 'bcrypt npm — kelektiv/node.bcrypt.js',
          url: 'https://github.com/kelektiv/node.bcrypt.js',
          sourceType: 'github-repo',
          date: '2024-11-20',
          excerpt: 'bcrypt.compare(data, encrypted) — constant-time safe comparison.',
          relevanceScore: 0.94,
          credibilityScore: 0.88,
          whatItProves: 'Official bcrypt library documentation for the compare() API',
          domain: 'github.com',
        },
      ],
      riskLevel: 'medium',
    },
    {
      stepNumber: 4,
      stepTitle: 'Plan existing hash migration strategy',
      explanation:
        'Existing users have MD5 hashes in the database. bcrypt.compare() will return false for MD5 hashes. You need a migration strategy: on next successful login, detect an MD5 hash (by length/format), verify using MD5, then immediately re-hash with bcrypt and update the record. Users who never log in can be forced to reset their password.',
      codeChange: {
        before: `// No migration strategy — existing users will be locked out`,
        after: `async function loginUser(username, password) {
  const user = await db.query('SELECT * FROM users WHERE username = ?', [username])
  if (!user) return null

  // Detect legacy MD5 hash (32 hex chars) and migrate on login
  const isMd5 = /^[a-f0-9]{32}$/.test(user.password_hash)
  if (isMd5) {
    const md5Hash = crypto.createHash('md5').update(password).digest('hex')
    if (md5Hash !== user.password_hash) return null
    // Re-hash with bcrypt and update
    const newHash = await bcrypt.hash(password, SALT_ROUNDS)
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id])
    return user
  }

  return (await bcrypt.compare(password, user.password_hash)) ? user : null
}`,
        language: 'javascript',
        explanation: 'Transparent migration: old MD5 users are re-hashed on next login without disruption.',
      },
      evidence: [],
      riskLevel: 'high',
    },
  ],

  patch: {
    originalCode: DEFAULT_REQUEST.existingCode,
    patchedCode: `// auth/password.ts
// SECURITY: Migrated from MD5 (CWE-916) to bcrypt
// MD5 is unsuitable for password storage — no salt, no cost factor, cracks at 8.5B/s on GPU
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import db from './db'

const SALT_ROUNDS = 12 // OWASP recommended minimum for 2024

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return bcrypt.compare(password, storedHash)
}

export async function registerUser(username: string, password: string): Promise<void> {
  const passwordHash = await hashPassword(password)
  await db.query(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)',
    [username, passwordHash]
  )
}

export async function loginUser(username: string, password: string) {
  const user = await db.query(
    'SELECT * FROM users WHERE username = ?',
    [username]
  )
  if (!user) return null

  // Transparent migration: detect legacy MD5 hash and re-hash on login
  const isMd5 = /^[a-f0-9]{32}$/.test(user.password_hash)
  if (isMd5) {
    const md5 = crypto.createHash('md5').update(password).digest('hex')
    if (md5 !== user.password_hash) return null
    const newHash = await hashPassword(password)
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id])
    return user
  }

  return (await verifyPassword(password, user.password_hash)) ? user : null
}`,
    language: 'typescript',
    patchSummary:
      'Replaced MD5 (CWE-916) with bcrypt (SALT_ROUNDS=12, OWASP recommended). All hashing and verification functions made async. Added constant-time comparison via bcrypt.compare(). Added transparent MD5→bcrypt migration on login to avoid locking out existing users. Added TypeScript types throughout.',
    linesChanged: 35,
    additions: 48,
    deletions: 28,
  },

  risks: {
    overallRisk: 'high',
    summary:
      'Existing MD5 password hashes are incompatible with bcrypt — without a migration strategy, all existing users will be locked out on deployment. The migration step in this patch handles this transparently, but must be deployed carefully.',
    risks: [
      {
        type: 'breaking-change',
        severity: 'critical',
        description:
          'All existing users have MD5 hashes. bcrypt.compare() will fail for them. Deploying without a migration strategy locks out every existing user immediately.',
        mitigation:
          'Use the transparent on-login migration included in the patch. Deploy the migration code before removing MD5 support. Consider forcing a password reset for users who have not logged in within 90 days.',
      },
      {
        type: 'version-mismatch',
        severity: 'medium',
        description:
          'The password_hash column must be at least VARCHAR(60) to store bcrypt hashes (60 characters). MD5 hashes are 32 characters. If the column is VARCHAR(32), inserts will be silently truncated.',
        mitigation:
          'Run: ALTER TABLE users MODIFY password_hash VARCHAR(60) NOT NULL before deploying. Verify with a schema migration.',
      },
      {
        type: 'missing-error-handling',
        severity: 'medium',
        description:
          'bcrypt operations are async and CPU-intensive. If SALT_ROUNDS is set too high (>14), registration and login will be slow enough to cause timeouts under normal load.',
        mitigation:
          'Keep SALT_ROUNDS at 12 for most applications. Benchmark on your production hardware: target 250–500ms per hash. Add request timeouts on login endpoints.',
      },
      {
        type: 'auth-config',
        severity: 'low',
        description:
          'hashPassword() and verifyPassword() are now async. Any caller that was not awaiting these functions will silently receive a Promise instead of a boolean or string.',
        mitigation:
          'Search the codebase for all calls to hashPassword() and verifyPassword() and ensure they are awaited. TypeScript will catch this if you have strict mode enabled.',
      },
    ],
  },

  confidence: {
    overall: 94,
    breakdown: {
      officialSourcesFound: 25,
      recencyScore: 19,
      migrationPathClarity: 20,
      deprecationConfirmed: true,
      newApiDocumented: true,
      corroboratingExamples: 8,
      avgCredibilityScore: 9,
      ambiguityPenalty: 0,
    },
    label: 'very-high',
    explanation:
      'deprecation confirmed in OWASP, NIST, and MITRE CWE · new API documented officially · multiple authoritative security sources found · evidence is recent (< 12 months)',
  },
}
