import {SessionToolbar, ToolbarIcon} from './SessionToolbar';

export function SessionPreview() {
    return <>
{" "}
{"\n"}
<section id="preview-area" className="preview-area">
{"\n"}
{"\n"}
<div id="empty-state" className="empty-state editor-empty">
    <div className="empty-state-copy">
        <h2 className="empty-title">El documento de tu sesión</h2>
        <p className="empty-text">Completa los datos y genera una propuesta para editarla aquí y exportarla a Word o PDF.</p>
        <button type="button" id="btn-empty-start" className="btn btn-primary empty-primary-action">
            Comenzar a planificar <ToolbarIcon name="arrow-right"/>
        </button>
    </div>
    <ol className="editor-empty-steps" aria-label="Pasos para crear una sesión">
        <li>Completa el contexto de la clase.</li>
        <li>Selecciona los aprendizajes y genera una propuesta.</li>
        <li>Revisa la hoja A4 antes de exportar.</li>
    </ol>
</div>
<div id="print-preview" className="print-preview hidden">
{"\n"}
<nav id="linked-planning-context" className="linked-planning-context no-print hidden" aria-label="Origen de la sesión">
{"\n"}
<button type="button" id="btn-return-planning" className="btn btn-ghost btn-sm">
{"← Volver a planificación"}
</button>
{"\n"}
<div className="linked-planning-copy">
{"\n"}
<span id="linked-planning-title" className="linked-planning-title">

</span>
{"\n"}
<span id="linked-planning-position" className="linked-planning-position">

</span>
{"\n"}
</div>
{"\n"}
</nav>
{"\n"}
{"\n"}
<SessionToolbar/>
<div id="time-balance-warning" className="time-balance-banner no-print hidden" role="status">
    <ToolbarIcon name="alert"/><span id="time-balance-warning-text"/>
</div>
<div className="sheet-scroll" tabIndex={0} role="region" aria-label="Hoja A4">
    <div className="sheet-stage"><div id="session-sheet" className="session-sheet a4-page"/></div>
</div>
{"\n"}
</div>
{"\n"}
</section>
{"\n"}
    </>;
}
