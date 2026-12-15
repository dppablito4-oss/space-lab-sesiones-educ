export function EngineHeader() {
    return <header className="engine-header">
        <a className="engine-brand" href="./">
            <img src="assets/favicon.svg" alt="" width="33" height="33"/>
            <span>Space Lab</span>
        </a>
        <label className="engine-theme">
            <span>Tema</span>
            <select id="theme-preference" aria-label="Tema de la aplicación">
                <option value="system">Sistema</option>
                <option value="light">Claro</option>
                <option value="dark">Oscuro</option>
            </select>
        </label>
    </header>;
}
