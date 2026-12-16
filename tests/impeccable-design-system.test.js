const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

assert(fs.existsSync(path.join(ROOT, 'DESIGN.md')), 'DESIGN.md debe existir en la raíz');
assert(fs.existsSync(path.join(ROOT, 'css/impeccable-world.css')), 'css/impeccable-world.css debe existir');

const appTheme = fs.readFileSync(path.join(ROOT, 'css/tokens.css'), 'utf8');
assert(appTheme.includes('#1B3168'), 'tokens.css debe usar el acento Índigo Académico #1B3168 en modo claro');
assert(appTheme.includes('#000000'), 'tokens.css debe usar fondo negro puro #000000 en modo oscuro');
assert(appTheme.includes('#6C95FF'), 'tokens.css debe usar el acento índigo luminoso #6C95FF en modo oscuro');
assert(!appTheme.includes('#00D4FF'), 'tokens.css no debe mantener el cian neón #00D4FF heredado');

for (const htmlFile of ['index.html', 'admin.html', 'conexion.html', 'descargas_landing.html']) {
    const html = fs.readFileSync(path.join(ROOT, htmlFile), 'utf8');
    assert(html.includes('Bricolage+Grotesque'), `${htmlFile} debe cargar Bricolage Grotesque`);
    assert(html.includes('Source+Sans+3'), `${htmlFile} debe cargar Source Sans 3`);
    assert(html.includes('css/tokens.css'), `${htmlFile} debe cargar los tokens compartidos`);
    assert(html.includes('css/impeccable-world.css'), `${htmlFile} debe cargar css/impeccable-world.css`);
}

console.log('impeccable-design-system.test.js: OK');
