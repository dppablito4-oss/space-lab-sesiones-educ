import {
    ArrowRight,
    BookOpenCheck,
    CheckCircle2,
    ChevronDown,
    Cloud,
    Download,
    FileCheck2,
    FileText,
    Globe,
    Layers,
    Mail,
    Menu,
    MessageCircle,
    Sigma,
    Sparkles,
    Wand2,
} from 'lucide-react';
import {ThemeToggle} from './ThemeToggle';

const links = [
    ['#capacidades', 'Funciones'],
    ['#como-funciona', 'Cómo funciona'],
    ['#motor-local', 'Motor local'],
    ['#modelos-ia', 'Modelos IA'],
    ['#preguntas-frecuentes', 'FAQ'],
];

const features = [
    {
        Icon: BookOpenCheck,
        title: 'Catálogo CNEB integrado',
        description: 'Competencias, capacidades y desempeños organizados por nivel, ciclo, grado y área curricular.',
    },
    {
        Icon: Layers,
        title: 'Unidades y sesiones vinculadas',
        description: 'Diseña unidades o proyectos de aprendizaje y genera sesiones enlazadas con secuencia coherente.',
    },
    {
        Icon: FileText,
        title: 'Editor A4 en vivo',
        description: 'Ajusta encabezados institucionales, logos, márgenes, tipografía y tablas directamente sobre la hoja.',
    },
    {
        Icon: Sigma,
        title: 'Matemática y evaluación',
        description: 'Renderizado LaTeX/KaTeX, ecuaciones editables OMML en Word, rúbricas, listas de cotejo y fichas.',
    },
    {
        Icon: Wand2,
        title: 'Copiloto pedagógico IA',
        description: 'Refina bloques de texto, propone criterios y resuelve dudas desde el asistente flotante.',
    },
    {
        Icon: Cloud,
        title: 'Guardado local y nube',
        description: 'Trabaja sin conexión en tu navegador y sincroniza tu biblioteca al iniciar sesión.',
    },
];

const workflowSteps = [
    {
        num: '01',
        title: 'Define el contexto',
        description: 'Indica el nivel, el grado, el área, la duración y el enfoque de la sesión.',
    },
    {
        num: '02',
        title: 'Elige los aprendizajes',
        description: 'Revisa las competencias del CNEB y aporta tus criterios, actividades y evidencias.',
    },
    {
        num: '03',
        title: 'Revisa y exporta',
        description: 'Edita la propuesta en la hoja A4, guárdala en tu biblioteca o descárgala en Word o PDF.',
    },
];

const engineSpecs = [
    'Word .docx nativo con tablas, encabezados y logos',
    'Ecuaciones matemáticas OMML editables en Office',
    'PDF A4 fiel a la vista previa oficial MINEDU',
    'Conexión local segura únicamente en 127.0.0.1',
];

const aiModels = [
    {
        name: 'OpenAI',
        tag: 'Razonamiento equilibrado',
        description: 'Ideal para redactar secuencias didácticas claras, propósitos coherentes y fichas paso a paso.',
    },
    {
        name: 'Claude',
        tag: 'Redacción pedagógica',
        description: 'Destaca en rúbricas detalladas, preguntas de reflexión y adaptación de textos escolares.',
    },
    {
        name: 'Gemini',
        tag: 'Velocidad y contexto',
        description: 'Ágil para estructurar borradores extensos, analizar fuentes adjuntas y variar actividades.',
    },
    {
        name: 'DeepSeek',
        tag: 'Enfoque analítico',
        description: 'Útil para ejercicios graduados, problemas matemáticos y revisión lógica de criterios.',
    },
];

const questions = [
    ['¿Necesito instalar el motor local?', 'Puedes preparar, editar, guardar e imprimir sesiones desde el navegador. El motor local para Windows habilita la exportación a Word editable.'],
    ['¿Qué partes de la sesión puedo editar?', 'Puedes ajustar los datos de la clase, el propósito, los criterios de evaluación y las actividades. También puedes cambiar el diseño del documento y añadir el logo de tu institución.'],
    ['¿Cómo se guarda mi trabajo?', 'Las sesiones se guardan en este dispositivo. Con una cuenta, también puedes sincronizar tu biblioteca en la nube.'],
    ['¿Cuándo uso créditos de IA?', 'La generación con IA usa créditos de tu cuenta. Consulta tu saldo y tu plan en Mi espacio.'],
    ['¿Funciona para Inicial, Primaria y Secundaria?', 'Sí. El asistente y el catálogo curricular abarcan los tres niveles de la Educación Básica Regular con sus ciclos y áreas correspondientes.'],
    ['¿Puedo crear unidades y proyectos de aprendizaje?', 'Sí. Desde Mi espacio puedes organizar unidades y proyectos con secuencias de sesiones vinculadas que mantienen continuidad pedagógica.'],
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
                    <button type="button" className="btn btn-secondary landing-login" data-action="open-login">Iniciar sesión</button>
                    <button type="button" className="btn btn-secondary landing-editor" data-action="enter-app">Ir al editor</button>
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
                    <p className="landing-curriculum">
                        <span className="landing-live-dot" aria-hidden="true"/>
                        Currículo Nacional de la Educación Básica · CNEB
                    </p>
                    <h1 id="landing-title">Planifica tus sesiones de aprendizaje</h1>
                    <p className="landing-lede">Prepara clases para Inicial, Primaria y Secundaria. Trabaja con el CNEB, ajusta tu sesión en una hoja A4 y llévala a Word o PDF.</p>
                    <div className="landing-actions">
                        <button type="button" className="btn btn-primary" data-action="enter-app">Crear mi sesión <ArrowRight size={18} aria-hidden="true"/></button>
                        <a href="#como-funciona" className="btn-alternate">Ver cómo funciona</a>
                    </div>
                    <dl className="landing-proof-strip" aria-label="Resumen de capacidades">
                        <div><dt>3 niveles</dt><dd>Inicial, Primaria y Secundaria</dd></div>
                        <div><dt>A4 MINEDU</dt><dd>Word (.docx) y PDF oficial</dd></div>
                        <div><dt>4 motores IA</dt><dd>Selección automática o manual</dd></div>
                    </dl>
                </div>

                <div className="landing-document-desk" aria-label="Ejemplo de una sesión de aprendizaje">
                    <div className="landing-document-bar">
                        <span className="landing-desk-title"><FileText size={16} aria-hidden="true"/> Vista previa</span>
                        <div className="landing-sample-tabs" role="tablist" aria-label="Ejemplos por nivel educativo">
                            <button type="button" role="tab" aria-selected="true" className="landing-sample-tab is-active" data-landing-sample="secundaria">Secundaria</button>
                            <button type="button" role="tab" aria-selected="false" className="landing-sample-tab" data-landing-sample="primaria">Primaria</button>
                            <button type="button" role="tab" aria-selected="false" className="landing-sample-tab" data-landing-sample="inicial">Inicial</button>
                        </div>
                        <span className="landing-a4-badge">A4</span>
                    </div>
                    <article className="landing-document" id="landing-sample-sheet">
                        <header>
                            <p data-sample-field="meta">Ciencia y Tecnología · 2.º de Secundaria</p>
                            <h2 data-sample-field="title">Diseñamos un huerto para nuestra escuela</h2>
                        </header>
                        <dl className="landing-document-meta">
                            <div><dt>Duración</dt><dd data-sample-field="duration">90 min</dd></div>
                            <div><dt>Evidencia</dt><dd data-sample-field="evidence">Boceto del huerto</dd></div>
                        </dl>
                        <h3>Propósito de aprendizaje</h3>
                        <p data-sample-field="purpose">Proponer una solución para cultivar plantas en un espacio de la escuela.</p>
                        <h3>Secuencia didáctica</h3>
                        <dl className="landing-document-sequence">
                            <div><dt>Inicio</dt><dd data-sample-field="inicio">Observamos los espacios disponibles.</dd></div>
                            <div><dt>Desarrollo</dt><dd data-sample-field="desarrollo">Comparamos alternativas y dibujamos el huerto.</dd></div>
                            <div><dt>Cierre</dt><dd data-sample-field="cierre">Explicamos qué necesita el diseño para funcionar.</dd></div>
                        </dl>
                        <div className="landing-document-instrument">
                            <FileCheck2 size={15} aria-hidden="true"/>
                            <span><strong>Instrumento:</strong> <span data-sample-field="instrument">Rúbrica y lista de cotejo</span></span>
                        </div>
                    </article>
                    <p className="landing-desk-footer">
                        <CheckCircle2 size={15} aria-hidden="true"/>
                        Listo para editar en vivo y exportar a Word (.docx) o PDF
                    </p>
                </div>
            </section>

            <section id="capacidades" className="landing-band" aria-labelledby="landing-features-title" data-reveal="">
                <div className="landing-wrap landing-block">
                    <div className="landing-block-header">
                        <h2 id="landing-features-title">Todo el flujo pedagógico en un solo taller</h2>
                        <p>Desde el propósito curricular hasta el documento final listo para imprimir o compartir.</p>
                    </div>
                    <div className="landing-features-grid">
                        {features.map(({Icon, title, description}) => (
                            <article className="landing-feature-card" key={title} data-reveal="">
                                <span className="landing-feature-icon" aria-hidden="true"><Icon size={20}/></span>
                                <h3>{title}</h3>
                                <p>{description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section id="como-funciona" className="landing-wrap landing-block" aria-labelledby="landing-workflow" data-reveal="">
                <div className="landing-block-header">
                    <h2 id="landing-workflow">De los datos de clase al documento</h2>
                    <p>Tres pasos claros para preparar una sesión alineada al currículo sin perder tiempo en formato.</p>
                </div>
                <ol className="landing-steps-cards">
                    {workflowSteps.map(step => (
                        <li key={step.num} data-reveal="">
                            <span className="landing-step-badge">{step.num}</span>
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </li>
                    ))}
                </ol>
            </section>

            <section id="motor-local" className="landing-band" aria-labelledby="landing-engine" data-reveal="">
                <div className="landing-wrap landing-engine-grid">
                    <div>
                        <h2 id="landing-engine">Word editable con el motor local</h2>
                        <p>Instala el motor en Windows para exportar sesiones en formato .docx con sus tablas, encabezados y logos. Para obtener un PDF, puedes imprimir directamente desde el editor.</p>
                        <div className="landing-actions">
                            <a href="descargas_landing.html" className="btn-alternate"><Download size={17} aria-hidden="true"/> Descargar motor local (.exe)</a>
                            <a href="conexion.html" className="landing-text-link">Ver estado de conexión</a>
                        </div>
                    </div>
                    <div className="landing-engine-card">
                        <p className="landing-engine-card-title"><FileCheck2 size={18} aria-hidden="true"/> Exportación oficial Windows</p>
                        <ul className="landing-engine-specs">
                            {engineSpecs.map(item => (
                                <li key={item}><CheckCircle2 size={16} aria-hidden="true"/><span>{item}</span></li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            <section id="modelos-ia" className="landing-wrap landing-block" aria-labelledby="landing-models" data-reveal="">
                <div className="landing-block-header">
                    <h2 id="landing-models">Modelos de IA</h2>
                    <p>Usa la selección automática o elige el modelo que prefieras en el editor. Revisa y ajusta siempre la propuesta antes de llevarla al aula.</p>
                </div>
                <ul className="landing-models-grid">
                    {aiModels.map(model => (
                        <li className="landing-model-card" key={model.name} data-reveal="">
                            <div className="landing-model-head">
                                <strong><Sparkles size={16} aria-hidden="true"/> {model.name}</strong>
                                <span>{model.tag}</span>
                            </div>
                            <p>{model.description}</p>
                        </li>
                    ))}
                </ul>
            </section>

            <section id="preguntas-frecuentes" className="landing-band" aria-labelledby="landing-faq" data-reveal="">
                <div className="landing-wrap landing-section-grid">
                    <div>
                        <h2 id="landing-faq">Preguntas frecuentes</h2>
                        <p className="landing-faq-note">Respuestas rápidas sobre el editor, los niveles curriculares y la exportación.</p>
                    </div>
                    <div className="landing-questions">
                        {questions.map(([question, answer]) => <details key={question}>
                            <summary>{question}<ChevronDown size={18} aria-hidden="true"/></summary>
                            <p>{answer}</p>
                        </details>)}
                    </div>
                </div>
            </section>

            <section className="landing-wrap landing-cta-section" aria-labelledby="landing-cta-title" data-reveal="">
                <div className="landing-cta-banner">
                    <div>
                        <h2 id="landing-cta-title">Empieza a planificar tu próxima clase</h2>
                        <p>Crea una sesión desde cero en minutos o ingresa a tu biblioteca para continuar tus borradores.</p>
                    </div>
                    <div className="landing-actions">
                        <button type="button" className="btn btn-primary" data-action="enter-app">Crear mi sesión <ArrowRight size={18} aria-hidden="true"/></button>
                        <button type="button" className="btn btn-secondary" data-action="open-login">Iniciar sesión</button>
                    </div>
                </div>
            </section>

            <section id="contacto" className="landing-band" aria-labelledby="landing-contact" data-reveal="">
                <div className="landing-wrap landing-section-grid">
                    <h2 id="landing-contact">Contacto y soporte</h2>
                    <div>
                        <p>Escríbenos si necesitas ayuda con el editor, tu cuenta o el motor local.</p>
                        <div className="landing-actions">
                            <a href="https://wa.me/51918165428" target="_blank" rel="noopener noreferrer" className="btn-secondary"><MessageCircle size={17} aria-hidden="true"/> WhatsApp</a>
                            <a href="mailto:pabloclsa87@gmail.com" className="btn-secondary"><Mail size={17} aria-hidden="true"/> Correo</a>
                            <a href="https://space.sypablitodp.site" target="_blank" rel="noopener noreferrer" className="landing-text-link"><Globe size={17} aria-hidden="true"/> Web personal</a>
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
