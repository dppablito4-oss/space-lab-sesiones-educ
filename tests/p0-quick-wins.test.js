const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// 1. pablito-mailer CORS strictness
const mailer = fs.readFileSync(path.join(ROOT, 'supabase/functions/pablito-mailer/index.ts'), 'utf8');
assert(mailer.includes('../_shared/cors.ts'), 'pablito-mailer debe importar _shared/cors.ts');
assert(!mailer.includes('"Access-Control-Allow-Origin": "*"'), 'pablito-mailer no debe usar CORS *');
assert(mailer.includes('preflightResponse(req)'), 'pablito-mailer debe delegar OPTIONS a preflightResponse');

// 2. Broken 404 audit link fixed & target exists
const auditDocRel = 'docs/reports/AUDITORIA_SEGURIDAD_MOTOR_LOCAL.md';
assert(fs.existsSync(path.join(ROOT, auditDocRel)), `${auditDocRel} debe existir`);
const brokenUrl = 'blob/main/AUDITORIA_SEGURIDAD_MOTOR_LOCAL.md';
const fixedUrl = `blob/main/${auditDocRel}`;
for (const rel of ['descargas_landing.html', 'react-ui/src/surfaces/Downloads.tsx']) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert(!content.includes(brokenUrl), `${rel} no debe contener el enlace 404 antiguo`);
    assert(content.includes(fixedUrl), `${rel} debe apuntar a ${fixedUrl}`);
}

// 3. beforeunload guard for active AI requests in supabase-client.js
const sc = fs.readFileSync(path.join(ROOT, 'js/supabase-client.js'), 'utf8');
assert(sc.includes('activeAiRequests'), 'supabase-client.js debe rastrear activeAiRequests');
assert(sc.includes("addEventListener('beforeunload'"), 'supabase-client.js debe registrar guard beforeunload');

// 4. database_setup.sql deprecation notice
const dbSetup = fs.readFileSync(path.join(ROOT, 'database_setup.sql'), 'utf8');
assert(dbSetup.includes('supabase/migrations/'), 'database_setup.sql debe advertir que supabase/migrations/ es la fuente de verdad');

console.log('p0-quick-wins.test.js: OK');
