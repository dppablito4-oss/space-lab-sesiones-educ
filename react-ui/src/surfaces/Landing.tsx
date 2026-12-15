import {ArrowRight, ChevronDown, Download, FileText, Globe, Mail, Menu, MessageCircle} from 'lucide-react';
import {ThemeToggle} from './ThemeToggle';

const links = [
    ['#como-funciona', 'Cómo funciona'],
    ['#motor-local', 'Motor local'],
    ['#modelos-ia', 'Modelos IA'],
    ['#preguntas-frecuentes', 'FAQ'],
];

const questions = [
    ['¿Necesito instalar el motor local?', 'Puedes preparar, editar, guardar e imprimir sesiones desde el navegador. El motor local para Windows habilita la exportación a Word editable.'],
    ['¿Qué partes de la sesión puedo editar?', 'Puedes ajustar los datos de la clase, el propósito, los criterios de evaluación y las actividades. También puedes cambiar el diseño del documento y añadir el logo de tu institución.'],
    ['¿Cómo se guarda mi trabajo?', 'Las sesiones se guardan en este dispositivo. Con una cuenta, también puedes sincronizar tu biblioteca en la nube.'],
    ['¿Cuándo uso créditos de IA?', 'La generación con IA usa créditos de tu cuenta. Consulta tu saldo y tu plan en Mi espacio.'],
];

function SectionLinks() {
    return <ul>{links.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>;
}

export function Landing() {
    return <div id="landing-view" className="landing-view">
        <a className="landing-skip" href="#landing-main">Ir al contenido</a>
        <header className="landing-navbar">
            <div className="landing-wrap landing-nav">
                <a href="#/landing" className="landing-brand" aria-label="Space Lab, inicio">
                    <img src="assets/favicon.svg" alt="" width="36" height="36"/>
                    <span>Space Lab<small>Sesiones educativas</small></span>
                </a>
                <nav className="landing-nav-links" aria-label="Secciones de la portada"><SectionLinks/></nav>
                <div className="landing-nav-actions">
                    <ThemeToggle/>
                    <button type="button" className="btn btn-ghost landing-login" data-action="open-login">Iniciar sesión</button>
                    <button type="button" className="btn btn-primary landing-editor" data-action="enter-app">Ir al editor</button>
                    <details className="command-menu landing-mobile-menu">
                        <summary className="btn btn-ghost" aria-label="Menú de la portada"><Menu size={20} aria-hidden="true"/></summary>
                        <nav className="command-menu-panel" aria-label="Secciones de la portada"><SectionLinks/>
                            <button type="button" className="btn btn-ghost" data-action="open-login">Iniciar sesión</button>
                        </nav>
                    </details>
                </div>
            </div>
        </header>

        <main id="landing-main" tabIndex={-1}>
            <section className="landing-wrap landing-intro" aria-labelledby="landing-title">
                <div className="landing-intro-copy">
                    <p className="landing-curriculum">Currículo Nacional de la Educación Básica</p>
                    <h1 id="landing-title">Planifica tus sesiones de aprendizaje</h1>
                    <p className="landing-lede">Prepara clases para Inicial, Primaria y Secundaria. Trabaja con el CNEB, ajusta tu sesión en una hoja A4 y llévala a Word o PDF.</p>
                    <div className="landing-actions">
                        <button type="button" className="btn btn-primary" data-action="enter-app">Crear mi sesión <ArrowRight size={18} aria-hidden="true"/></button>
                        <a href="#como-funciona" className="landing-outline">Ver cómo funciona</a>
                    </div>
                </div>

                <div className="landing-document-desk" aria-label="Ejemplo de una sesión de aprendizaje">
                    <div className="landing-document-bar"><FileText size={17} aria-hidden="true"/> Vista previa de la sesión <span>A4</span></div>
                    <article className="landing-document">
                        <header>
                            <p>Ciencia y Tecnología · 2.º de Secundaria</p>
                            <h2>Diseñamos un huerto para nuestra escuela</h2>
                        </header>
                        <dl className="landing-document-meta">
                            <div><dt>Duración</dt><dd>90 min</dd></div>
                            <div><dt>Evidencia</dt><dd>Boceto del huerto</dd></div>
                        </dl>
                        <h3>Propósito de aprendizaje</h3>
                        <p>Proponer una solución para cultivar plantas en un espacio de la escuela.</p>
                        <h3>Secuencia didáctica</h3>
                        <dl className="landing-document-sequence">
                            <div><dt>Inicio</dt><dd>Observamos los espacios disponibles.</dd></div>
                            <div><dt>Desarrollo</dt><dd>Comparamos alternativas y dibujamos el huerto.</dd></div>
                            <div><dt>Cierre</dt><dd>Explicamos qué necesita el diseño para funcionar.</dd></div>
                        </dl>
                    </article>
                </div>
            </section>

            <section id="como-funciona" className="landing-band" aria-labelledby="landing-workflow">
                <div className="landing-wrap landing-section-grid">
                    <h2 id="landing-workflow">De los datos de clase al documento</h2>
                    <ol className="landing-steps">
                        <li><div><h3>Define el contexto</h3><p>Indica el nivel, el grado, el área y la duración de la sesión.</p></div></li>
                        <li><div><h3>Elige los aprendizajes</h3><p>Revisa las competencias y aporta tus criterios, actividades y evidencias.</p></div></li>
                        <li><div><h3>Revisa y exporta</h3><p>Edita la propuesta en el documento y guárdala en tu biblioteca o descárgala.</p></div></li>
                    </ol>
                </div>
            </section>

            <section id="motor-local" className="landing-wrap landing-section-grid" aria-labelledby="landing-engine">
                <h2 id="landing-engine">Word editable con el motor local</h2>
                <div>
                    <p>Instala el motor en Windows para exportar sesiones en formato .docx, con sus tablas, encabezados y logos. Para obtener un PDF, puedes imprimir desde el editor.</p>
                    <div className="landing-actions">
                        <a href="descargas_landing.html" className="landing-outline"><Download size={17} aria-hidden="true"/> Descargar motor local (.exe)</a>
                        <a href="conexion.html" className="landing-text-link">Ver estado de conexión</a>
                    </div>
                </div>
            </section>

            <section id="modelos-ia" className="landing-band" aria-labelledby="landing-models">
                <div className="landing-wrap landing-section-grid">
                    <h2 id="landing-models">Modelos de IA</h2>
                    <div>
                        <p>Usa la selección automática o elige un modelo disponible en el editor. Revisa las propuestas antes de llevarlas al aula.</p>
                        <ul className="landing-models">
                            <li>OpenAI</li><li>Claude</li><li>Gemini</li><li>DeepSeek</li>
                        </ul>
                    </div>
                </div>
            </section>

            <section id="preguntas-frecuentes" className="landing-wrap landing-section-grid" aria-labelledby="landing-faq">
                <h2 id="landing-faq">Preguntas frecuentes</h2>
                <div className="landing-questions">
                    {questions.map(([question, answer]) => <details key={question}>
                        <summary>{question}<ChevronDown size={18} aria-hidden="true"/></summary>
                        <p>{answer}</p>
                    </details>)}
                </div>
            </section>

            <section id="contacto" className="landing-band" aria-labelledby="landing-contact">
                <div className="landing-wrap landing-section-grid">
                    <h2 id="landing-contact">Contacto y soporte</h2>
                    <div>
                        <p>Escríbenos si necesitas ayuda con el editor, tu cuenta o el motor local.</p>
                        <div className="landing-actions">
                            <a href="https://wa.me/51918165428" target="_blank" rel="noopener noreferrer" className="landing-outline"><MessageCircle size={17} aria-hidden="true"/> WhatsApp</a>
                            <a href="mailto:pabloclsa87@gmail.com" className="landing-outline"><Mail size={17} aria-hidden="true"/> Correo</a>
                            <a href="https://space.sypablitodp.site" target="_blank" rel="noopener noreferrer" className="landing-outline"><Globe size={17} aria-hidden="true"/> Web personal</a>
                        </div>
                    </div>
                </div>
            </section>
        </main>

        <footer className="landing-wrap landing-footer">
            <p>Space Lab · Samuel Pablo Claudio</p>
            <nav aria-label="Enlaces del pie de página">
                <a href="descargas_landing.html">Descargas</a>
                <a href="#contacto">Contacto</a>
                <a href="#" id="link-terms-footer">Términos y privacidad</a>
            </nav>
        </footer>
    </div>;
}
