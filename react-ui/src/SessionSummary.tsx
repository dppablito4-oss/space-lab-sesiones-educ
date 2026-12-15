import {FileText} from 'lucide-react';
import {entries, type Snapshot} from './bridge';

export function SessionSummary({state}: {state: Snapshot}) {
    const {titulo, grado, duracion, area, competencia} = state.fields;
    const competencies = entries(competencia);
    return <aside className="sl-summary" aria-labelledby="sl-summary-title">
        <div className="sl-session-preview">
            <h2 id="sl-summary-title"><FileText size={19} aria-hidden="true"/> Resumen de la sesión</h2>
            <p className="sl-summary-document-title">{titulo || 'Sesión sin título'}</p>
            <dl className="sl-summary-facts">
                <div><dt>Grupo</dt><dd>{grado || 'Por definir'}</dd></div>
                <div><dt>Duración</dt><dd>{duracion || 'Por definir'}</dd></div>
                <div><dt>Área</dt><dd>{area || 'Por definir'}</dd></div>
                <div><dt>Competencias</dt><dd>{competencies.length || 'Por definir'}</dd></div>
            </dl>
        </div>
    </aside>;
}
