const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const shared = fs.readFileSync(path.join(ROOT, 'supabase/functions/_shared/internal-gateway.ts'), 'utf8');
assert(shared.includes('X-Internal-Gateway-Secret'), 'Debe definir header X-Internal-Gateway-Secret');
assert(shared.includes('INTERNAL_GATEWAY_SECRET'), 'Debe leer INTERNAL_GATEWAY_SECRET desde Deno.env');
assert(shared.includes('DIRECT_ROUTER_ACCESS_DENIED'), 'Debe rechazar llamadas directas con 403');
assert(shared.includes('constantTimeEquals'), 'Debe comparar el secreto en tiempo constante');

const gw = fs.readFileSync(path.join(ROOT, 'supabase/functions/ai-gateway/index.ts'), 'utf8');
assert(gw.includes('internalGatewayHeaders'), 'ai-gateway debe enviar internalGatewayHeaders');

for (const router of ['deepseek-router', 'openai-router', 'gemini-router']) {
    const src = fs.readFileSync(path.join(ROOT, `supabase/functions/${router}/index.ts`), 'utf8');
    assert(src.includes('requireInternalGateway'), `${router} debe importar requireInternalGateway`);
    assert(src.includes('const gatewayDenied = requireInternalGateway(req);'), `${router} debe ejecutar requireInternalGateway(req)`);
}

console.log('internal-gateway-guard.test.js: OK');
