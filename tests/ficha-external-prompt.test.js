const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const listeners = new Map();
const window = {
    addEventListener: (name, callback) => listeners.set(name, callback)
};
const context = vm.createContext({ window });
vm.runInContext(fs.readFileSync('js/ficha-external-prompt.js', 'utf8'), context);

const prompt = context.window.ExternalFichaPrompt.buildPrompt({
    metadata: { titulo: 'Optimizamos el consumo de agua', grado: '3.º', nivel: 'Secundaria' },
    proposito: { competencia: 'Resuelve problemas de cantidad' },
    fichaTrabajo: {
        indicaciones: 'Calcula y compara el consumo de agua.',
        actividades: '<p>Una familia deja abierto el caño durante cinco minutos.</p>'
    }
});

assert.match(prompt, /2480 × 3508 px/);
assert.match(prompt, /Optimizamos el consumo de agua/);
assert.match(prompt, /Una familia deja abierto el caño durante cinco minutos/);
assert.match(prompt, /No inventes datos/);

// Test de variantes de dificultad
const promptInicio = context.window.ExternalFichaPrompt.buildPrompt({
    metadata: { titulo: 'Medimos longitudes', grado: '2°', nivel: 'Primaria' },
    proposito: { competencia: 'Resuelve problemas de forma y movimiento' }
}, { dificultad: 'inicio' });
assert.match(promptInicio, /INICIO \/ BÁSICO/);
assert.match(promptInicio, /EDUCACIÓN PRIMARIA/);

const promptExperto = context.window.ExternalFichaPrompt.buildPrompt({
    metadata: { titulo: 'Ecuaciones cuadráticas', grado: '4°', nivel: 'Secundaria' },
    proposito: { competencia: 'Resuelve problemas de regularidad' }
}, { dificultad: 'experto' });
assert.match(promptExperto, /EXPERTO \/ DESAFÍO/);
assert.match(promptExperto, /EDUCACIÓN SECUNDARIA/);

// Test de variantes de problemática
const promptAlternativa = context.window.ExternalFichaPrompt.buildPrompt({
    metadata: { titulo: 'Consumo responsable', grado: '5°', nivel: 'Primaria' },
    enfoquesTransversales: [{ nombre: 'Enfoque ambiental' }]
}, { variante: 'alternativa' });
assert.match(promptAlternativa, /SITUACIÓN PROBLEMÁTICA ALTERNATIVA/);
assert.match(promptAlternativa, /Enfoque ambiental/);

const promptRefuerzo = context.window.ExternalFichaPrompt.buildPrompt({
    metadata: { titulo: 'Los sentidos', grado: '4 años', nivel: 'Inicial' }
}, { variante: 'refuerzo' });
assert.match(promptRefuerzo, /REFUERZO ESCOLAR/);
assert.match(promptRefuerzo, /EDUCACIÓN INICIAL/);

// Test de validación cuando no hay sesión generada
assert.equal(context.window.ExternalFichaPrompt.buildPrompt(null), 'Primero genera la sesión');
assert.equal(context.window.ExternalFichaPrompt.buildPrompt({}), 'Primero genera la sesión');
assert.equal(context.window.ExternalFichaPrompt.updateApartado(null), 'Primero genera la sesión');

// If the sanitizer fails to load, untrusted content must never reach a DOM sink.
context.document = {
    getElementById: () => null,
    createElement: () => { throw new Error('Untrusted HTML reached the DOM'); }
};
const maliciousPrompt = context.window.ExternalFichaPrompt.buildPrompt({
    metadata: { titulo: '<img src=x onerror="globalThis.fichaXss=true">Título seguro' },
    fichaTrabajo: { actividades: '<svg onload="globalThis.fichaXss=true"></svg><p>Actividad segura</p>' }
});
assert.match(maliciousPrompt, /Título seguro/);
assert.match(maliciousPrompt, /Actividad segura/);
assert.doesNotMatch(maliciousPrompt, /<img|<svg|onerror|onload/);

// Account change and session clear must drop cached session, clear DOM text, and hide modal.
const domNodes = {
    'input-ficha-prompt': { value: 'prompt anterior' },
    'external-ficha-prompt-text': { value: 'prompt modal anterior' },
    'external-ficha-prompt-modal': {
        hidden: false,
        classList: { add(c) { if (c === 'hidden') domNodes['external-ficha-prompt-modal'].hidden = true; } }
    }
};
context.document = { getElementById: id => domNodes[id] || null };
listeners.get('spacelab:session-loaded')({ detail: { session: { metadata: { titulo: 'Sesión A' } } } });
assert.match(context.window.ExternalFichaPrompt.getPrompt(), /Sesión A/);
listeners.get('spacelab:account-changed')({});
assert.equal(context.window.ExternalFichaPrompt.getPrompt(), 'Primero genera la sesión');
assert.equal(domNodes['input-ficha-prompt'].value, '');
assert.equal(domNodes['external-ficha-prompt-text'].value, '');
assert.equal(domNodes['external-ficha-prompt-modal'].hidden, true);

domNodes['input-ficha-prompt'].value = 'otra';
domNodes['external-ficha-prompt-modal'].hidden = false;
listeners.get('spacelab:session-generated')({ detail: { session: { metadata: { titulo: 'Sesión B' }, planning: { mode: 'linked' } } } });
listeners.get('spacelab:session-cleared')({});
assert.equal(context.window.ExternalFichaPrompt.getPrompt(), 'Primero genera la sesión');
assert.equal(domNodes['input-ficha-prompt'].value, '');
assert.equal(domNodes['external-ficha-prompt-modal'].hidden, true);

console.log('ficha-external-prompt.test.js: OK');


