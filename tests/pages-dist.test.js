const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spacelab-dist-test-'));

try {
    const output = execFileSync(
        (process.platform === 'win32' ? 'python' : 'python3'),
        [path.join(ROOT, 'scripts/build_pages_dist.py'), '--out', tmpDir, '--verify'],
        { encoding: 'utf8' }
    );
    assert(output.includes('dist built cleanly'), 'build_pages_dist.py debe completar sin errores');

    // Verify public files exist
    for (const reqFile of ['index.html', 'admin.html', 'conexion.html', 'descargas_landing.html', 'CNAME', 'assets/react-ui/app.js']) {
        assert(fs.existsSync(path.join(tmpDir, reqFile)), `Falta archivo pÃºblico esperado: ${reqFile}`);
    }

    // Verify sensitive/internal paths are excluded
    for (const forbidden of [
        'database_setup.sql',
        'plantilla.html',
        'backend',
        'supabase',
        'SKILLs',
        'tests',
        'assets/references',
        'assets/vendor',
        'assets/sesion plantilla.docx',
    ]) {
        assert(!fs.existsSync(path.join(tmpDir, forbidden)), `Ruta sensible filtrada en dist/: ${forbidden}`);
    }

    console.log('pages-dist.test.js: OK');
} finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
}

