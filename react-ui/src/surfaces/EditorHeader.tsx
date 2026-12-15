import {ArrowLeft} from 'lucide-react';
import {AccountActions} from '../live';
import {ToolbarIcon} from './SessionToolbar';

export function EditorHeader() {
    return <header className="app-header editor-header">
        <div className="editor-context">
            <button id="btn-home-nav" type="button" className="btn btn-ghost" data-action="view-home" hidden title="Mi espacio" aria-label="Volver a Mi espacio"><ArrowLeft size={18} aria-hidden="true"/></button>
            <button type="button" className="btn btn-ghost editor-home-brand" data-action="view-landing" aria-label="Volver a la portada"><img src="assets/favicon.svg" alt="" width="26" height="26"/></button>
            <h1 id="session-context-title" className="header-context-title">Nueva sesión</h1>
            <div className="save-indicator" id="save-indicator" role="status" aria-live="polite"><span className="save-dot"/><span className="save-text">Sin cambios</span></div>
        </div>

        <div className="editor-mode-switch" role="group" aria-label="Modo del documento">
            <button type="button" id="btn-toggle-edit" className="btn btn-ghost" aria-pressed="true"><ToolbarIcon name="edit"/> Editar</button>
            <button type="button" id="btn-preview" className="btn btn-ghost" aria-pressed="false"><ToolbarIcon name="eye"/> Vista previa</button>
        </div>

        <nav className="editor-commands" aria-label="Acciones de sesión">
            <details id="file-command-menu" className="command-menu">
                <summary className="btn btn-ghost">Archivo<ToolbarIcon name="chevron-down"/></summary>
                <div className="command-menu-panel" role="group" aria-label="Archivo">
                    <button type="button" id="btn-save" className="btn btn-ghost"><ToolbarIcon name="save"/> Guardar</button>
                    <button type="button" id="btn-save-as" className="btn btn-ghost"><ToolbarIcon name="save"/> Guardar como…</button>
                    <button type="button" id="btn-load" className="btn btn-ghost"><ToolbarIcon name="folder"/> Cargar sesión</button>
                    <button type="button" id="btn-import-json" className="btn btn-ghost"><ToolbarIcon name="upload"/> Importar JSON</button>
                    <input type="file" id="input-import-file" className="hidden" accept=".json"/>
                    <span className="command-menu-separator" aria-hidden="true"/>
                    <button type="button" id="btn-new" className="btn btn-ghost command-destructive">Limpiar formulario</button>
                    <button type="button" id="btn-close-session" className="btn btn-ghost command-destructive">Cerrar y crear nueva sesión</button>
                </div>
            </details>
            <details id="export-command-menu" className="command-menu">
                <summary className="btn btn-primary"><ToolbarIcon name="download"/> Exportar<ToolbarIcon name="chevron-down"/></summary>
                <div className="command-menu-panel" role="group" aria-label="Exportar sesión">
                    <button type="button" id="btn-export-word" className="btn btn-word"><ToolbarIcon name="file"/><span className="btn-label">Word (.docx)</span></button>
                    <p id="editor-engine-status" className="command-menu-heading" role="status">Comprobando motor local…</p>
                    <a id="btn-download-engine" className="btn btn-ghost" href="descargas_landing.html"><ToolbarIcon name="download"/><span className="btn-label">Descargar motor local</span></a>
                    <span className="command-menu-separator" aria-hidden="true"/>
                    <button type="button" id="btn-export-pdf" className="btn btn-pdf"><ToolbarIcon name="file"/><span className="btn-label">PDF (A4)</span></button>
                    <button type="button" id="btn-export-json" className="btn btn-ghost"><ToolbarIcon name="download"/><span className="btn-label">Respaldo JSON</span></button>
                </div>
            </details>
            <button type="button" id="ai-credit-indicator" className="btn btn-ghost ai-credit-indicator" data-action="open-plans" role="status" hidden title="Ver créditos de IA y planes">
                <ToolbarIcon name="sparkles"/><span id="ai-credit-indicator-text">-- créditos</span>
            </button>
            <details className="command-menu editor-account-menu">
                <summary className="btn btn-ghost" aria-label="Cuenta y tema"><ToolbarIcon name="user"/><ToolbarIcon name="chevron-down"/></summary>
                <div className="command-menu-panel" role="group" aria-label="Cuenta y tema">
                    <div id="header-user-badge" className="header-user-badge" aria-label="Perfil y créditos del docente" hidden>
                        <div className="user-avatar-badge" id="header-user-avatar" aria-hidden="true">--</div>
                        <div className="user-details-col">
                            <strong className="user-display-name" id="header-user-name">Docente</strong>
                            <span className="user-plan-tag" id="header-user-plan">Plan docente</span>
                            <span className="user-credits-text" id="header-user-credits">-- créditos IA</span>
                        </div>
                    </div>
                    <button type="button" id="btn-editor-profile" className="btn btn-ghost" data-action="open-profile" hidden><ToolbarIcon name="user"/> Mi perfil</button>
                    <button type="button" id="btn-editor-plans" className="btn btn-ghost" data-action="open-plans" hidden><ToolbarIcon name="sparkles"/> Ver planes</button>
                    <label className="theme-picker" htmlFor="theme-preference"><span>Apariencia</span>
                        <select id="theme-preference" aria-label="Tema de la aplicación">
                            <option value="system">Sistema</option><option value="light">Claro</option><option value="dark">Oscuro</option>
                        </select>
                    </label>
                    <a href="mailto:pabloclsa87@gmail.com" className="btn btn-ghost"><ToolbarIcon name="mail"/> Soporte</a>
                    <div id="auth-header-container" className="auth-header-container"><AccountActions/></div>
                </div>
            </details>
            <button id="btn-menu-mobile" type="button" className="btn btn-ghost mobile-only" aria-label="Abrir planificación" title="Abrir planificación" aria-expanded="false" aria-controls="sidebar"><ToolbarIcon name="menu"/></button>
        </nav>
    </header>;
}
