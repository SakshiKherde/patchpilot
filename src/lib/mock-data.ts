import type { MigrationRequest, MigrationResult } from '@/types'

export const DEFAULT_REQUEST: MigrationRequest = {
  existingCode: `// pages/api/chat.js  (Next.js Pages Router + OpenAI SDK v3)
import { Configuration, OpenAIApi } from 'openai'

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
})
const openai = new OpenAIApi(configuration)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { messages } = req.body

  try {
    const completion = await openai.createChatCompletion({
      model: 'gpt-4',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    })

    const message = completion.data.choices[0].message.content

    res.status(200).json({ message })
  } catch (error) {
    console.error('OpenAI error:', error)
    res.status(500).json({ error: 'Failed to generate completion' })
  }
}`,
  currentLibrary: 'OpenAI JavaScript SDK v3 (Pages Router)',
  targetLibrary: 'OpenAI JavaScript SDK v4 + Responses API (App Router)',
  task: 'Migrate old chat completions endpoint to modern App Router with Responses API',
  preferredDomains: ['platform.openai.com', 'github.com/openai', 'nextjs.org'],
}

export const MOCK_RESULT: MigrationResult = {
  isMock: true,
  generatedAt: new Date().toISOString(),
  processingTime: 4820,
  request: DEFAULT_REQUEST,

  verdict: {
    summary:
      'This code uses the deprecated OpenAI JavaScript SDK v3 with the removed Configuration + OpenAIApi class pattern and the legacy createChatCompletion() method. The SDK was completely rewritten in v4 and the Responses API (openai.responses.create) is now the recommended stateless interface. The Next.js Pages Router API pattern should be migrated to an App Router route handler.',
    verdict: 'migration-required',
    apiChangeSummary:
      'OpenAI SDK v3 → v4 (complete rewrite); Chat Completions → Responses API; Pages Router → App Router',
    deprecations: [
      'Configuration class (removed in v4)',
      'OpenAIApi class (removed in v4)',
      'openai.createChatCompletion() (replaced by openai.responses.create())',
      'completion.data.choices accessor (.data wrapper removed in v4)',
      'Default export function handler(req, res) pattern (Pages Router)',
    ],
    newFeatures: [
      'new OpenAI({ apiKey }) — single class, auto-reads env vars',
      'openai.responses.create({ model, input }) — cleaner stateless API',
      'response.output_text — direct text accessor',
      'OpenAI.APIError — typed API error class',
      'export async function POST(request: Request) — App Router named exports',
    ],
    breakingChanges: [
      'Configuration and OpenAIApi classes no longer exist in openai package',
      'completion.data no longer exists; response shape is flat in v4',
      'Responses API uses input field (string or array) not messages array',
      'App Router requires Web API Request/Response, not Node.js req/res',
    ],
    migrationComplexity: 'moderate',
  },

  sources: [
    {
      id: 'src-1',
      title: 'OpenAI Node.js SDK v4 Migration Guide',
      url: 'https://github.com/openai/openai-node/blob/master/MIGRATION.md',
      sourceType: 'github-repo',
      date: '2024-03-15',
      excerpt:
        'The v4 SDK is a complete rewrite. The Configuration class and OpenAIApi class have been replaced by a single OpenAI class. All method names have been updated to match the REST API path: openai.chat.completions.create() instead of openai.createChatCompletion(). The response data is no longer nested under a .data property.',
      highlights: [
        'Configuration and OpenAIApi are no longer exported from the main package.',
        'openai.createChatCompletion() → openai.chat.completions.create()',
        'completion.data.choices[0] → completion.choices[0] (data accessor removed)',
      ],
      relevanceScore: 0.97,
      credibilityScore: 0.9,
      whatItProves: 'Official migration guide confirming all v3→v4 breaking changes',
      domain: 'github.com',
    },
    {
      id: 'src-2',
      title: 'OpenAI Responses API — API Reference',
      url: 'https://platform.openai.com/docs/api-reference/responses',
      sourceType: 'official-docs',
      date: '2025-02-10',
      excerpt:
        'The Responses API is a new stateful API combining the simplicity of Chat Completions with built-in tools. Use openai.responses.create() with the input field for single-turn interactions. The response includes output_text for easy text access.',
      highlights: [
        'openai.responses.create({ model, input }) is the recommended pattern for new projects.',
        'response.output_text provides the generated text directly.',
        'Built-in tools: web_search, file_search, computer_use.',
      ],
      relevanceScore: 0.96,
      credibilityScore: 0.98,
      whatItProves: 'Official documentation for the new Responses API — primary migration target',
      domain: 'platform.openai.com',
    },
    {
      id: 'src-3',
      title: 'Next.js Route Handlers — App Router',
      url: 'https://nextjs.org/docs/app/building-your-application/routing/route-handlers',
      sourceType: 'official-docs',
      date: '2024-11-05',
      excerpt:
        'Route Handlers allow you to create custom request handlers using the Web Request and Response APIs. Export named async functions (GET, POST, PUT, …) that accept a Request parameter and return a Response. Place route.ts files inside the app/ directory.',
      highlights: [
        'export async function POST(request: Request) replaces export default function handler(req, res)',
        'Return Response.json() or new Response() instead of res.json()',
        'Files named route.ts inside app/ directory',
      ],
      relevanceScore: 0.88,
      credibilityScore: 0.98,
      whatItProves: 'Official Next.js App Router API route pattern documentation',
      domain: 'nextjs.org',
    },
    {
      id: 'src-4',
      title: 'openai-node v4.0.0 Release Notes',
      url: 'https://github.com/openai/openai-node/releases/tag/v4.0.0',
      sourceType: 'changelog',
      date: '2023-08-16',
      excerpt:
        'BREAKING: This is a complete rewrite. Removed Configuration and OpenAIApi classes. New pattern: import OpenAI from "openai"; const client = new OpenAI(). All method names updated to match API path hierarchy. .data wrapper removed from responses.',
      highlights: [
        'BREAKING: Configuration and OpenAIApi removed',
        'BREAKING: All method names changed to match API paths',
        'NEW: Single OpenAI class with auto-configuration from env',
      ],
      relevanceScore: 0.94,
      credibilityScore: 0.92,
      whatItProves: 'Official changelog confirming v3→v4 breaking changes with explicit "BREAKING" flags',
      domain: 'github.com',
    },
    {
      id: 'src-5',
      title: 'Responses API vs Chat Completions — Migration Guide',
      url: 'https://platform.openai.com/docs/guides/responses-vs-chat-completions',
      sourceType: 'official-docs',
      date: '2025-01-28',
      excerpt:
        'The Responses API is the recommended API for new projects. Chat Completions continues to be supported. Use input (string or array) instead of messages. Use output_text instead of choices[0].message.content. For complex multi-turn, Responses API also supports stateful sessions.',
      highlights: [
        'Responses API recommended for new projects',
        'Use input field instead of messages array for single-turn',
        'response.output_text replaces completion.choices[0].message.content',
      ],
      relevanceScore: 0.92,
      credibilityScore: 0.98,
      whatItProves: 'Official guidance on adopting Responses API as the modern interface',
      domain: 'platform.openai.com',
    },
    {
      id: 'src-6',
      title: 'vercel/ai — Next.js + OpenAI Responses Example',
      url: 'https://github.com/vercel/ai/tree/main/examples/next-openai',
      sourceType: 'github-repo',
      date: '2025-03-08',
      excerpt:
        'Complete example of a Next.js App Router endpoint using the OpenAI SDK v4 and Responses API. Demonstrates TypeScript types, proper error handling with OpenAI.APIError, and clean route handler pattern.',
      highlights: [
        'openai.responses.create() inside App Router POST handler',
        'OpenAI.APIError for typed error handling with status codes',
        'Proper TypeScript Request/Response types',
      ],
      relevanceScore: 0.86,
      credibilityScore: 0.85,
      whatItProves: 'Real production-quality implementation from Vercel corroborating the migration pattern',
      domain: 'github.com',
    },
  ],

  differences: [
    {
      id: 'diff-1',
      oldPattern: "import { Configuration, OpenAIApi } from 'openai'",
      newPattern: "import OpenAI from 'openai'",
      reasonForChange:
        'SDK v4 complete rewrite replaced the Configuration + OpenAIApi two-class pattern with a single OpenAI class. The named exports Configuration and OpenAIApi no longer exist.',
      severity: 'breaking',
      evidenceUrls: [
        'https://github.com/openai/openai-node/blob/master/MIGRATION.md',
        'https://github.com/openai/openai-node/releases/tag/v4.0.0',
      ],
    },
    {
      id: 'diff-2',
      oldPattern: 'new Configuration({ apiKey }) + new OpenAIApi(configuration)',
      newPattern: 'new OpenAI({ apiKey: process.env.OPENAI_API_KEY })',
      reasonForChange:
        'Configuration class was removed. OpenAI class auto-reads OPENAI_API_KEY from environment variables and handles auth internally.',
      severity: 'breaking',
      evidenceUrls: ['https://github.com/openai/openai-node/blob/master/MIGRATION.md'],
    },
    {
      id: 'diff-3',
      oldPattern: 'openai.createChatCompletion({ model, messages, temperature, max_tokens })',
      newPattern: 'openai.responses.create({ model, input })',
      reasonForChange:
        'createChatCompletion no longer exists in v4. The Responses API is the recommended new interface for stateless interactions; it uses input (string) instead of messages array.',
      severity: 'breaking',
      evidenceUrls: [
        'https://platform.openai.com/docs/api-reference/responses',
        'https://platform.openai.com/docs/guides/responses-vs-chat-completions',
      ],
    },
    {
      id: 'diff-4',
      oldPattern: 'completion.data.choices[0].message.content',
      newPattern: 'response.output_text',
      reasonForChange:
        '.data wrapper was removed in v4 (responses are no longer wrapped in an Axios-style .data). Responses API exposes output_text as a direct shorthand.',
      severity: 'breaking',
      evidenceUrls: [
        'https://github.com/openai/openai-node/releases/tag/v4.0.0',
        'https://platform.openai.com/docs/guides/responses-vs-chat-completions',
      ],
    },
    {
      id: 'diff-5',
      oldPattern: "export default async function handler(req, res) { res.status(200).json({}) }",
      newPattern: 'export async function POST(request: Request) { return Response.json({}) }',
      reasonForChange:
        'Next.js App Router uses Web API Request/Response objects instead of Node.js http IncomingMessage/ServerResponse. Named exports replace the default handler export.',
      severity: 'changed',
      evidenceUrls: [
        'https://nextjs.org/docs/app/building-your-application/routing/route-handlers',
      ],
    },
    {
      id: 'diff-6',
      oldPattern: "model: 'gpt-4'",
      newPattern: "model: 'gpt-4o'",
      reasonForChange:
        'gpt-4o is the recommended model for the Responses API and offers better performance at lower cost. The original gpt-4 still works but is considered legacy.',
      severity: 'enhancement',
      evidenceUrls: ['https://platform.openai.com/docs/api-reference/responses'],
    },
  ],

  steps: [
    {
      stepNumber: 1,
      stepTitle: 'Update SDK import and initialization',
      explanation:
        'Remove the Configuration and OpenAIApi classes — they no longer exist in openai v4. Replace with the single OpenAI class. It auto-reads OPENAI_API_KEY from process.env, so passing the key explicitly is optional.',
      codeChange: {
        before: `import { Configuration, OpenAIApi } from 'openai'

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
})
const openai = new OpenAIApi(configuration)`,
        after: `import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})`,
        language: 'typescript',
        explanation: 'Single OpenAI class replaces the Configuration + OpenAIApi two-class pattern.',
      },
      evidence: [
        {
          id: 'ev-1-1',
          title: 'OpenAI Node.js SDK v4 Migration Guide',
          url: 'https://github.com/openai/openai-node/blob/master/MIGRATION.md',
          sourceType: 'github-repo',
          date: '2024-03-15',
          excerpt: 'Configuration and OpenAIApi are no longer exported from the main package.',
          relevanceScore: 0.97,
          credibilityScore: 0.9,
          whatItProves: 'Confirms Configuration and OpenAIApi are removed in v4',
          domain: 'github.com',
        },
      ],
      riskLevel: 'low',
    },
    {
      stepNumber: 2,
      stepTitle: 'Move from Pages Router to App Router',
      explanation:
        "Move the file from pages/api/chat.js to app/api/chat/route.ts. Export a named POST function instead of a default handler. Use the Web API's Request object and return a Response instead of calling res.json().",
      codeChange: {
        before: `// pages/api/chat.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const { messages } = req.body
  // ...
  res.status(200).json({ message })
}`,
        after: `// app/api/chat/route.ts
export async function POST(request: Request) {
  const { input } = await request.json()
  // ...
  return Response.json({ message })
}`,
        language: 'typescript',
        explanation:
          'Named export function replaces default handler. Web API Request/Response replaces Node.js req/res.',
      },
      evidence: [
        {
          id: 'ev-2-1',
          title: 'Next.js Route Handlers — App Router',
          url: 'https://nextjs.org/docs/app/building-your-application/routing/route-handlers',
          sourceType: 'official-docs',
          date: '2024-11-05',
          excerpt: 'Route Handlers are defined in a route.ts file inside the app directory.',
          relevanceScore: 0.88,
          credibilityScore: 0.98,
          whatItProves: 'Official Next.js App Router route handler documentation',
          domain: 'nextjs.org',
        },
      ],
      riskLevel: 'low',
    },
    {
      stepNumber: 3,
      stepTitle: 'Replace Chat Completions with Responses API',
      explanation:
        'Replace openai.createChatCompletion() with openai.responses.create(). The Responses API uses an input field (string or ContentArray) instead of a messages array. Access the text response via response.output_text instead of the chain .data.choices[0].message.content.',
      codeChange: {
        before: `const completion = await openai.createChatCompletion({
  model: 'gpt-4',
  messages: messages,
  temperature: 0.7,
  max_tokens: 1000,
})
const message = completion.data.choices[0].message.content`,
        after: `const response = await openai.responses.create({
  model: 'gpt-4o',
  input: input,
  instructions: 'You are a helpful assistant.',
})
const message = response.output_text`,
        language: 'typescript',
        explanation:
          'openai.responses.create() with input + output_text replaces the Chat Completions pattern.',
      },
      evidence: [
        {
          id: 'ev-3-1',
          title: 'OpenAI Responses API — API Reference',
          url: 'https://platform.openai.com/docs/api-reference/responses',
          sourceType: 'official-docs',
          date: '2025-02-10',
          excerpt:
            'openai.responses.create({ model, input }) is the recommended pattern. response.output_text provides the generated text directly.',
          relevanceScore: 0.96,
          credibilityScore: 0.98,
          whatItProves: 'Official Responses API documentation confirming the new call pattern',
          domain: 'platform.openai.com',
        },
      ],
      riskLevel: 'medium',
    },
    {
      stepNumber: 4,
      stepTitle: 'Add typed error handling with OpenAI.APIError',
      explanation:
        'The old code catches all errors generically. SDK v4 exports OpenAI.APIError — a typed class with status and message properties. Use it to return proper HTTP status codes from API errors and distinguish them from unexpected server errors.',
      codeChange: {
        before: `  } catch (error) {
    console.error('OpenAI error:', error)
    res.status(500).json({ error: 'Failed to generate completion' })
  }`,
        after: `  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      return Response.json(
        { error: error.message },
        { status: error.status ?? 500 }
      )
    }
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }`,
        language: 'typescript',
        explanation: 'OpenAI.APIError provides .status and .message for precise HTTP error responses.',
      },
      evidence: [
        {
          id: 'ev-4-1',
          title: 'vercel/ai — Next.js + OpenAI Responses Example',
          url: 'https://github.com/vercel/ai/tree/main/examples/next-openai',
          sourceType: 'github-repo',
          date: '2025-03-08',
          excerpt: 'OpenAI.APIError for typed error handling with status codes.',
          relevanceScore: 0.86,
          credibilityScore: 0.85,
          whatItProves: 'Real implementation confirming the OpenAI.APIError error pattern',
          domain: 'github.com',
        },
      ],
      riskLevel: 'low',
    },
  ],

  patch: {
    originalCode: DEFAULT_REQUEST.existingCode,
    patchedCode: `// app/api/chat/route.ts
// Migrated: OpenAI SDK v3 Pages Router → SDK v4 App Router + Responses API
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: Request) {
  try {
    const { input } = await request.json()

    if (!input) {
      return Response.json(
        { error: 'input is required' },
        { status: 400 }
      )
    }

    const response = await openai.responses.create({
      model: 'gpt-4o',
      input: input,
      instructions: 'You are a helpful assistant.',
    })

    return Response.json({
      message: response.output_text,
    })
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      return Response.json(
        { error: error.message },
        { status: error.status ?? 500 }
      )
    }
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}`,
    language: 'typescript',
    patchSummary:
      'Complete migration: removed Configuration/OpenAIApi classes → single OpenAI class; createChatCompletion → responses.create; messages array → input string; completion.data.choices → response.output_text; Pages Router handler → App Router named POST export; added typed error handling with OpenAI.APIError.',
    linesChanged: 28,
    additions: 36,
    deletions: 33,
  },

  risks: {
    overallRisk: 'medium',
    summary:
      'All breaking changes have clear, well-documented migration paths. The highest-risk items are the API call shape change (messages → input) and response shape change, which require calling code updates beyond this file.',
    risks: [
      {
        type: 'breaking-change',
        severity: 'high',
        description:
          'Configuration and OpenAIApi classes do not exist in openai v4. Importing them will throw a runtime error immediately.',
        mitigation:
          'Replace with import OpenAI from "openai" and new OpenAI({ apiKey }). Run: npm install openai@latest to ensure v4 is installed.',
      },
      {
        type: 'breaking-change',
        severity: 'high',
        description:
          'createChatCompletion() does not exist in v4. Any code calling it will throw TypeError at runtime, not at compile time if you have no TypeScript.',
        mitigation:
          'Replace with openai.responses.create() or openai.chat.completions.create() depending on which API you need.',
      },
      {
        type: 'auth-config',
        severity: 'low',
        description:
          'OPENAI_API_KEY env var name is unchanged. SDK v4 reads it automatically. No credential change needed.',
        mitigation: 'No action required. Remove the Configuration wrapper — the key is inherited automatically.',
      },
      {
        type: 'runtime-constraint',
        severity: 'medium',
        description:
          'App Router route handlers default to Edge Runtime in some Next.js configurations. The openai SDK may need Node.js runtime for certain features.',
        mitigation:
          "Add export const runtime = 'nodejs' to your route.ts if you see Edge Runtime incompatibility warnings.",
      },
      {
        type: 'missing-error-handling',
        severity: 'medium',
        description:
          'Callers of this endpoint that currently send a messages array will break — the new endpoint expects an input string.',
        mitigation:
          'Update all API call sites to send { input: string } instead of { messages: [...] }. Consider a compatibility shim during rollout.',
      },
    ],
  },

  confidence: {
    overall: 91,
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
      'deprecation confirmed in official sources · new API documented officially · multiple official sources found · evidence is recent (< 6 months)',
  },
}
