import {Download} from 'lucide-react';
import {CosmitoWidget} from './CosmitoWidget';
import {EngineHeader} from './EngineHeader';

const release='v1.4.5';
const checksum='46F3CABDE6A5B58C8F59D5E15E811E33C7D66917DA84D9BA5A53BCD34620BDAB';

export function Downloads() {
    return <>
        <EngineHeader/>
        <main className="engine-main" aria-labelledby="download-title">
            <section className="engine-card">
                <p className="version">Windows · {release}</p>
                <h1 id="download-title">Motor de exportación local</h1>
                <p>Exporta sesiones a PDF en A4 y Word editable con sus tablas y fórmulas desde Space Lab.</p>
                <div className="engine-actions">
                    <a href={`https://github.com/dppablito4-oss/space-lab-sesiones-educ/releases/download/${release}/pablitopyhost.exe`} className="btn-download">
                        <Download size={19} aria-hidden="true"/> Descargar para Windows
                    </a>
                    <a className="btn-alternate" href="#instalacion">Ver cómo instalar</a>
                </div>
            </section>

            <section className="engine-card" id="instalacion" aria-labelledby="install-title">
                <h2 id="install-title">Instala y vincula el motor</h2>
                <ol className="engine-steps">
                    <li>Descarga <strong>pablitopyhost.exe</strong> y comprueba su hash SHA-256 con el valor publicado abajo.</li>
                    <li>Ejecuta el archivo y mantén abierta la ventana del motor durante la exportación.</li>
                    <li>Abre el enlace de vinculación que muestra el motor y elige <strong>Vincular con Motor Local</strong>.</li>
                </ol>
                <details className="engine-details">
                    <summary>Si Windows SmartScreen bloquea el archivo</summary>
                    <p>Windows puede mostrar una advertencia porque el ejecutable no cuenta con firma digital. Tras verificar la descarga, elige <strong>Más información</strong> y luego <strong>Ejecutar de todas formas</strong>.</p>
                </details>
            </section>

            <section className="engine-card" aria-labelledby="checksum-title">
                <h2 id="checksum-title">Verifica la descarga</h2>
                <dl className="engine-facts">
                    <div><dt>Hash SHA-256</dt><dd><code>{checksum}</code></dd></div>
                    <div><dt>Publicación</dt><dd>24 de octubre de 2026, 02:24 UTC</dd></div>
                    <div><dt>Tamaño</dt><dd>106.536.121 bytes</dd></div>
                </dl>
                <div className="engine-links">
                    <a href={`https://github.com/dppablito4-oss/space-lab-sesiones-educ/tree/${release}/backend`}>Código fuente en GitHub</a>
                    <a href="https://github.com/dppablito4-oss/space-lab-sesiones-educ/blob/main/docs/reports/AUDITORIA_SEGURIDAD_MOTOR_LOCAL.md">Auditoría técnica</a>
                </div>
            </section>
        </main>
        <CosmitoWidget/>
    </>;
}
