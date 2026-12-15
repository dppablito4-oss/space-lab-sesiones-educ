import {ArrowRight, Award, ChevronDown, FileText, LogOut, Mail, Plus, Shield, Sparkles, User} from 'lucide-react';
import {SessionCards} from '../live';
import {ThemeToggle} from './ThemeToggle';

export function Home() {
    return <>
<div id="home-view" className="home-view hidden">
    <header className="home-header">
        <strong className="home-context">Mi espacio</strong>
        <div className="home-account">
            <ThemeToggle/>
            <details className="command-menu home-account-menu">
                <summary className="btn btn-secondary" aria-label="Menú de cuenta">
                    <span id="home-account-avatar" className="home-account-avatar" aria-hidden="true">D</span>
                    <span id="home-account-name">Docente</span><ChevronDown size={16} aria-hidden="true"/>
                </summary>
                <div className="command-menu-panel" role="group" aria-label="Opciones de cuenta">
                    <p id="home-account-plan" className="command-menu-heading">Plan docente</p>
                    <button type="button" className="btn btn-ghost" data-home-action="open-profile"><User size={17} aria-hidden="true"/> Mi perfil</button>
                    <button type="button" className="btn btn-ghost" data-home-action="view-plans"><Sparkles size={17} aria-hidden="true"/> Ver planes</button>
                    <a id="home-admin-link" className="btn btn-ghost account-admin-link" href="admin.html" data-admin-only="" hidden><Shield size={17} aria-hidden="true"/> Panel Admin</a>
                    <a className="btn btn-ghost" href="mailto:pabloclsa87@gmail.com"><Mail size={17} aria-hidden="true"/> Soporte</a>
                    <button type="button" id="home-logout" className="btn btn-ghost"><LogOut size={17} aria-hidden="true"/> Cerrar sesión</button>
                </div>
            </details>
        </div>
    </header>
    <main className="home-main" id="home-main">
        <section className="home-welcome" aria-labelledby="home-welcome-title">
            <div className="home-welcome-copy">
                <h1 id="home-welcome-title">Tu planificación</h1>
                <p>Consulta tus sesiones y retoma la planificación de tu próxima clase.</p>
                <div className="home-primary-actions">
                    <button type="button" id="home-new-session" className="btn btn-primary home-primary-button" data-home-action="new-session"><Plus size={19} aria-hidden="true"/><span>Crear mi primera sesión</span></button>
                    <button type="button" id="home-continue-session" className="btn btn-alternate hidden" data-home-action="continue-session">Continuar último borrador<ArrowRight size={17} aria-hidden="true"/></button>
                    <button type="button" id="home-resume-wizard" className="btn btn-alternate hidden" data-home-action="resume-wizard">Continuar planificación<ArrowRight size={17} aria-hidden="true"/></button>
                </div>
            </div>
        </section>
        <dl className="home-summary" aria-label="Resumen de la cuenta">
            <div><dt className="home-summary-label"><FileText size={16} aria-hidden="true"/><span>Sesiones guardadas</span></dt><dd id="home-session-count">0</dd></div>
            <div><dt className="home-summary-label"><Sparkles size={16} aria-hidden="true"/><span>Créditos de IA</span></dt><dd id="home-credit-count">—</dd></div>
            <div><dt className="home-summary-label"><Award size={16} aria-hidden="true"/><span>Plan actual</span></dt><dd id="home-plan-name">Docente</dd></div>
        </dl>
        <nav className="home-fallback-nav" aria-label="Planificación">
            <button type="button" className="btn btn-secondary" data-open-planning="">Unidades y Proyectos de aprendizaje</button>
        </nav>
        <section id="home-sessions-section" className="home-section home-sessions-section" aria-labelledby="home-sessions-title">
            <div className="home-section-heading">
                <h2 id="home-sessions-title">Mis sesiones</h2>
                <button type="button" id="home-toggle-all-sessions" className="btn btn-secondary btn-sm hidden">Ver todas</button>
            </div>
            <div id="home-session-list" className="home-session-list" aria-live="polite"><SessionCards/></div>
        </section>
    </main>
<dialog id="home-plans-dialog" className="home-plans-dialog" aria-labelledby="home-plans-title" aria-describedby="home-plans-description">
{"\n"}
<div className="home-plans-shell">
{"\n"}
<header className="home-plans-header">
{"\n"}
<div>
{"\n"}
<span className="home-eyebrow">
{"Comparación de planes"}
</span>
{"\n"}
<h2 id="home-plans-title">
{"Conoce qué incluye cada plan"}
</h2>
{"\n"}
<p id="home-plans-description">
{"Conoce las diferencias antes de decidir. Los cambios de plan y los pagos todavía no están habilitados."}
</p>
{"\n"}
</div>
{"\n"}
<button type="button" className="home-plans-close" data-home-action="close-plans" aria-label="Cerrar comparación de planes">
{"\n"}
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-close">

</use>
</svg>
{"\n"}
</button>
{"\n"}
</header>
{"\n"}
<div className="home-plans-grid">
{"\n"}
<article className="home-plan-card" data-plan-code="free">
{"\n"}
<div className="home-plan-card-heading">
{"\n"}
<div>
<span className="home-plan-kicker">
{"Para comenzar"}
</span>
<h3>
{"Gratuito"}
</h3>
</div>
{"\n"}
<span className="home-plan-current-badge" hidden={true}>
{"Tu plan actual"}
</span>
{"\n"}
</div>
{"\n"}
<p className="home-plan-description">
{"Lo esencial para crear y guardar tus primeras sesiones."}
</p>
{"\n"}
<p className="home-plan-credits">
<strong>
{"30"}
</strong>
<span>
{"créditos de IA por ciclo"}
</span>
</p>
{"\n"}
<ul className="home-plan-benefits">
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Crear sesiones con IA"}
</li>
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Guardar tus planificaciones"}
</li>
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Exportar a Word y PDF"}
</li>
{"\n"}
</ul>
{"\n"}
<span className="home-plan-status">
{"En desarrollo"}
</span>
{"\n"}
</article>
{"\n"}
<article className="home-plan-card" data-plan-code="beta_teacher">
{"\n"}
<div className="home-plan-card-heading">
{"\n"}
<div>
<span className="home-plan-kicker">
{"Acceso anticipado"}
</span>
<h3>
{"Docente Beta"}
</h3>
</div>
{"\n"}
<span className="home-plan-current-badge" hidden={true}>
{"Tu plan actual"}
</span>
{"\n"}
</div>
{"\n"}
<p className="home-plan-description">
{"Para docentes que prueban y ayudan a mejorar Space Lab."}
</p>
{"\n"}
<p className="home-plan-credits">
<strong>
{"100"}
</strong>
<span>
{"créditos de IA por ciclo"}
</span>
</p>
{"\n"}
<ul className="home-plan-benefits">
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Todo lo incluido en Gratuito"}
</li>
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Adjuntar fuentes al copiloto"}
</li>
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Acceso anticipado a novedades"}
</li>
{"\n"}
</ul>
{"\n"}
<span className="home-plan-status">
{"En desarrollo"}
</span>
{"\n"}
</article>
{"\n"}
<article className="home-plan-card home-plan-card-featured" data-plan-code="teacher">
{"\n"}
<div className="home-plan-card-heading">
{"\n"}
<div>
<span className="home-plan-kicker">
{"Para el día a día"}
</span>
<h3>
{"Docente Plus"}
</h3>
</div>
{"\n"}
<span className="home-plan-current-badge" hidden={true}>
{"Tu plan actual"}
</span>
{"\n"}
</div>
{"\n"}
<p className="home-plan-description">
{"Más capacidad y herramientas para una planificación frecuente."}
</p>
{"\n"}
<p className="home-plan-credits">
<strong>
{"150"}
</strong>
<span>
{"créditos de IA por ciclo"}
</span>
</p>
{"\n"}
<ul className="home-plan-benefits">
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Todo lo incluido en Gratuito"}
</li>
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Archivos y calidad equilibrada"}
</li>
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Plantillas personalizadas"}
</li>
{"\n"}
</ul>
{"\n"}
<span className="home-plan-status">
{"En desarrollo"}
</span>
{"\n"}
</article>
{"\n"}
<article className="home-plan-card" data-plan-code="pro">
{"\n"}
<div className="home-plan-card-heading">
{"\n"}
<div>
<span className="home-plan-kicker">
{"Máxima capacidad"}
</span>
<h3>
{"Docente Pro"}
</h3>
</div>
{"\n"}
<span className="home-plan-current-badge" hidden={true}>
{"Tu plan actual"}
</span>
{"\n"}
</div>
{"\n"}
<p className="home-plan-description">
{"Para un uso intensivo y las capacidades más avanzadas."}
</p>
{"\n"}
<p className="home-plan-credits">
<strong>
{"400"}
</strong>
<span>
{"créditos de IA por ciclo"}
</span>
</p>
{"\n"}
<ul className="home-plan-benefits">
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Todo lo incluido en Plus"}
</li>
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Calidad máxima de IA"}
</li>
{"\n"}
<li>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-check">

</use>
</svg>
{"Acceso previsto a planificación avanzada"}
</li>
{"\n"}
</ul>
{"\n"}
<span className="home-plan-status">
{"En desarrollo"}
</span>
{"\n"}
</article>
{"\n"}
</div>
{"\n"}
<footer className="home-plans-footer">
{"\n"}
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-shield">

</use>
</svg>
{"\n"}
<p>
<strong>
{"Vista informativa."}
</strong>
{" No se realizará ningún cobro ni cambio de plan desde esta pantalla."}
</p>
{"\n"}
</footer>
{"\n"}
</div>
{"\n"}
</dialog>
{"\n"}
</div>
{"\n"}
    </>;
}
