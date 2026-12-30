const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

// 1. Verify prepareSourceFile forwards PDF and audio base64 attachments.
const ctx = vm.createContext({
  console,
  localStorage: { getItem: () => null, setItem: () => {} },
  SupabaseClient: {
    client: {},
    getCurrentUser: async () => ({ id: 'u1' }),
    invokeFunction: async (_fn, body) => {
      ctx.__lastBody = body;
      return { schemaVersion: '1.0', metadata: {}, momentos: { inicio: { procesos: [] }, desarrollo: { procesos: [] }, cierre: { procesos: [] } } };
    },
  },
  window: { localStorage: { getItem: () => null, setItem: () => {} }, location: { origin: 'https://example.test' } },
});
ctx.window.SupabaseClient = ctx.SupabaseClient;
vm.runInContext(`${fs.readFileSync('js/ai-copilot.js', 'utf8')}\nglobalThis.AiCopilot = AiCopilot;`, ctx);

(async () => {
  ctx.AiCopilot.setProvider('automatic');
  await ctx.AiCopilot.generateSession({
    area: 'Comunicación',
    titulo: 'Lectura',
    sourceFile: { name: 'scan.pdf', type: 'application/pdf', base64: 'JVBERi0xLjQ=' },
  });
  assert.equal(ctx.__lastBody.input.sourceFile.base64, 'JVBERi0xLjQ=', 'Scanned PDF base64 must be forwarded');

  await ctx.AiCopilot.generateSession({
    area: 'Comunicación',
    titulo: 'Audio',
    sourceFile: { name: 'nota.mp3', type: 'audio/mpeg', base64: 'SUQz' },
  });
  assert.equal(ctx.__lastBody.input.sourceFile.base64, 'SUQz', 'Audio base64 must be forwarded');

  // 2. Verify planning-wizard error code mappings cover all server codes.
  const wizardSrc = fs.readFileSync('js/planning/planning-wizard.js', 'utf8');
  for (const code of [
    'INSUFFICIENT_CREDITS',
    'ENTITLEMENT_REQUIRED',
    'CONCURRENT_LIMIT_REACHED',
    'AI_PROVIDER_TIMEOUT',
    'ACCOUNT_RESTRICTED',
    'AI_DISABLED',
    'BETA_BUDGET_REACHED',
    'BETA_BUSY',
  ]) {
    assert.ok(wizardSrc.includes(`${code}:`), `planning-wizard.js must map ${code}`);
  }

  // 3. Verify supabase-client preserves code, status, and requestId.
  const supaSrc = fs.readFileSync('js/supabase-client.js', 'utf8');
  assert.match(supaSrc, /err\.code = payload\.code/);
  assert.match(supaSrc, /err\.status = status/);
  assert.match(supaSrc, /err\.requestId = payload\.requestId/);

  // 4. Verify ai-controller aligns size limit message to 3 MB.
  const aiCtrl = fs.readFileSync('js/controllers/ai-controller.js', 'utf8');
  assert.match(aiCtrl, /tamaño límite de 3 MB/);

  // 5. Verify Edge Functions security invariants.
  const geminiSrc = fs.readFileSync('supabase/functions/gemini-router/index.ts', 'utf8');
  assert.match(geminiSrc, /v1\/interactions/);
  assert.match(geminiSrc, /const API_REVISION = "2026-05-20"/);
  assert.match(geminiSrc, /"Api-Revision": API_REVISION/);
  assert.match(geminiSrc, /store: false/);
  assert.match(geminiSrc, /total_thought_tokens/);
  assert.match(geminiSrc, /X-AI-No-Fallback/);

  const deepseekSrc = fs.readFileSync('supabase/functions/deepseek-router/index.ts', 'utf8');
  assert.match(deepseekSrc, /DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS = 8192/);
  assert.match(deepseekSrc, /response_format = \{ type: "json_object" \}/);
  assert.match(deepseekSrc, /finish_reason === "length"/);
  assert.match(deepseekSrc, /X-AI-No-Fallback/);

  const openaiSrc = fs.readFileSync('supabase/functions/openai-router/index.ts', 'utf8');
  assert.doesNotMatch(openaiSrc, /ALLOWED_MODELS = new Set\(\[[^\]]*"balanced"/);
  assert.doesNotMatch(openaiSrc, /userPrompt\.slice\(0,\s*MAX_SOURCE_CHARS/);
  assert.match(openaiSrc, /UNSUPPORTED_ATTACHMENT_FOR_PROVIDER/);
  assert.match(openaiSrc, /X-AI-No-Fallback/);

  const mailerSrc = fs.readFileSync('supabase/functions/pablito-mailer/index.ts', 'utf8');
  assert.match(mailerSrc, /npm:nodemailer@6\.9\.16/);
  assert.match(mailerSrc, /ALLOWED_SMTP_PORTS = new Set\(\[25, 465, 587\]\)/);
  assert.match(mailerSrc, /transporter\.close\(\)/);
  assert.doesNotMatch(mailerSrc, /error instanceof Error \? error\.message : String\(error\)/);

  console.log('audit-ai-callers.test.js: OK');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
