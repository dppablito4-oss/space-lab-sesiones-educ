import type {ReactNode} from 'react';
import {AlignCenter, AlignJustify, AlignLeft, AlignRight, ChevronDown, ListOrdered} from 'lucide-react';

export function ToolbarIcon({name}: {name: string}) {
    return <svg className="ui-icon" aria-hidden="true"><use href={`#icon-${name}`}/></svg>;
}

function ToolbarMenu({label, children}: {label: string; children: ReactNode}) {
    return <details className="command-menu toolbar-menu">
        <summary className="btn btn-ghost toolbar-btn">{label}<ChevronDown className="command-menu-chevron" size={14} aria-hidden="true"/></summary>
        <div className="command-menu-panel" role="group" aria-label={label}>{children}</div>
    </details>;
}

const alignments = [
    {id: 'left', label: 'Alinear a la izquierda', Icon: AlignLeft},
    {id: 'center', label: 'Centrar', Icon: AlignCenter},
    {id: 'right', label: 'Alinear a la derecha', Icon: AlignRight},
    {id: 'justify', label: 'Justificar', Icon: AlignJustify},
];

export function SessionToolbar() {
    return <div className="preview-toolbar no-print" aria-label="Herramientas del documento" role="group">
        <div className="toolbar-group toolbar-format" role="group" aria-label="Historial y formato de texto">
            <button type="button" id="btn-format-undo" className="btn btn-ghost toolbar-btn" title="Deshacer (Ctrl+Z)" aria-label="Deshacer"><ToolbarIcon name="undo"/></button>
            <button type="button" id="btn-format-redo" className="btn btn-ghost toolbar-btn" title="Rehacer (Ctrl+Y)" aria-label="Rehacer"><ToolbarIcon name="redo"/></button>
            <button type="button" id="btn-format-bold" className="btn btn-ghost toolbar-btn" title="Negrita (Ctrl+B)" aria-label="Negrita" aria-pressed="false">B</button>
            <button type="button" id="btn-format-italic" className="btn btn-ghost toolbar-btn" title="Cursiva (Ctrl+I)" aria-label="Cursiva" aria-pressed="false">I</button>
            <button type="button" id="btn-format-underline" className="btn btn-ghost toolbar-btn" title="Subrayado (Ctrl+U)" aria-label="Subrayado" aria-pressed="false">U</button>
            <ToolbarMenu label="Formato">
                <div className="toolbar-options">
                    <p className="command-menu-heading">Listas</p>
                    <button type="button" id="btn-format-list-bullet" className="btn btn-ghost"><ToolbarIcon name="list"/> Lista de viñetas</button>
                    <button type="button" id="btn-format-list-number" className="btn btn-ghost"><ListOrdered size={17} aria-hidden="true"/> Lista numerada</button>
                </div>
                <div className="toolbar-options">
                    <p className="command-menu-heading">Alineación</p>
                    {alignments.map(({id,label,Icon}) => <button type="button" key={id} id={`btn-format-align-${id}`} className="btn btn-ghost"><Icon size={17} aria-hidden="true"/> {label}</button>)}
                </div>
                <div className="toolbar-options">
                    <label className="toolbar-color-row" htmlFor="btn-format-forecolor">Color de letra<input type="color" id="btn-format-forecolor" defaultValue="#000000" aria-label="Color de letra"/></label>
                    <label className="toolbar-color-row" htmlFor="btn-format-backcolor">Resaltado<input type="color" id="btn-format-backcolor" defaultValue="#ffff00" aria-label="Color de resaltado"/></label>
                    <button type="button" id="btn-clean-format" className="btn btn-ghost"><ToolbarIcon name="clean"/> Limpiar formato</button>
                </div>
            </ToolbarMenu>
        </div>

        <div className="toolbar-group" role="group" aria-label="Diseño de página">
            <button type="button" className="btn btn-ghost toolbar-btn" id="btn-design-a4" popoverTarget="design-a4-popover"><ToolbarIcon name="sliders"/> Diseño A4</button>
        </div>

        <div className="toolbar-group" role="group" aria-label="Herramientas de tabla">
            <ToolbarMenu label="Tabla">
                <button type="button" id="btn-table-row-insert" className="btn btn-ghost" aria-label="Insertar fila debajo"><ToolbarIcon name="plus"/> Insertar fila debajo</button>
                <button type="button" id="btn-table-row-delete" className="btn btn-ghost command-destructive" aria-label="Eliminar fila actual"><ToolbarIcon name="minus"/> Eliminar fila actual</button>
            </ToolbarMenu>
        </div>

        <div className="toolbar-group toolbar-ai" role="group" aria-label="Copiloto IA">
            <ToolbarMenu label="Copiloto IA">
                <button type="button" id="btn-ai-rubrica" className="btn btn-ghost"><ToolbarIcon name="target"/> Crear rúbrica</button>
                <button type="button" id="btn-ai-improve-text" className="btn btn-ghost"><ToolbarIcon name="edit"/> Mejorar redacción</button>
                <button type="button" id="btn-toolbar-ficha-prompt" className="btn btn-ghost"><ToolbarIcon name="file"/> Preparar ficha con IA</button>
            </ToolbarMenu>
        </div>
    </div>;
}
