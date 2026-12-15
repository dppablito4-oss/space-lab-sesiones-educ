const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// 1. Edge Functions migrated to native Deno.serve (zero std@0.168.0)
for (const fn of ['ai-gateway', 'deepseek-router', 'gemini-router', 'openai-router', 'pablito-mailer']) {
    const src = fs.readFileSync(path.join(ROOT, `supabase/functions/${fn}/index.ts`), 'utf8');
    assert(!src.includes('std@0.168.0'), `${fn} no debe importar std@0.168.0`);
    assert(src.includes('Deno.serve('), `${fn} debe usar Deno.serve() nativo`);
}

// 2. Dependabot configured
const dep = fs.readFileSync(path.join(ROOT, '.github/dependabot.yml'), 'utf8');
assert(dep.includes('package-ecosystem: "npm"'), 'dependabot debe cubrir npm');
assert(dep.includes('package-ecosystem: "pip"'), 'dependabot debe cubrir pip');
assert(dep.includes('package-ecosystem: "github-actions"'), 'dependabot debe cubrir github-actions');

// 3. sitemap.xml updated beyond 2026-09-25
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
assert(!sitemap.includes('2026-09-25'), 'sitemap.xml no debe quedar congelado en 2026-09-25');

// 4. package.json exposes build:dist & test:security
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
assert(pkg.scripts['build:dist'], 'package.json debe exponer build:dist');
assert(pkg.scripts['test:security'], 'package.json debe exponer test:security');

console.log('bloque3-modernization.test.js: OK');
